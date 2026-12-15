# Teknosure — Gestion des réserves de chantier

Teknosure est un MVP web destiné aux PME du BTP. Le projet vise à centraliser la création, l'affectation et le suivi des réserves de chantier, jusqu'à la validation de leur levée.

## État actuel du projet

Le socle d'authentification est disponible : connexion, gestion de session, déconnexion et réinitialisation du mot de passe par code e-mail. Les comptes portent les rôles prévus dans le cahier des charges.

Les fonctions métier décrites ci-dessous constituent le périmètre prévu du MVP. Elles ne sont pas toutes implémentées à ce stade : la gestion des chantiers, des réserves, le workflow, les tableaux de bord et les exports restent à développer.

## Rôles prévus

| Rôle | Fonctionnalités prévues |
| --- | --- |
| Administrateur | Gérer l'organisation, les utilisateurs, les entreprises et les paramètres. |
| Conducteur de travaux | Créer les chantiers et les réserves, les affecter à une entreprise avec une échéance, relancer, puis valider ou refuser une levée. Un refus demande un motif. |
| Maître d'œuvre / OPC | Créer des réserves, consulter les réserves et les rapports, exporter les rapports, puis valider ou refuser une levée. |
| Entreprise intervenante | Consulter uniquement ses réserves, commenter, joindre des photos et déclarer la levée. Elle ne valide pas elle-même la levée. |

### Fonctionnalités métier prévues

- Gestion des chantiers, lots techniques, entreprises et utilisateurs.
- Création de réserves sur mobile ou ordinateur, avec description, localisation, priorité et jusqu'à cinq photos.
- Affectation à une entreprise ou un responsable, avec échéance et notifications.
- Suivi des statuts : créée, affectée, en cours de traitement, levée déclarée, validée ou annulée.
- Historique des actions et commentaires.
- Recherche et filtres par chantier, lot, entreprise, statut et échéance.
- Tableau de bord, indicateurs et génération de rapports PDF ; export CSV souhaitable.
- Application web installable (PWA) et création hors connexion prévue au périmètre.

Le cahier des charges complet est disponible dans [`Cahier_des_charges_Plateforme_reserves_chantier.docx`](Cahier_des_charges_Plateforme_reserves_chantier.docx).

## Technologies

- **Frontend :** Next.js, React, TypeScript.
- **Backend :** FastAPI et Python.
- **Base de données :** PostgreSQL.
- **Migrations :** Alembic.
- **E-mail local :** Mailpit.
- **Développement local :** Docker Compose.

## Prérequis

- Git
- Docker Desktop avec Docker Compose
- Python et `pip`
- Node.js et `npm`

## Démarrage avec Docker Compose

Depuis la racine du dépôt, crée `backend/.env` à partir de l’exemple si nécessaire, puis définis `SECRET_KEY` avec une valeur générée par Python :

```powershell
if (-not (Test-Path .\backend\.env)) { Copy-Item .\backend\.env.example .\backend\.env }
python -c "import secrets; print(secrets.token_hex(32))"
```

Colle la valeur affichée dans `backend/.env`, puis construis et démarre les services :

```powershell
docker compose up -d db mailpit
docker compose build backend frontend
docker compose run --rm backend alembic upgrade head
docker compose run --rm backend python -m app.seed_initial_users
docker compose up -d backend frontend
```

Le script de seed demande un mot de passe confirmé pour chaque compte démo. Les services sont ensuite accessibles ici :

- Frontend : <http://localhost:3000>
- API : <http://localhost:8001> (documentation : <http://localhost:8001/docs>)
- Mailpit : <http://localhost:8025>
- PostgreSQL depuis l’hôte : `localhost:5433`

Les conteneurs communiquent entre eux sur le réseau Docker : le frontend appelle `http://backend:8000` et l’API joint PostgreSQL sous le nom `db`. Pour arrêter les services sans supprimer les données PostgreSQL :

