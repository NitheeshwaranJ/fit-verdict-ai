from django.conf import settings
from rest_framework import serializers

from .models import Document


class DocumentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Document
        fields = ["id", "type", "source", "file_name", "content", "created_at"]
        read_only_fields = ["id", "content", "created_at"]


class DocumentUploadSerializer(serializers.Serializer):
    """Validates a document upload request.

    Accepts either a file upload OR pasted text for a given document type.
    """

    type = serializers.ChoiceField(choices=Document.DocumentType.choices)
    file = serializers.FileField(required=False)
    text = serializers.CharField(required=False, allow_blank=True, trim_whitespace=False)

    def validate_file(self, file):
        extension = "." + file.name.rsplit(".", 1)[-1].lower() if "." in file.name else ""
        if extension not in settings.ALLOWED_DOCUMENT_EXTENSIONS:
            raise serializers.ValidationError(
                f"Unsupported file type '{extension}'. "
                f"Allowed types: {', '.join(settings.ALLOWED_DOCUMENT_EXTENSIONS)}"
            )

        max_bytes = settings.MAX_UPLOAD_SIZE_MB * 1024 * 1024
        if file.size > max_bytes:
            raise serializers.ValidationError(
                f"File is too large. Maximum size is {settings.MAX_UPLOAD_SIZE_MB}MB."
            )
        return file

    def validate(self, attrs):
        file = attrs.get("file")
        text = attrs.get("text")

        if not file and not (text and text.strip()):
            raise serializers.ValidationError(
                "Provide either a file upload or pasted text."
            )
        if file and text and text.strip():
            raise serializers.ValidationError(
                "Provide only one of file upload or pasted text, not both."
            )
        return attrs
