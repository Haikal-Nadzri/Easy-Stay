from .models import AuditLog


def get_client_ip(request):
    x_forwarded_for = request.META.get("HTTP_X_FORWARDED_FOR")
    if x_forwarded_for:
        return x_forwarded_for.split(",")[0].strip()
    return request.META.get("REMOTE_ADDR")


def log_admin_action(
    *,
    request,
    action: str,
    target_user=None,
    metadata: dict | None = None,
):
    return AuditLog.objects.create(  
        trace_id=getattr(request, "trace_id", None),
        actor=request.user,
        action=action,
        target_user=target_user,
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("User-Agent", ""),
        metadata=metadata or {},
    )
