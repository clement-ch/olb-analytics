"""API FastAPI du moteur local (spike phase 0).

Points d'entrée :
  GET  /health                       santé + version (sans jeton)
  GET  /positions?start&count&fps    positions factices de 10 joueurs par image
  POST /media/register {path}        enregistre un fichier vidéo local, renvoie un id
  GET  /media/{id}/probe             cadence, nombre d'images, codec (MP4/MOV)
  GET  /media/{id}/stream            diffusion du fichier avec requêtes Range
  POST /reports                      enregistre un rapport de test JSON sur disque
  POST /shutdown                     arrêt propre (appelé par la coque à la fermeture)

Sécurité : le moteur n'écoute que sur 127.0.0.1 et exige un jeton aléatoire
(en-tête X-OLB-Token, ou paramètre ?token= pour la balise <video>) généré par
la coque à chaque lancement. Cela évite qu'une page web ouverte dans un
navigateur du poste puisse interroger le moteur.
"""

from __future__ import annotations

import datetime as dt
import json
import os
import secrets
import threading
import uuid
from pathlib import Path

from fastapi import Depends, FastAPI, HTTPException, Query, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field

from . import __version__
from .mp4probe import ProbeError, probe_mp4
from .positions import players_at

MAX_FRAMES_PER_REQUEST = 2000

# Origines autorisées : vues web Tauri (macOS/Linux : tauri://localhost ;
# Windows : http(s)://tauri.localhost), coque Electron de comparaison
# (app://olb) et serveur de développement Vite.
ALLOWED_ORIGIN_REGEX = r"^(tauri://localhost|https?://tauri\.localhost|app://olb|http://(localhost|127\.0\.0\.1):\d+)$"

MEDIA_TYPES = {
    ".mp4": "video/mp4",
    ".m4v": "video/mp4",
    ".mov": "video/quicktime",
    ".webm": "video/webm",
    ".mkv": "video/x-matroska",
}


class RegisterMedia(BaseModel):
    path: str = Field(..., description="Chemin absolu du fichier vidéo local")


def create_app(token: str | None = None, reports_dir: Path | None = None) -> FastAPI:
    token = token or secrets.token_urlsafe(24)
    reports_dir = reports_dir or Path.home() / "OLB-spike-rapports"
    media: dict[str, Path] = {}

    app = FastAPI(title="OLB engine (spike)", version=__version__)
    app.state.token = token
    app.state.shutdown_event = threading.Event()

    app.add_middleware(
        CORSMiddleware,
        allow_origin_regex=ALLOWED_ORIGIN_REGEX,
        allow_methods=["GET", "POST", "OPTIONS"],
        allow_headers=["X-OLB-Token", "Content-Type", "Range"],
        expose_headers=["Content-Range", "Accept-Ranges", "Content-Length"],
    )

    def require_token(request: Request) -> None:
        supplied = request.headers.get("X-OLB-Token") or request.query_params.get("token")
        if not supplied or not secrets.compare_digest(supplied, token):
            raise HTTPException(status_code=401, detail="jeton invalide")

    @app.get("/health")
    def health() -> dict:
        return {"status": "ok", "engine": "olb-engine", "version": __version__, "pid": os.getpid()}

    @app.get("/positions", dependencies=[Depends(require_token)])
    def positions(
        start: int = Query(0, ge=0),
        count: int = Query(250, ge=1, le=MAX_FRAMES_PER_REQUEST),
        fps: float = Query(25.0, gt=0, le=480),
    ) -> dict:
        frames = [
            {"frame": f, "players": [p.to_dict() for p in players_at(f, fps)]}
            for f in range(start, start + count)
        ]
        return {"fps": fps, "start": start, "count": count, "frames": frames}

    @app.post("/media/register", dependencies=[Depends(require_token)])
    def register_media(body: RegisterMedia) -> dict:
        p = Path(body.path).expanduser()
        if not p.is_absolute():
            raise HTTPException(400, "chemin absolu requis")
        if not p.is_file():
            raise HTTPException(404, "fichier introuvable")
        if p.suffix.lower() not in MEDIA_TYPES:
            raise HTTPException(415, f"extension non prise en charge : {p.suffix}")
        media_id = uuid.uuid4().hex
        media[media_id] = p.resolve()
        return {"id": media_id, "name": p.name, "size": p.stat().st_size}

    def _media_path(media_id: str) -> Path:
        p = media.get(media_id)
        if not p:
            raise HTTPException(404, "média inconnu")
        return p

    @app.get("/media/{media_id}/probe", dependencies=[Depends(require_token)])
    def probe(media_id: str) -> dict:
        p = _media_path(media_id)
        result: dict = {"name": p.name, "container": p.suffix.lower().lstrip(".")}
        try:
            result["video"] = probe_mp4(p).to_dict()
            result["source"] = "mp4"
        except (ProbeError, OSError, ValueError) as exc:
            result["video"] = None
            result["error"] = str(exc)
        # Repli : métadonnées écrites par le générateur de vidéos de test.
        meta = p.with_suffix(".json")
        if meta.is_file():
            try:
                result["generator"] = json.loads(meta.read_text(encoding="utf-8"))
                if result["video"] is None:
                    result["source"] = "generator-json"
            except json.JSONDecodeError:
                pass
        return result

    @app.get("/media/{media_id}/stream", dependencies=[Depends(require_token)])
    def stream(media_id: str) -> FileResponse:
        # Starlette gère nativement les requêtes Range (lecture et déplacement
        # dans la vidéo sans tout charger en mémoire).
        p = _media_path(media_id)
        return FileResponse(p, media_type=MEDIA_TYPES.get(p.suffix.lower(), "application/octet-stream"))

    @app.post("/reports", dependencies=[Depends(require_token)])
    async def save_report(request: Request) -> dict:
        payload = await request.json()
        reports_dir.mkdir(parents=True, exist_ok=True)
        stamp = dt.datetime.now().strftime("%Y%m%d-%H%M%S")
        label = str(payload.get("platform", {}).get("os", "inconnu")).replace("/", "-")[:20]
        target = reports_dir / f"rapport-sync-{label}-{stamp}.json"
        target.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
        return {"path": str(target)}

    @app.post("/shutdown", dependencies=[Depends(require_token)])
    def shutdown() -> dict:
        app.state.shutdown_event.set()
        return {"status": "arrêt demandé"}

    return app
