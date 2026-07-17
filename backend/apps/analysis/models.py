import uuid

from django.db import models

from apps.documents.models import Document


class Analysis(models.Model):
    """The result of comparing a profile document against a requirement
    document using the AI analysis engine.
    """

    class Verdict(models.TextChoices):
        QUALIFIED = "Qualified", "Qualified"
        ALMOST_THERE = "Almost There", "Almost There"
        NOT_YET = "Not Yet", "Not Yet"

    class Status(models.TextChoices):
        PENDING = "pending", "Pending"
        PROCESSING = "processing", "Processing"
        COMPLETE = "complete", "Complete"
        FAILED = "failed", "Failed"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    profile_document = models.ForeignKey(
        Document, related_name="profile_analyses", on_delete=models.CASCADE
    )
    requirement_document = models.ForeignKey(
        Document, related_name="requirement_analyses", on_delete=models.CASCADE
    )
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PENDING)
    verdict = models.CharField(max_length=20, choices=Verdict.choices, blank=True)
    reasons = models.JSONField(default=list, blank=True)
    error_message = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name_plural = "Analyses"

    def __str__(self):
        return f"Analysis {self.id} · {self.verdict or self.status}"
