# Add health.py
from rest_framework.views import APIView
from rest_framework.response import Response
from django.utils import timezone
from django.db import connection
import stripe

class HealthCheckView(APIView):
    permission_classes = []  # Public
    
    def get(self, request):
        health_status = {
            "service": "payments-service",
            "status": "healthy",
            "timestamp": timezone.now().isoformat(),
            "checks": {}
        }
        
        # Check database
        try:
            with connection.cursor() as cursor:
                cursor.execute("SELECT 1")
            health_status["checks"]["database"] = "healthy"
        except Exception as e:
            health_status["status"] = "unhealthy"
            health_status["checks"]["database"] = f"unhealthy: {str(e)}"
        
        # Check Stripe connectivity
        try:
            stripe.PaymentIntent.list(limit=1)
            health_status["checks"]["stripe"] = "healthy"
        except Exception as e:
            health_status["status"] = "degraded"
            health_status["checks"]["stripe"] = f"degraded: {str(e)}"
        
        status_code = 200 if health_status["status"] == "healthy" else 503
        return Response(health_status, status=status_code)