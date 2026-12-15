import re

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.security import hash_password, verify_password
from app.models import User

# Vérification Argon2 également exécutée lorsqu'un e-mail n'existe pas, afin de
# réduire les différences de temps qui pourraient révéler les comptes connus.
_DUMMY_PASSWORD_HASH = hash_password("dummy-password-never-used")


def authenticate_user(db: Session, email: str, password: str) -> User | None:
    user = db.scalar(select(User).where(User.email == email.lower()))
    password_hash = user.password_hash if user is not None else _DUMMY_PASSWORD_HASH
    password_is_valid = verify_password(password, password_hash)
    if user is None or not password_is_valid or not user.is_active:
        return None
    return user


def password_strength_error(password: str) -> str | None:
    if len(password) < 12:
        return "Le mot de passe doit contenir au moins 12 caractères."
    if not any(character.islower() for character in password):
        return "Ajoutez au moins une lettre minuscule."
    if not any(character.isupper() for character in password):
        return "Ajoutez au moins une lettre majuscule."
    if not any(character.isdigit() for character in password):
        return "Ajoutez au moins un chiffre."
    if not any(not character.isalnum() for character in password):
        return "Ajoutez au moins un caractère spécial."
    if re.search(r"(.)\1{5,}", password):
        return "Évitez les suites de six caractères identiques."
    return None
