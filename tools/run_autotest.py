"""Lance l'application installée en mode test automatique sur une ou plusieurs vidéos,
puis affiche le tableau de synthèse des rapports produits.

L'application ouvre la vidéo, exécute la batterie (≈ 45 s), enregistre le
rapport dans ~/OLB-spike-rapports/ et se ferme seule.

Exemples :
  macOS   : python3 tools/run_autotest.py --app "/Applications/OLB Analytics Spike.app"
  Windows : py tools\\run_autotest.py --app "C:\\Program Files\\OLB Analytics Spike\\olb-analytics-spike.exe"
  Options : --videos samples/test_25fps_h264.mp4 samples/test_25fps_h265.mp4  --clock raf
"""

from __future__ import annotations

import argparse
import os
import subprocess
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from report_summary import summarize, to_markdown  # noqa: E402

ROOT = Path(__file__).resolve().parents[1]
REPORTS = Path.home() / "OLB-spike-rapports"


def resolve_executable(app: Path) -> Path:
    if app.suffix == ".app":
        macos = app / "Contents" / "MacOS"
        candidates = [p for p in macos.iterdir() if p.is_file() and not p.name.startswith("olb-engine")]
        if not candidates:
            sys.exit(f"exécutable introuvable dans {macos}")
        return candidates[0]
    if app.is_dir():  # dossier d'installation Windows
        exes = [p for p in app.glob("*.exe") if not p.name.lower().startswith(("olb-engine", "uninstall"))]
        if not exes:
            sys.exit(f"aucun exécutable dans {app}")
        return exes[0]
    return app


def main() -> None:
    # Console Windows (cp1252) : forcer l'UTF-8 avant tout affichage.
    sys.stdout.reconfigure(encoding="utf-8")
    sys.stderr.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--app", required=True, type=Path)
    ap.add_argument("--videos", nargs="*", type=Path)
    ap.add_argument("--clock", choices=["rvfc", "raf"])
    ap.add_argument("--timeout", type=int, default=320)
    args = ap.parse_args()

    exe = resolve_executable(args.app)
    videos = args.videos or sorted((ROOT / "samples").glob("*.mp4"))
    produced: list[Path] = []
    failures = 0
    for video in videos:
        video = video.resolve()
        before = set(REPORTS.glob("*.json")) if REPORTS.exists() else set()
        env = {**os.environ, "OLB_SPIKE_AUTOTEST": str(video)}
        if args.clock:
            env["OLB_SPIKE_AUTOTEST_CLOCK"] = args.clock
        print(f"→ {video.name} …", flush=True)
        t0 = time.perf_counter()
        try:
            code = subprocess.run([str(exe)], env=env, timeout=args.timeout).returncode
        except subprocess.TimeoutExpired:
            code = "délai dépassé"
        new = sorted(set(REPORTS.glob("*.json")) - before) if REPORTS.exists() else []
        print(f"  code {code}, {time.perf_counter() - t0:.0f} s, rapport : {new[-1] if new else 'aucun'}")
        if new:
            produced.append(new[-1])
        else:
            failures += 1

    print()
    print(to_markdown([summarize(p) for p in produced]))
    summary_file = os.environ.get("GITHUB_STEP_SUMMARY")
    if summary_file:
        with open(summary_file, "a", encoding="utf-8") as f:
            f.write(f"### Synchronisation du calque — {sys.platform}\n\n")
            f.write(to_markdown([summarize(p) for p in produced]))
            if failures:
                f.write(f"\n{failures} vidéo(s) sans rapport (codec non pris en charge ou plantage).\n")
    sys.exit(1 if not produced else 0)


if __name__ == "__main__":
    main()
