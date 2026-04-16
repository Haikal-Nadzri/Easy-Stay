from bookings.models import AuditLog


def get_client_ip(request):
    x_forwarded_for = request.META.get("HTTP_X_FORWARDED_FOR")
    if x_forwarded_for:
        return x_forwarded_for.split(",")[0].strip()
    return request.META.get("REMOTE_ADDR")


def log_admin_action(
    *,
    request,
    action: str,
    booking=None,
    metadata: dict | None = None,
):
    AuditLog.objects.create(
        trace_id=getattr(request, "trace_id", None),
        actor_id=getattr(request.user, "uid", None),
        action=action,
        target_booking_id=getattr(booking, "id", None),
        metadata=metadata or {},
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("User-Agent", ""),
    )


def log_system_action(
    *,
    action: str,
    booking=None,
    metadata: dict | None = None,
):
    AuditLog.objects.create(
        actor_id="SYSTEM",
        action=action,
        target_booking_id=getattr(booking, "id", None),
        metadata=metadata or {},
    )