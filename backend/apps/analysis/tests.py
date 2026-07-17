import uuid
from unittest.mock import patch

from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from apps.documents.models import Document
from services.ai_service import AIServiceError

from .models import Analysis


class AnalysisRunTests(APITestCase):
    def setUp(self):
        self.url = reverse("analysis-run")
        self.profile_doc = Document.objects.create(
            type=Document.DocumentType.PROFILE,
            source=Document.SourceType.TEXT,
            file_name="profile.txt",
            content="Five years of Python, Django and PostgreSQL experience.",
        )
        self.requirement_doc = Document.objects.create(
            type=Document.DocumentType.REQUIREMENT,
            source=Document.SourceType.TEXT,
            file_name="requirement.txt",
            content="Looking for strong Python, Django and PostgreSQL skills.",
        )

    @patch("services.analysis_service.analyze_compatibility")
    def test_successful_analysis(self, mock_analyze):
        mock_analyze.return_value = {
            "verdict": "Qualified",
            "reasons": ["Strong Python skills.", "Django experience matches.", "PostgreSQL aligns well."],
        }

        response = self.client.post(
            self.url,
            {
                "profile_document_id": str(self.profile_doc.id),
                "requirement_document_id": str(self.requirement_doc.id),
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data["verdict"], "Qualified")
        self.assertEqual(len(response.data["reasons"]), 3)
        self.assertEqual(Analysis.objects.count(), 1)
        self.assertEqual(Analysis.objects.first().status, Analysis.Status.COMPLETE)

    @patch("services.analysis_service.analyze_compatibility")
    def test_ai_failure_is_handled_gracefully(self, mock_analyze):
        mock_analyze.side_effect = AIServiceError("AI provider unavailable")

        response = self.client.post(
            self.url,
            {
                "profile_document_id": str(self.profile_doc.id),
                "requirement_document_id": str(self.requirement_doc.id),
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_502_BAD_GATEWAY)
        self.assertEqual(response.data["status"], "failed")
        analysis = Analysis.objects.first()
        self.assertEqual(analysis.status, Analysis.Status.FAILED)
        self.assertIn("AI provider unavailable", analysis.error_message)

    def test_rejects_unknown_document_id(self):
        response = self.client.post(
            self.url,
            {
                "profile_document_id": str(uuid.uuid4()),
                "requirement_document_id": str(self.requirement_doc.id),
            },
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_rejects_empty_document_content(self):
        empty_doc = Document.objects.create(
            type=Document.DocumentType.PROFILE,
            source=Document.SourceType.TEXT,
            file_name="empty.txt",
            content="",
        )
        response = self.client.post(
            self.url,
            {
                "profile_document_id": str(empty_doc.id),
                "requirement_document_id": str(self.requirement_doc.id),
            },
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_rejects_mismatched_document_type(self):
        """profile_document_id must point at a document of type=profile."""
        response = self.client.post(
            self.url,
            {
                "profile_document_id": str(self.requirement_doc.id),
                "requirement_document_id": str(self.requirement_doc.id),
            },
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)


class AnalysisDetailTests(APITestCase):
    def test_get_existing_analysis(self):
        profile_doc = Document.objects.create(
            type=Document.DocumentType.PROFILE, content="content"
        )
        requirement_doc = Document.objects.create(
            type=Document.DocumentType.REQUIREMENT, content="content"
        )
        analysis = Analysis.objects.create(
            profile_document=profile_doc,
            requirement_document=requirement_doc,
            status=Analysis.Status.COMPLETE,
            verdict="Almost There",
            reasons=["a", "b", "c"],
        )
        response = self.client.get(
            reverse("analysis-detail", kwargs={"analysis_id": analysis.id})
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["verdict"], "Almost There")

    def test_get_missing_analysis_returns_404(self):
        response = self.client.get(
            reverse("analysis-detail", kwargs={"analysis_id": uuid.uuid4()})
        )
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
