from fastapi import FastAPI

from app.routers.auth import router as auth_router
from app.routers.password_reset import router as password_reset_router
from app.routers.reserves import router as reserves_router

app = FastAPI(
    title="Teknosure API",
    description="API de connexion et de réinitialisation de mot de passe Teknosure.",
    version="0.2.0",
)

app.include_router(auth_router, prefix="/api/v1")
app.include_router(password_reset_router, prefix="/api/v1")
app.include_router(reserves_router, prefix="/api/v1")


@app.get("/", tags=["Système"])
def accueil() -> dict[str, str]:
    return {"message": "Bienvenue sur l'API Teknosure"}


@app.get("/health", tags=["Système"])
def health_check() -> dict[str, str]:
    return {"status": "ok"}
