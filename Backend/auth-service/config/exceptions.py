from rest_framework.views import exception_handler
from rest_framework.response import Response
from rest_framework import status

def custom_exception_handler(exc, context):
    response = exception_handler(exc, context)

    if response is not None:
        response.data = {
            "error": True,
            "details": response.data
        }
        return response

    # Unhandled exception fallback
    return Response(
        {
            "error": True,
            "details": "Internal server error"
        },
        status=status.HTTP_500_INTERNAL_SERVER_ERROR
    )