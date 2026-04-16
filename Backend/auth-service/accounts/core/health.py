# health/views.py

from django.db import connection
from django.http import JsonResponse
from django.views import View


class HealthCheckView(View):

    def get(self, request):

        db_healthy = self.check_database()

        status_code = 200 if db_healthy else 503

        return JsonResponse(
            {
                "status": "ok" if db_healthy else "unhealthy",
                "database": db_healthy,
                "service": "auth-service",
            },
            status=status_code,
        )

    def check_database(self):
        try:
            with connection.cursor() as cursor:
                cursor.execute("SELECT 1")
            return True
        except Exception:
            return False