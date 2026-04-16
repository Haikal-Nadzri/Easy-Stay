# utils/encryption.py
from cryptography.fernet import Fernet
from django.conf import settings


def get_cipher():
    return Fernet(settings.FIELD_ENCRYPTION_KEY)


def encrypt_value(value: str) -> str:
    if not value:
        return ""
    cipher = get_cipher()
    return cipher.encrypt(value.encode()).decode()


def decrypt_value(value: str) -> str:
    if not value:
        return ""
    cipher = get_cipher()
    return cipher.decrypt(value.encode()).decode()