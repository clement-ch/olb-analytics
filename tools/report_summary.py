"""Résume un ou plusieurs rapports de synchronisation (JSON) en tableau Markdown.

Usage :
  python tools/report_summary.py ~/OLB-spike-rapports/*.json
  python tools/report_summary.py rapport.json >> "$GITHUB_STEP_SUMMARY"
"""

from __future__ import annotations

import json
import sys
from pathlib import Path


def _pct(n: int, d: int) -> str:
    return f"{100 * n / d:.1f} %" if d else "–"


def summarize(path: Path) -> dict:
    r = json.loads(path.read_text(encoding="utf-8"))
    b = r["battery"]
    probe = r["media"].get("probe", {}) or {}
    video = probe.get("video") or {}
    playback = {}
    for p in b["playback"]:
        s = p["stats"]
        lost = p["quality"]["droppedVideoFrames"] if p.get("quality") and p["quality"]["totalVideoFrames"] else s["compositorDropped"]
        playback[p["rate"]] = f'{_pct(s["exact"], s["checked"])} ({s["checked"]} img, {lost} perdues)'
    plat = r.get("platform") or {}
    eng = r.get("engine") or {}
    return {
        "Système": f'{plat.get("shell", "?")} · {plat.get("os", "?")} {plat.get("arch", "")}'.strip(),
        "Vue web": plat.get("webviewVersion") or plat.get("userAgent", "")[:40],
        "Vidéo": f'{r["media"]["name"]} ({video.get("codec", "?")})',
        "Horloge": r.get("clock", "?"),
        "Seek exact": f'{b["seek"]["seekExact"]}/{len(b["seek"]["samples"])}',
        "Calque après seek": f'{b["seek"]["overlayExact"]}/{len(b["seek"]["samples"])}',
        "Pas à pas (calque)": f'{b["step"]["overlayExact"]}/{len(b["step"]["samples"])}',
        "Lecture 1x": playback.get(1, "–"),
        "Lecture 0,25x": playback.get(0.25, "–"),
        "Lecture 2x": playback.get(2, "–"),
        "Démarrage moteur": f'{eng.get("startupMsWall")} ms' if eng.get("startupMsWall") is not None else "–",
    }


def to_markdown(rows: list[dict]) -> str:
    if not rows:
        return "_Aucun rapport._\n"
    cols = list(rows[0])
    out = ["| " + " | ".join(cols) + " |", "|" + "---|" * len(cols)]
    out += ["| " + " | ".join(str(r[c]) for c in cols) + " |" for r in rows]
    return "\n".join(out) + "\n"


def main() -> None:
    paths = [Path(p) for p in sys.argv[1:]]
    if not paths:
        sys.exit(__doc__)
    sys.stdout.reconfigure(encoding="utf-8")
    print(to_markdown([summarize(p) for p in paths]))


if __name__ == "__main__":
    main()
