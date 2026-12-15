"""Create or update the four Teknosure demo accounts."""

from getpass import getpass

from sqlalchemy import select

from app.core.database import SessionLocal
from app.core.security import hash_password
from app.models import Organization, User, UserRole
from app.services.auth import password_strength_error

INITIAL_USERS = (
    ("admin@btp-chantier.com", UserRole.ADMIN),
    ("smohamedabdo895@gmail.com", UserRole.CONDUCTEUR_TRAVAUX),
    ("pandaconquerant@gmail.com", UserRole.MAITRE_OEUVRE),
    ("saidmedabdo13@gmail.com", UserRole.ENTREPRISE),
)
ORGANIZATION_NAME = "BTP Chantier"
ORGANIZATION_SLUG = "btp-chantier"


def collect_passwords() -> dict[str, str]:
    passwords: dict[str, str] = {}
    for email, _role in INITIAL_USERS:
        while True:
            password = getpass(f"Mot de passe pour {email} : ")
            error = password_strength_error(password)
            if error:
                print(error)
                continue

            confirmation = getpass("Confirmer le mot de passe : ")
            if password != confirmation:
                print("Les mots de passe ne correspondent pas.")
                continue

            passwords[email] = password
            break
    return passwords


def main() -> None:
    passwords = collect_passwords()
    created: list[str] = []
    updated: list[str] = []

    with SessionLocal() as db:
        organization = db.scalar(select(Organization).where(Organization.slug == ORGANIZATION_SLUG))
        if organization is None:
            organization = Organization(name=ORGANIZATION_NAME, slug=ORGANIZATION_SLUG)
            db.add(organization)
            db.flush()

        for email, role in INITIAL_USERS:
            user = db.scalar(select(User).where(User.email == email))
            if user is None:
                user = User(
                    organization_id=organization.id,
                    email=email,
                    password_hash=hash_password(passwords[email]),
                    role=role,
                )
                db.add(user)
                created.append(email)
                continue

            user.organization_id = organization.id
            user.role = role
            user.password_hash = hash_password(passwords[email])
            user.session_version += 1
            updated.append(email)

        db.commit()

    print(f"Organisation : {ORGANIZATION_NAME}")
    for email in created:
        print(f"Compte créé : {email}")
    for email in updated:
        print(f"Compte actualisé et mot de passe remplacé : {email}")
    print("Les mots de passe ont été enregistrés sous forme de hash sécurisé.")


if __name__ == "__main__":
    main()
