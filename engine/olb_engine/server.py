"""Point d'entrée du moteur : lancement d'uvicorn sur 127.0.0.1.

Protocole avec la coque (Tauri ou Electron) :
  - la coque lance l'exécutable avec --port 0 --token <jeton> --exit-on-stdin-eof ;
  - le moteur choisit un port libre, puis écrit sur la sortie standard une
    seule ligne :  OLB_ENGINE_READY {"port": 51234, "pid": 4321, "version": "..."}
  - la coque lit cette ligne et transmet port et jeton à l'interface ;
  - à la fermeture, la coque appelle POST /shutdown, puis tue le processus ;
    en filet de sécurité, le moteur s'arrête seul quand son entrée standard
    est fermée (coque plantée ou tuée), ce qui évite les processus orphelins,
    fréquents avec PyInstaller en mode « onefile » sous Windows.
"""

from __future__ import annotations

import argparse
import json
import os
import socket
import sys
import threading
import time

import uvicorn

from . import __version__
from .app import create_app

READY_PREFIX = "OLB_ENGINE_READY "


def _watch_stdin_eof() -> None:
    try:
        while sys.stdin and sys.stdin.buffer.read(1024):
            pass
    except (OSError, ValueError):
        pass
    os._exit(0)


def main(argv: list[str] | None = None) -> None:
    parser = argparse.ArgumentParser(prog="olb-engine", description="Moteur local OLB (spike)")
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=8765, help="0 = port libre choisi par le système")
    parser.add_argument("--token", default=os.environ.get("OLB_ENGINE_TOKEN"), help="jeton d'accès à l'API")
    parser.add_argument("--exit-on-stdin-eof", action="store_true", help="s'arrêter quand la coque disparaît")
    parser.add_argument("--version", action="store_true")
    args = parser.parse_args(argv)

    if args.version:
        print(__version__)
        return
    if args.host not in ("127.0.0.1", "localhost", "::1"):
        parser.error("le moteur n'écoute que sur la boucle locale")
    if not args.token:
        parser.error("--token (ou OLB_ENGINE_TOKEN) est obligatoire")

    t0 = time.perf_counter()
    app = create_app(token=args.token)

    sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    sock.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    sock.bind((args.host, args.port))
    port = sock.getsockname()[1]

    # Configuration explicite (boucle asyncio, h11, pas de websockets) :
    # aucun import dynamique, ce qui simplifie l'empaquetage PyInstaller.
    config = uvicorn.Config(
        app,
        loop="asyncio",
        http="h11",
        ws="none",
        lifespan="on",
        log_level="warning",
        access_log=False,
    )
    server = uvicorn.Server(config)

    def _announce_when_started() -> None:
        while not server.started:
            time.sleep(0.01)
        ready = {"port": port, "pid": os.getpid(), "version": __version__,
                 "startup_ms": round((time.perf_counter() - t0) * 1000)}
        print(READY_PREFIX + json.dumps(ready), flush=True)

    def _watch_shutdown_request() -> None:
        app.state.shutdown_event.wait()
        time.sleep(0.2)  # laisse partir la réponse HTTP
        server.should_exit = True

    threading.Thread(target=_announce_when_started, daemon=True).start()
    threading.Thread(target=_watch_shutdown_request, daemon=True).start()
    if args.exit_on_stdin_eof:
        threading.Thread(target=_watch_stdin_eof, daemon=True).start()

    server.run(sockets=[sock])


if __name__ == "__main__":
    main()
