"""Compile le moteur Python en exécutable autonome (PyInstaller) et le place
là où Tauri l'attend : app/src-tauri/binaries/olb-engine-<triplet cible>[.exe].

Tauri exige que le nom du sidecar soit suffixé par le triplet Rust de la
plateforme (ex. aarch64-apple-darwin, x86_64-pc-windows-msvc). Le build doit
être lancé SUR le système cible : PyInstaller ne fait pas de compilation croisée.

Usage (depuis la racine du dépôt, environnement Python du moteur actif) :
  python tools/build_sidecar.py
  python tools/build_sidecar.py --target aarch64-apple-darwin
"""

from __future__ import annotations

import argparse
import platform
import shutil
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ENGINE = ROOT / "engine"
DEST = ROOT / "app" / "src-tauri" / "binaries"


def host_triple() -> str:
    try:
        out = subprocess.run(["rustc", "-vV"], capture_output=True, text=True, check=True).stdout
        for line in out.splitlines():
            if line.startswith("host:"):
                return line.split(":", 1)[1].strip()
    except (OSError, subprocess.CalledProcessError):
        pass
    sys.exit("rustc introuvable : installe Rust (https://rustup.rs) ou passe --target")


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--target", help="triplet Rust (par défaut : celui de rustc)")
    args = ap.parse_args()
    target = args.target or host_triple()
    ext = ".exe" if "windows" in target else ""

    build_dir = ROOT / "build" / "pyinstaller"
    t0 = time.perf_counter()
    subprocess.run(
        [
            sys.executable, "-m", "PyInstaller",
            "--noconfirm", "--clean", "--onefile",
            "--name", "olb-engine",
            "--paths", str(ENGINE),
            # Console conservée : la coque lit la ligne OLB_ENGINE_READY sur stdout.
            # Tauri lance le sidecar sans fenêtre de console sous Windows.
            "--console",
            "--distpath", str(build_dir / "dist"),
            "--workpath", str(build_dir / "work"),
            "--specpath", str(build_dir),
            str(ENGINE / "run_engine.py"),
        ],
        check=True,
    )
    built = build_dir / "dist" / f"olb-engine{ext}"
    DEST.mkdir(parents=True, exist_ok=True)
    target_path = DEST / f"olb-engine-{target}{ext}"
    shutil.copy2(built, target_path)
    size_mb = target_path.stat().st_size / 1e6
    print(f"OK : {target_path} ({size_mb:.1f} Mo, {time.perf_counter() - t0:.0f} s, {platform.system()})")


if __name__ == "__main__":
    main()
