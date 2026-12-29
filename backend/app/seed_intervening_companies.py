"""Create the demo contractor organizations and their user accounts."""

import re
import unicodedata

from sqlalchemy import select

from app.core.database import SessionLocal
from app.core.security import hash_password
from app.models import Organization, User, UserRole

DEMO_PASSWORD = "Entreprise123!"

ENTREPRISES = (
    {
        "name": "Plomberie Dupont SARL",
        "users": (("Karim Benali", "karim@plomberie-dupont.fr"),),
    },
    {
        "name": "Électricité Martin & Fils",
        "users": (("Sophie Martin", "sophie@electricite-martin.fr"),),
    },
    {
        "name": "Peinture Lefèvre",
        "users": (
            ("Julien Lefèvre", "julien@peinture-lefevre.fr"),
            ("Nadia Roux", "nadia@peinture-lefevre.fr"),
        ),
    },
)


def slugify(value: str) -> str:
    normalized = unicodedata.normalize("NFKD", value).encode("ascii", "ignore").decode("ascii")
    return re.sub(r"[^a-z0-9]+", "-", normalized.lower()).strip("-")


def main() -> None:
    created_organizations = 0
    created_users = 0
    with SessionLocal() as db:
        for entreprise in ENTREPRISES:
            name = entreprise["name"]
            slug = slugify(name)
            organization = db.scalar(select(Organization).where(Organization.slug == slug))
            if organization is None:
                organization = Organization(name=name, slug=slug)
                db.add(organization)
                db.flush()
                created_organizations += 1

            for full_name, email in entreprise["users"]:
                user = db.scalar(select(User).where(User.email == email))
                if user is None:
                    db.add(
                        User(
                            organization_id=organization.id,
                            email=email,
                            full_name=full_name,
                            password_hash=hash_password(DEMO_PASSWORD),
                            role=UserRole.ENTREPRISE,
                        )
                    )
                    created_users += 1
                else:
                    user.organization_id = organization.id
                    user.full_name = full_name
                    user.role = UserRole.ENTREPRISE

        db.commit()

    print(f"Organisations créées : {created_organizations}")
    print(f"Comptes créés : {created_users}")
    print("Entreprises intervenantes prêtes.")


if __name__ == "__main__":
    main()
