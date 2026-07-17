import uuid

from django.db import models


def document_upload_path(instance, filename):
    return f"documents/{instance.type}/{instance.id}/{filename}"


class Document(models.Model):
    """A single uploaded or pasted text document.

    `type` records which side of the comparison the document represents:
    a user-submitted "profile" document, or a "requirement" document that
    the profile is being compared against.
    """

    class DocumentType(models.TextChoices):
        PROFILE = "profile", "Profile Document"
        REQUIREMENT = "requirement", "Requirement Document"

    class SourceType(models.TextChoices):
        FILE = "file", "Uploaded File"
        TEXT = "text", "Pasted Text"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    type = models.CharField(max_length=20, choices=DocumentType.choices)
    source = models.CharField(max_length=10, choices=SourceType.choices, default=SourceType.FILE)
    file = models.FileField(upload_to=document_upload_path, blank=True, null=True)
    file_name = models.CharField(max_length=255, blank=True)
    content = models.TextField(blank=True, help_text="Extracted plain-text content")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.get_type_display()} · {self.file_name or self.id}"
