import io

from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from .models import Document


class DocumentUploadTests(APITestCase):
    def setUp(self):
        self.url = reverse("document-upload")

    def test_upload_pasted_text_creates_document(self):
        response = self.client.post(
            self.url,
            {"type": "profile", "text": "Experienced with Python and Django."},
            format="multipart",
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Document.objects.count(), 1)
        document = Document.objects.first()
        self.assertEqual(document.type, "profile")
        self.assertEqual(document.source, "text")
        self.assertIn("Python", document.content)

    def test_upload_txt_file_extracts_content(self):
        file_obj = io.BytesIO(b"Requires 3+ years of PostgreSQL experience.")
        file_obj.name = "requirement.txt"

        response = self.client.post(
            self.url,
            {"type": "requirement", "file": file_obj},
            format="multipart",
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        document = Document.objects.get(id=response.data["id"])
        self.assertIn("PostgreSQL", document.content)

    def test_upload_rejects_unsupported_extension(self):
        file_obj = io.BytesIO(b"binary content")
        file_obj.name = "profile.exe"

        response = self.client.post(
            self.url,
            {"type": "profile", "file": file_obj},
            format="multipart",
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(Document.objects.count(), 0)

    def test_upload_rejects_empty_text(self):
        response = self.client.post(
            self.url,
            {"type": "profile", "text": "   "},
            format="multipart",
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_upload_rejects_missing_both_file_and_text(self):
        response = self.client.post(self.url, {"type": "profile"}, format="multipart")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_upload_rejects_invalid_type(self):
        response = self.client.post(
            self.url,
            {"type": "not-a-real-type", "text": "hello"},
            format="multipart",
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
