import logging

from rest_framework.views import exception_handler
from rest_framework.response import Response
from rest_framework import status

logger = logging.getLogger(__name__)


def custom_exception_handler(exc, context):
    """Wraps DRF's default exception handler to guarantee a consistent
    `{"error": {"message": str, "detail": ...}}` response shape, and to
    catch unhandled exceptions with a clean 500 instead of a raw traceback.
    """
    response = exception_handler(exc, context)

    if response is not None:
        response.data = {
            "error": {
                "message": _summarize(response.data),
                "detail": response.data,
            }
        }
        return response

    logger.exception("Unhandled exception in API view")
    return Response(
        {
            "error": {
                "message": "An unexpected server error occurred.",
                "detail": str(exc),
            }
        },
        status=status.HTTP_500_INTERNAL_SERVER_ERROR,
    )


def _summarize(detail) -> str:
    if isinstance(detail, dict):
        for value in detail.values():
            return _summarize(value)
    if isinstance(detail, list) and detail:
        return _summarize(detail[0])
    return str(detail)
