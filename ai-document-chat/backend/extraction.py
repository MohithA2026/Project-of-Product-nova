import fitz
from docx import Document


def extract_text(file_path: str, file_type: str):

    if file_type == "pdf":
        doc = fitz.open(file_path)

        text = ""

        for page in doc:
            text += page.get_text()

        return text

    elif file_type == "docx":
        doc = Document(file_path)

        return "\n".join(
            paragraph.text
            for paragraph in doc.paragraphs
        )

    elif file_type == "txt":
        with open(
            file_path,
            "r",
            encoding="utf-8"
        ) as file:
            return file.read()

    raise ValueError("Unsupported file type")