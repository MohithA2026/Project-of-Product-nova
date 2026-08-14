import os
import uuid

from fastapi import (
    FastAPI,
    UploadFile,
    File,
    HTTPException,
    Depends
)

from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

from database import users, documents
from models import (
    RegisterRequest,
    LoginRequest,
    ChatRequest
)

from auth import (
    hash_password,
    verify_password,
    create_token,
    decode_token
)

from extraction import extract_text

from rag import (
    chunk_text,
    create_index,
    search,
    generate_answer
)


app = FastAPI(
    title="AI Document Chat API",
    description="AI-powered document chat using RAG"
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "https://project-of-product-nova-phi.vercel.app",
],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


security = HTTPBearer()

UPLOAD_DIR = "uploads"

os.makedirs(
    UPLOAD_DIR,
    exist_ok=True
)


# Temporary in-memory vector storage
document_chunks = {}
document_indexes = {}


def get_current_user(
    credentials: HTTPAuthorizationCredentials =
    Depends(security)
):

    try:

        payload = decode_token(
            credentials.credentials
        )

        return payload["sub"]

    except Exception:

        raise HTTPException(
            status_code=401,
            detail="Invalid or expired token"
        )


@app.get("/")
def root():

    return {
        "message": "AI Document Chat API is running",
        "status": "ok"
    }


@app.post("/register")
def register(
    data: RegisterRequest
):

    existing_user = users.find_one({
        "email": data.email
    })

    if existing_user:

        raise HTTPException(
            status_code=400,
            detail="Email already registered"
        )

    user_id = str(uuid.uuid4())

    users.insert_one({

        "_id": user_id,

        "name": data.name,

        "email": data.email,

        "password": hash_password(
            data.password
        )
    })

    return {
        "message": "Registration successful",
        "user_id": user_id
    }


@app.post("/login")
def login(
    data: LoginRequest
):

    user = users.find_one({
        "email": data.email
    })

    if not user:

        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    if not verify_password(
        data.password,
        user["password"]
    ):

        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    token = create_token(
        user["_id"]
    )

    return {

        "access_token": token,

        "token_type": "bearer"
    }


@app.post("/documents/upload")
async def upload_document(

    file: UploadFile = File(...),

    user_id: str = Depends(
        get_current_user
    )
):

    extension = os.path.splitext(
        file.filename
    )[1].lower()

    allowed_extensions = {
        ".pdf",
        ".docx",
        ".txt"
    }

    if extension not in allowed_extensions:

        raise HTTPException(
            status_code=400,
            detail="Only PDF, DOCX and TXT files are supported"
        )

    document_id = str(
        uuid.uuid4()
    )

    file_path = os.path.join(
        UPLOAD_DIR,
        f"{document_id}{extension}"
    )

    contents = await file.read()

    with open(
        file_path,
        "wb"
    ) as file_object:

        file_object.write(
            contents
        )

    file_type = extension.replace(
        ".",
        ""
    )

    try:

        # Extract text
        text = extract_text(
            file_path,
            file_type
        )

        if not text.strip():

            raise ValueError(
                "No readable text found in document"
            )

        # Chunk text
        chunks = chunk_text(
            text
        )

        # Create vector index
        index = create_index(
            chunks
        )

        # Temporary in-memory storage
        document_chunks[
            document_id
        ] = chunks

        document_indexes[
            document_id
        ] = index

        # Save document metadata
        documents.insert_one({

    "_id": document_id,

    "user_id": user_id,

    "filename": file.filename,

    "file_type": file_type,

    "file_path": file_path,

    "status": "completed",

    "chunk_count": len(chunks)
})

        return {

            "document_id": document_id,

            "filename": file.filename,

            "status": "completed",

            "chunk_count": len(chunks)
        }

    except Exception as error:

        documents.insert_one({

    "_id": document_id,

    "user_id": user_id,

    "filename": file.filename,

    "file_type": file_type,

    "file_path": file_path,

    "status": "failed",

    "error": str(error)
})

        raise HTTPException(

            status_code=500,

            detail=f"Document processing failed: {error}"
        )


@app.get("/documents")
def get_documents(

    user_id: str = Depends(
        get_current_user
    )
):

    docs = documents.find({
        "user_id": user_id
    })

    result = []

    for doc in docs:

        result.append({

            "id": doc["_id"],

            "filename": doc["filename"],

            "file_type": doc["file_type"],

            "status": doc.get(
                "status",
                "unknown"
            ),

            "chunk_count": doc.get(
                "chunk_count",
                0
            )
        })

    return result


@app.delete("/documents/{document_id}")
def delete_document(

    document_id: str,

    user_id: str = Depends(
        get_current_user
    )
):

    document = documents.find_one({

        "_id": document_id,

        "user_id": user_id
    })

    if not document:

        raise HTTPException(

            status_code=404,

            detail="Document not found"
        )

    documents.delete_one({

        "_id": document_id,

        "user_id": user_id
    })

    document_chunks.pop(
        document_id,
        None
    )

    document_indexes.pop(
        document_id,
        None
    )

    return {

        "message": "Document deleted successfully"
    }


@app.post("/chat")
def chat(
    data: ChatRequest,
    user_id: str = Depends(get_current_user)
):

    document = documents.find_one({
        "_id": data.document_id,
        "user_id": user_id
    })

    if not document:
        raise HTTPException(
            status_code=404,
            detail="Document not found"
        )

    # Try to get processed data from memory
    chunks = document_chunks.get(
        data.document_id
    )

    index = document_indexes.get(
        data.document_id
    )

    # If server restarted, rebuild the RAG index
    if not chunks or index is None:

        file_path = document.get("file_path")

        if not file_path or not os.path.exists(file_path):
            raise HTTPException(
                status_code=400,
                detail="Document file is not available. Please upload it again."
            )

        try:

            text = extract_text(
                file_path,
                document["file_type"]
            )

            chunks = chunk_text(text)

            index = create_index(chunks)

            # Store in memory for future requests
            document_chunks[
                data.document_id
            ] = chunks

            document_indexes[
                data.document_id
            ] = index

        except Exception as error:

            raise HTTPException(
                status_code=500,
                detail=f"Failed to process document: {error}"
            )

    # Perform similarity search
    relevant_chunks = search(
        data.question,
        chunks,
        index,
        k=3
    )

    if not relevant_chunks:
        raise HTTPException(
            status_code=404,
            detail="No relevant information found in the document."
        )

    context = "\n\n".join(
        relevant_chunks
    )

    answer = generate_answer(
        data.question,
        context
    )

    return {
        "answer": answer,
        "sources": relevant_chunks
    }