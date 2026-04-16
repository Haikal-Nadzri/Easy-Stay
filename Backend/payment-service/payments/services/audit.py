from payments.models import AuditLog

def log_admin_action(
    *,
    request,
    action: str,
    payment=None,
    metadata: dict | None = None,
):
    AuditLog.objects.create(
        trace_id=getattr(request, "trace_id", None),
        actor_id=getattr(request.user, "uid", None),
        action=action,
        target_payment_intent=getattr(payment, "stripe_payment_intent_id", None),
        metadata=metadata or {},
        ip_address=request.META.get("REMOTE_ADDR"),
        user_agent=request.headers.get("User-Agent", ""),
    )


def log_system_action(
    *,
    action: str,
    payment=None,
    metadata: dict | None = None,
):
    AuditLog.objects.create(
        actor_id="SYSTEM",
        action=action,
        target_payment_intent=getattr(payment, "stripe_payment_intent_id", None),
        metadata=metadata or {},
    )