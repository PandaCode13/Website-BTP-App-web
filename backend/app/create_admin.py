"""Crée le premier compte administrateur sans exposer de route d'inscription."""

import re
from getpass import getpass

from pydantic import EmailStr, TypeAdapter, ValidationError
from sqlalchemy import select

from app.core.database import SessionLocal
from app.core.security import hash_password
from app.models import Organization, User, UserRole


def main() -> None:
    email_input = input("E-mail administrateur : ").strip().lower()
    try:
        email = str(TypeAdapter(EmailStr).validate_python(email_input))
    except ValidationError as error:
        raise SystemExit("Adresse e-mail invalide.") from error

    organization_name = input("Nom de l'organisation : ").strip()
    if not organization_name:
        raise SystemExit("Le nom de l'organisation est obligatoire.")

    password = getpass("Mot de passe (12 caractères minimum) : ")
    confirmation = getpass("Confirmer le mot de passe : ")
    if len(password) < 12:
        raise SystemExit("Le mot de passe doit contenir au moins 12 caractères.")
    if password != confirmation:
        raise SystemExit("Les mots de passe ne correspondent pas.")

    slug = re.sub(r"[^a-z0-9]+", "-", organization_name.lower()).strip("-")
    if not slug:
        slug = "organisation"

    with SessionLocal() as db:
        if db.scalar(select(User.id).where(User.email == email)):
            raise SystemExit("Un compte existe déjà pour cette adresse e-mail.")
        if db.scalar(select(Organization.id).where(Organization.slug == slug)):
            raise SystemExit("Une organisation porte déjà ce nom. Choisissez un nom différent.")

        organization = Organization(name=organization_name, slug=slug)
        db.add(organization)
        db.flush()
        db.add(
            User(
                organization_id=organization.id,
                email=email,
                password_hash=hash_password(password),
                role=UserRole.ADMIN,
            )
        )
        db.commit()

    print(f"Compte administrateur créé pour {email} dans {organization_name}.")


if __name__ == "__main__":
    main()
