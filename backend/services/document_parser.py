"""Text extraction utilities for uploaded documents.

Supports PDF, DOCX and plain TXT files. All extraction functions raise
`DocumentParsingError` on failure so callers can translate that into a
clean API error response.
"""

import io
import logging

logger = logging.getLogger(__name__)

SUPPORTED_EXTENSIONS = (".pdf", ".docx", ".txt")


class DocumentParsingError(Exception):
    """Raised when a document's text content cannot be extracted."""


def extract_text(file_name: str, file_bytes: bytes) -> str:
    """Extract plain text from a file's raw bytes based on its extension."""
    extension = _get_extension(file_name)

    if extension == ".pdf":
        text = _extract_pdf(file_bytes)
    elif extension == ".docx":
        text = _extract_docx(file_bytes)
    elif extension == ".txt":
        text = _extract_txt(file_bytes)
    else:
        raise DocumentParsingError(
            f"Unsupported file type '{extension}'. Allowed types: {', '.join(SUPPORTED_EXTENSIONS)}"
        )

    text = text.strip()
    if not text:
        raise DocumentParsingError(
            "No readable text could be found in this document. "
            "It may be empty, image-only, or corrupted."
        )
    return text


def _get_extension(file_name: str) -> str:
    if "." not in file_name:
        return ""
    return "." + file_name.rsplit(".", 1)[-1].lower()


def _extract_pdf(file_bytes: bytes) -> str:
    try:
        from pypdf import PdfReader
    except ImportError as exc:  # pragma: no cover
        raise DocumentParsingError("PDF support is not available on the server.") from exc

    try:
        reader = PdfReader(io.BytesIO(file_bytes))
        pages_text = []
        for page in reader.pages:
            pages_text.append(page.extract_text() or "")
        return "\n".join(pages_text)
    except Exception as exc:
        logger.exception("Failed to parse PDF document")
        raise DocumentParsingError(f"Could not read PDF file: {exc}") from exc


def _extract_docx(file_bytes: bytes) -> str:
    try:
        import docx
    except ImportError as exc:  # pragma: no cover
        raise DocumentParsingError("DOCX support is not available on the server.") from exc

    try:
        document = docx.Document(io.BytesIO(file_bytes))
        paragraphs = [p.text for p in document.paragraphs]

        # Also capture text inside tables, which python-docx does not
        # include in `document.paragraphs`.
        for table in document.tables:
            for row in table.rows:
                for cell in row.cells:
                    paragraphs.append(cell.text)

        return "\n".join(paragraphs)
    except Exception as exc:
        logger.exception("Failed to parse DOCX document")
        raise DocumentParsingError(f"Could not read DOCX file: {exc}") from exc


def _extract_txt(file_bytes: bytes) -> str:
    for encoding in ("utf-8", "utf-16", "latin-1"):
        try:
            return file_bytes.decode(encoding)
        except (UnicodeDecodeError, LookupError):
            continue
    raise DocumentParsingError("Could not decode text file with a supported encoding.")
