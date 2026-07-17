from django.contrib import admin

from .models import Document


@admin.register(Document)
class DocumentAdmin(admin.ModelAdmin):
    list_display = ("id", "type", "source", "file_name", "created_at")
    list_filter = ("type", "source")
    search_fields = ("file_name", "content")
    readonly_fields = ("id", "created_at")
