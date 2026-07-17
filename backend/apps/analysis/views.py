import logging

from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

from services.analysis_service import run_analysis

from .models import Analysis
from .serializers import AnalysisRequestSerializer, AnalysisSerializer

logger = logging.getLogger(__name__)


class AnalysisRunView(APIView):
    """POST /api/analyze/

    Runs the AI compatibility analysis for a previously uploaded profile
    document and requirement document, and returns the resulting
    Analysis record (including verdict + reasons, or a failure status).
    """

    def post(self, request):
        serializer = AnalysisRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        validated = serializer.validated_data

        analysis = run_analysis(
            profile_document_id=validated["profile_document_id"],
            requirement_document_id=validated["requirement_document_id"],
        )

        response_status = (
            status.HTTP_201_CREATED
            if analysis.status == Analysis.Status.COMPLETE
            else status.HTTP_502_BAD_GATEWAY
        )
        return Response(AnalysisSerializer(analysis).data, status=response_status)


class AnalysisDetailView(APIView):
    """GET /api/analysis/{id}/

    Retrieves a previously computed analysis result.
    """

    def get(self, request, analysis_id):
        analysis = get_object_or_404(Analysis, id=analysis_id)
        return Response(AnalysisSerializer(analysis).data, status=status.HTTP_200_OK)
