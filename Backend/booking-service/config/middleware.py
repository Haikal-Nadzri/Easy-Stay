import uuid
import logging

logger = logging.getLogger(__name__)

class TraceIDMiddleware:
    HEADER_NAME = "HTTP_X_TRACE_ID"

    def __init__(self, get_response):
        self.get_response = get_response

    def _is_valid_uuid(self, value: str) -> bool:
        try:
            uuid.UUID(str(value))
            return True
        except (ValueError, TypeError):
            return False

    def __call__(self, request):

        incoming_trace_id = request.META.get(self.HEADER_NAME)

        if incoming_trace_id and self._is_valid_uuid(incoming_trace_id):
            # Reuse upstream trace
            request.trace_id = str(uuid.UUID(incoming_trace_id))
        else:
            # Generate new trace if missing or invalid
            request.trace_id = str(uuid.uuid4())

        response = self.get_response(request)

        # Always return canonical trace ID
        response["X-Trace-ID"] = request.trace_id

        logger.info(
            f"Request completed: method={request.method} "
            f"path={request.path} status={response.status_code} "
            f"trace_id={request.trace_id}"
        )

        return response