```powershell
docker compose down
```

## Installation locale (Windows / PowerShell)

Les commandes suivantes sont à lancer depuis la racine du dépôt.

### 1. Démarrer PostgreSQL et Mailpit

```powershell
docker compose up -d db mailpit
```

PostgreSQL écoute sur `localhost:5433`. Mailpit reçoit les e-mails de développement ; son interface est disponible sur <http://localhost:8025>.

### 2. Configurer le backend

```powershell
cd backend
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

Configure `SECRET_KEY` dans `backend/.env`. Génère une valeur avec cette commande, puis colle le résultat dans le fichier `.env` :

```powershell
python -c "import secrets; print(secrets.token_hex(32))"
```

Pour l'environnement local, les autres valeurs de `backend/.env.example` utilisent PostgreSQL sur le port `5433` et Mailpit sur le port `1025`.

Applique les migrations puis crée les comptes de démonstration :

```powershell
alembic upgrade head
python -m app.seed_initial_users
```

Le script demande de saisir et confirmer un mot de passe pour chacun des quatre comptes de démonstration. Il demande au moins 12 caractères avec une minuscule, une majuscule, un chiffre et un caractère spécial. Les mots de passe sont stockés sous forme de hash. Relancer le script remplace les mots de passe des comptes existants.

### 3. Démarrer l'API

Dans le terminal `backend`, avec l'environnement virtuel activé :

```powershell
python -m uvicorn app.main:app --reload --port 8001
```

L'API est disponible sur <http://127.0.0.1:8001>. Sa documentation interactive est sur <http://127.0.0.1:8001/docs> et son endpoint de santé sur <http://127.0.0.1:8001/health>.

### 4. Démarrer le frontend

Ouvre un second terminal à la racine du dépôt :

```powershell
cd frontend
npm ci
npm run dev
```

Ouvre <http://localhost:3000>. Le proxy d'authentification frontend contacte par défaut le backend à `http://127.0.0.1:8001`. Pour utiliser un autre port, configure `BACKEND_API_URL` dans `frontend/.env.local`, par exemple :

```env
BACKEND_API_URL=http://127.0.0.1:8000
```

Redémarre `npm run dev` après une modification de cette variable.

## Comptes de démonstration

| Rôle | E-mail |
| --- | --- |
| Administrateur | `admin@btp-chantier.com` |
| Conducteur de travaux | `smohamedabdo895@gmail.com` |
| Maître d'œuvre / OPC | `pandaconquerant@gmail.com` |
| Entreprise intervenante | `saidmedabdo13@gmail.com` |

Les mots de passe ne sont pas écrits dans le dépôt. Ils sont définis interactivement au lancement de `python -m app.seed_initial_users`.

## Réinitialisation de mot de passe

En local, soumets la demande depuis la page « Mot de passe oublié ? », puis consulte l'e-mail dans Mailpit sur <http://localhost:8025>. Le code reçu permet de définir un nouveau mot de passe.

## Commandes de développement

Depuis `frontend` :

```powershell
npm run dev
npm run lint
npm run build
```

Depuis `backend`, avec `.venv` activé :

```powershell
python -m uvicorn app.main:app --reload --port 8001
alembic upgrade head
```

## Structure du dépôt

```text
backend/       API FastAPI, modèles, migrations et comptes de démonstration
frontend/      Application Next.js et routes proxy d'authentification
docker-compose.yml
Cahier_des_charges_Plateforme_reserves_chantier.docx
Readme.md
```

## Sécurité

- Ne publie pas les fichiers `.env` ou `.env.local` et ne place pas de secrets dans le dépôt.
- Les mots de passe sont hachés côté backend ; ils ne sont pas récupérables en clair depuis la base.
- En production, configure des secrets dédiés, HTTPS, `COOKIE_SECURE=true`, un service e-mail et un hébergement adapté. La configuration Docker de ce dépôt est destinée au développement local.
