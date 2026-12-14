from fastapi import FastAPI

app = FastAPI(
    title="Teknosure API",
    description="API de gestion des réserves de chantier",
    version="0.1.0",
)


@app.get("/")
def accueil():
    return {"message": "Bienvenue sur l'API Teknosure"}


@app.get("/health")
def health_check():
    return {"status": "ok"}
