import os

import faiss
import numpy as np

from dotenv import load_dotenv
from sentence_transformers import SentenceTransformer

load_dotenv()

# Embedding model
model = None


def get_model():
    global model

    if model is None:
        model = SentenceTransformer("all-MiniLM-L6-v2")

    return model


def chunk_text(text: str, chunk_size: int = 500):

    words = text.split()

    chunks = []

    for i in range(0, len(words), chunk_size):

        chunk = " ".join(
            words[i:i + chunk_size]
        )

        if chunk.strip():
            chunks.append(chunk)

    return chunks


def create_index(chunks):

    if not chunks:
        raise ValueError(
            "No text chunks were created from the document"
        )

    embeddings = get_model.encode(
        chunks,
        convert_to_numpy=True
    )

    embeddings = embeddings.astype(
        "float32"
    )

    faiss.normalize_L2(
        embeddings
    )

    index = faiss.IndexFlatIP(
        embeddings.shape[1]
    )

    index.add(embeddings)

    return index


def search(query, chunks, index, k=3):

    if not chunks:
        return []

    query_embedding = get_model.encode(
        [query],
        convert_to_numpy=True
    ).astype("float32")

    faiss.normalize_L2(
        query_embedding
    )

    scores, indices = index.search(
        query_embedding,
        min(k, len(chunks))
    )

    results = []

    for i in indices[0]:

        if 0 <= i < len(chunks):
            results.append(chunks[i])

    return results


def generate_answer(query, context):

    groq_key = os.getenv("GROQ_API_KEY")

    # No valid Groq key configured
    if not groq_key or groq_key.strip() in [
        "",
        "your_groq_api_key_here",
        "YOUR_GROQ_API_KEY"
    ]:
        return (
            "I found the following relevant information "
            "in your document:\n\n"
            + context
        )

    from groq import Groq

    client = Groq(
        api_key=groq_key
    )

    prompt = f"""
You are an AI document assistant.

Answer the user's question using ONLY the
provided document context.

If the answer cannot be found in the context,
say that the information was not found in
the uploaded document.

Document context:
{context}

User question:
{query}

Answer:
"""

    try:

        response = client.chat.completions.create(
            model="llama-3.1-8b-instant",
            messages=[
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            temperature=0.2
        )

        return response.choices[0].message.content

    except Exception:

        return (
            "I found relevant information in your "
            "document, but the AI generation service "
            "is currently unavailable.\n\n"
            "Relevant information:\n\n"
            + context
        )