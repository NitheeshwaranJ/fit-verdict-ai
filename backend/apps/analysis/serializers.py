from rest_framework import serializers

from apps.documents.models import Document
from apps.documents.serializers import DocumentSerializer

from .models import Analysis


class AnalysisRequestSerializer(serializers.Serializer):
    """Validates a request to run analysis on two already-uploaded
    documents."""

    profile_document_id = serializers.UUIDField()
    requirement_document_id = serializers.UUIDField()

    def validate_profile_document_id(self, value):
        return self._validate_document(value, Document.DocumentType.PROFILE)

    def validate_requirement_document_id(self, value):
        return self._validate_document(value, Document.DocumentType.REQUIREMENT)

    def _validate_document(self, value, expected_type):
        try:
            document = Document.objects.get(id=value)
        except Document.DoesNotExist:
            raise serializers.ValidationError(f"Document with id '{value}' was not found.")

        if document.type != expected_type:
            raise serializers.ValidationError(
                f"Document '{value}' is not a {expected_type} document."
            )
        if not document.content.strip():
            raise serializers.ValidationError(
                f"Document '{value}' has no readable content to analyze."
            )
        return value


class AnalysisSerializer(serializers.ModelSerializer):
    profile_document = DocumentSerializer(read_only=True)
    requirement_document = DocumentSerializer(read_only=True)

    class Meta:
        model = Analysis
        fields = [
            "id",
            "status",
            "verdict",
            "reasons",
            "error_message",
            "profile_document",
            "requirement_document",
            "created_at",
            "updated_at",
        ]
        read_only_fields = fields
