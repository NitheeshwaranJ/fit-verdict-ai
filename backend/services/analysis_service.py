"""Business logic for running a compatibility analysis between a
profile document and a requirement document.

Kept separate from the API views so views stay thin and this logic is
independently testable and reusable (e.g. from a management command or
background worker).
"""

import logging

from apps.analysis.models import Analysis
from apps.documents.models import Document

from .ai_service import AIServiceError, analyze_compatibility

logger = logging.getLogger(__name__)


def run_analysis(profile_document_id, requirement_document_id) -> Analysis:
    """Create an Analysis record and populate it with an AI-generated
    verdict. Always returns the Analysis object, whether it succeeded
    or failed, so the caller can inspect `.status` and `.error_message`.
    """
    profile_document = Document.objects.get(id=profile_document_id)
    requirement_document = Document.objects.get(id=requirement_document_id)

    analysis = Analysis.objects.create(
        profile_document=profile_document,
        requirement_document=requirement_document,
        status=Analysis.Status.PROCESSING,
    )

    try:
        result = analyze_compatibility(
            profile_text=profile_document.content,
            requirement_text=requirement_document.content,
        )
        analysis.verdict = result["verdict"]
        analysis.reasons = result["reasons"]
        analysis.status = Analysis.Status.COMPLETE
        analysis.save(update_fields=["verdict", "reasons", "status", "updated_at"])
    except AIServiceError as exc:
        logger.error("Analysis %s failed: %s", analysis.id, exc)
        analysis.status = Analysis.Status.FAILED
        analysis.error_message = str(exc)
        analysis.save(update_fields=["status", "error_message", "updated_at"])

    return analysis
