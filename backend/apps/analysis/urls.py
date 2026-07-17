from django.urls import path

from .views import AnalysisDetailView, AnalysisRunView

urlpatterns = [
    path("analyze/", AnalysisRunView.as_view(), name="analysis-run"),
    path("analysis/<uuid:analysis_id>/", AnalysisDetailView.as_view(), name="analysis-detail"),
]
