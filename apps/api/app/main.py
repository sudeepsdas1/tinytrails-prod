from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.routers import (
    account,
    content,
    explorers,
    jobs,
    notifications,
    profiles,
    progress,
    streaks,
)

app = FastAPI(title="Tiny Trails API", version="0.2.0")

origins = [o.strip() for o in settings.cors_origins.split(",") if o.strip()]
if origins:
    app.add_middleware(
        CORSMiddleware, allow_origins=origins, allow_methods=["*"], allow_headers=["*"]
    )

for r in (
    profiles.router,
    progress.router,
    streaks.router,
    explorers.router,
    content.router,
    notifications.router,
    jobs.router,
    account.router,
):
    app.include_router(r)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}
