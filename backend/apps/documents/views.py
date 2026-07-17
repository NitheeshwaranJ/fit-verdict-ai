import logging

from rest_framework import status
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from rest_framework.response import Response
from rest_framework.views import APIView

from services.document_parser import DocumentParsingError, extract_text

from .models import Document
from .serializers import DocumentSerializer, DocumentUploadSerializer

logger = logging.getLogger(__name__)


class DocumentUploadView(APIView):
    """POST /api/documents/upload

    Accepts either a file (PDF/DOCX/TXT) or pasted text for a given
    document type ("profile" or "requirement"), extracts its plain-text
    content, and stores it as a Document record.
    """

    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def post(self, request):
        serializer = DocumentUploadSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        validated = serializer.validated_data

        document_type = validated["type"]
        file = validated.get("file")
        pasted_text = validated.get("text")

        if file:
            try:
                content = extract_text(file.name, file.read())
            except DocumentParsingError as exc:
                return Response(
                    {"error": {"message": str(exc)}},
                    status=status.HTTP_422_UNPROCESSABLE_ENTITY,
                )

            file.seek(0)
            document = Document.objects.create(
                type=document_type,
                source=Document.SourceType.FILE,
                file=file,
                file_name=file.name,
                content=content,
            )
        else:
            content = pasted_text.strip()
            document = Document.objects.create(
                type=document_type,
                source=Document.SourceType.TEXT,
                file_name="pasted-text.txt",
                content=content,
            )

        return Response(
            DocumentSerializer(document).data, status=status.HTTP_201_CREATED
        )
