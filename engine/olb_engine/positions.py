"""Positions factices et déterministes de 10 joueurs, indexées par numéro d'image.

Cette fonction est la « vérité terrain » du spike : elle est utilisée
  1. par le moteur (point d'entrée /positions) ;
  2. par le générateur de vidéo de test (tools/generate_test_video.py), qui
     incruste exactement les mêmes positions dans l'image.
Si le calque Canvas est parfaitement synchronisé, chaque cercle dessiné par
l'interface entoure exactement le disque incrusté dans la vidéo.

Coordonnées normalisées : x et y dans [0, 1], origine en haut à gauche de
l'image vidéo (et non du terrain : la calibration terrain arrive en phase 1).

Deux joueurs sont volontairement conçus pour rendre un décalage d'une image
immédiatement visible :
  - le joueur 5 (« sprinteur ») traverse le terrain à grande vitesse ;
  - le joueur 10 (« téléporteur ») change de case à chaque image, selon un
    cycle de 8 cases : un décalage d'une seule image le place dans la
    mauvaise case.
"""

from __future__ import annotations

import math
from dataclasses import asdict, dataclass

# Zone de jeu dans l'image (laisse une bande en haut pour le code-barres
# et le numéro d'image incrustés par le générateur).
COURT_LEFT = 0.06
COURT_RIGHT = 0.94
COURT_TOP = 0.20
COURT_BOTTOM = 0.94

TELEPORT_SLOTS = 8


@dataclass(frozen=True)
class PlayerPosition:
    id: int  # 1..10
    team: str  # "home" | "away"
    number: int  # numéro de maillot affiché
    x: float  # 0..1, largeur de l'image
    y: float  # 0..1, hauteur de l'image

    def to_dict(self) -> dict:
        return asdict(self)


def _lerp(a: float, b: float, t: float) -> float:
    return a + (b - a) * t


def _court_point(u: float, v: float) -> tuple[float, float]:
    """Convertit (u, v) dans [0, 1]² en coordonnées image dans la zone de jeu."""
    return _lerp(COURT_LEFT, COURT_RIGHT, u), _lerp(COURT_TOP, COURT_BOTTOM, v)


def players_at(frame: int, fps: float) -> list[PlayerPosition]:
    """Positions des 10 joueurs à l'image `frame` (0-indexée).

    Le temps t = frame / fps sert à garder une vitesse de déplacement
    réaliste quel que soit le nombre d'images par seconde ; le joueur 10
    dépend, lui, directement du numéro d'image.
    """
    if frame < 0:
        raise ValueError("frame doit être >= 0")
    if fps <= 0:
        raise ValueError("fps doit être > 0")

    t = frame / fps
    out: list[PlayerPosition] = []

    # Joueurs 1 à 4 (domicile) et 6 à 9 (extérieur) : courbes de Lissajous lentes.
    for i in range(10):
        pid = i + 1
        team = "home" if pid <= 5 else "away"
        number = [4, 7, 9, 11, 23, 5, 8, 12, 15, 33][i]

        if pid == 5:
            # Sprinteur : aller-retour horizontal en 2 s (≈ 0,9 largeur par seconde).
            period = 2.0
            phase = (t % period) / period
            u = phase * 2 if phase < 0.5 else 2 - phase * 2
            v = 0.5
        elif pid == 10:
            # Téléporteur : une case différente à chaque image (8 cases).
            slot = frame % TELEPORT_SLOTS
            u = 0.1 + 0.8 * (slot / (TELEPORT_SLOTS - 1))
            v = 0.08
        else:
            k = i if pid < 5 else i - 1
            fx = 0.11 + 0.017 * k
            fy = 0.07 + 0.013 * k
            ph = 0.7 * k
            cu = 0.25 if team == "home" else 0.75
            u = cu + 0.2 * math.sin(2 * math.pi * fx * t + ph)
            v = 0.3 + 0.08 * (k % 4) + 0.18 * math.sin(2 * math.pi * fy * t + ph * 1.3)

        x, y = _court_point(u, v)
        out.append(PlayerPosition(id=pid, team=team, number=number, x=round(x, 6), y=round(y, 6)))

    return out
