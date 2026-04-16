"""
ASGI config for config project.

It exposes the ASGI callable as a module-level variable named ``application``.

For more information on this file, see
https://docs.djangoproject.com/en/6.0/howto/deployment/asgi/
"""

import os
from django.core.asgi import get_asgi_application
from config.firebase_admin import init_firebase_admin

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")

init_firebase_admin()

application = get_asgi_application()

