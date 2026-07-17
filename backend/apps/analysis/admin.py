from django.contrib import admin

from .models import Analysis


@admin.register(Analysis)
class AnalysisAdmin(admin.ModelAdmin):
    list_display = ("id", "status", "verdict", "created_at")
    list_filter = ("status", "verdict")
    readonly_fields = ("id", "created_at", "updated_at")
