import smtplib
from email.message import EmailMessage

from app.core.config import settings


def _send_email(recipient: str, subject: str, body: str) -> None:
    message = EmailMessage()
    message["From"] = settings.smtp_from_email
    message["To"] = recipient
    message["Subject"] = subject
    message.set_content(body)

    with smtplib.SMTP(settings.smtp_host, settings.smtp_port, timeout=10) as smtp:
        if settings.smtp_use_tls:
            smtp.starttls()
        if settings.smtp_username and settings.smtp_password:
            smtp.login(settings.smtp_username, settings.smtp_password.get_secret_value())
        smtp.send_message(message)


def send_password_reset_code(recipient: str, code: str) -> None:
    _send_email(
        recipient,
        "Votre code de vérification Teknosure",
        (
            f"Votre code de vérification est : {code}\n\n"
            "Il expire dans 10 minutes et ne peut être utilisé qu'une seule fois. "
            "Si vous n'êtes pas à l'origine de cette demande, ignorez cet e-mail."
        ),
    )


def send_password_changed_notice(recipient: str) -> None:
    _send_email(
        recipient,
        "Mot de passe Teknosure modifié",
        (
            "Le mot de passe de votre compte Teknosure vient d'être modifié. "
            "Toutes les sessions précédentes ont été fermées.\n\n"
            "Si vous n'êtes pas à l'origine de cette modification, contactez votre administrateur."
        ),
    )
