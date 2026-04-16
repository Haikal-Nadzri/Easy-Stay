import requests
from django.conf import settings


class MailgunProvider:

    def send_email(self, to_email, subject, html, attachments=None):

        if not settings.EMAIL_ENABLED:
            return {"status": "disabled"}

        files = []

        if attachments:
            for attachment in attachments:
                files.append(
                    (
                        "attachment",
                        (
                            attachment["filename"],
                            attachment["file"],
                            "application/pdf",
                        ),
                    )
                )

        response = requests.post(
            f"https://api.mailgun.net/v3/{settings.MAILGUN_DOMAIN}/messages",
            auth=("api", settings.MAILGUN_API_KEY),
            files=files,
            data={
                "from": f"{settings.EMAIL_FROM_NAME} <{settings.EMAIL_FROM_ADDRESS}>",
                "to": to_email,
                "subject": subject,
                "html": html,
            },
        )

        response.raise_for_status()
        return response.json()