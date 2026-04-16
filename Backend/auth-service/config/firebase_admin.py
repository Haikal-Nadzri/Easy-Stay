import os
import firebase_admin
from firebase_admin import credentials

_initialized = False

def init_firebase_admin():
    global _initialized
    if _initialized:
        return

    path = os.getenv("FIREBASE_SERVICE_ACCOUNT_PATH")
    if not path:
        raise RuntimeError("FIREBASE_SERVICE_ACCOUNT_PATH is not set")

    if not os.path.exists(path):
        raise RuntimeError(f"Firebase service account file not found at: {path}")

    cred = credentials.Certificate(path)
    firebase_admin.initialize_app(cred)
    _initialized = True
