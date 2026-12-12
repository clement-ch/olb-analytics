# OLB Analytics — spike technique (phase 0)

Socle de l'application desktop d'analyse vidéo et statistique du basket (Orléans Loiret Basket) :
coque **Tauri 2**, interface **React + TypeScript**, moteur **Python (FastAPI)** empaqueté avec
**PyInstaller** et lancé en *sidecar*. Le spike valide deux critères de sortie de la feuille de route
(section 16.10 du cadrage) :

1. une application **installable sans Python** sur macOS et Windows ;
2. une **lecture vidéo avec un calque Canvas positionné correctement image par image**.

Pas de modèle de vision à ce stade : le moteur renvoie des positions **factices mais déterministes**
de 10 joueurs, et des vidéos de test « vérité terrain » incrustent exactement les mêmes positions,
plus un code-barres du numéro d'image que l'interface lit pour **mesurer** la synchronisation.

- **Spécification fonctionnelle et technique générale** (application cible, modules, architecture, lots) : [`docs/SPECIFICATION_GENERALE.md`](docs/SPECIFICATION_GENERALE.md)
- Note de synthèse et recommandation Tauri / Electron : [`docs/NOTE_SYNTHESE.md`](docs/NOTE_SYNTHESE.md)
- Procédure de test sur Mac et PC Windows : [`docs/PROCEDURE_TEST.md`](docs/PROCEDURE_TEST.md)

![Interface du spike : calque synchronisé sur la vidéo de test](docs/img/interface-calque.png)

## Arborescence

```
engine/                  Moteur Python (FastAPI) : /health, /positions, /media/*, /reports
  olb_engine/positions.py   Positions factices déterministes (10 joueurs)
  olb_engine/mp4probe.py    Lecture des métadonnées MP4 en Python pur (cadence, codec)
  olb_engine/server.py      Lancement : port libre, ligne OLB_ENGINE_READY, arrêt sur EOF
  tests/                    Tests pytest
app/                     Interface React + coque Tauri
  src/sync/FrameSync.ts     Cœur : horloge requestVideoFrameCallback + calque Canvas
  src/sync/barcode.ts       Lecture du code-barres (image réellement affichée)
  src/sync/testBattery.ts   Batterie de tests automatique (≈ 45 s)
  src-tauri/src/lib.rs      Coque Rust : lance/arrête le sidecar, transmet port + jeton
electron/                Coque Electron de comparaison (même interface, même moteur)
tools/
  generate_test_video.py    Génère les vidéos de test (code-barres + joueurs incrustés)
  build_sidecar.py          PyInstaller → app/src-tauri/binaries/olb-engine-<triplet>
  run_autotest.py           Lance l'appli installée en test automatique, résume les rapports
  report_summary.py         Tableau Markdown à partir des rapports JSON
samples/                 Vidéos de test (H.264 25 / 29,97 / 50 img/s, H.265 25 img/s)
docs/                    Note de synthèse, procédure de test, rapports mesurés sous Linux
.github/workflows/       Intégration continue : matrice macOS + Windows, test automatique
```

## Prérequis développeur (pas pour l'utilisateur final)

| Outil | Version testée | Rôle |
|---|---|---|
| Python | 3.12 ou 3.13 | moteur, PyInstaller |
| Node.js | 22 LTS | interface (Vite 8), CLI Tauri |
| Rust | stable (1.97 testé) | coque Tauri |
| macOS | Xcode Command Line Tools (`xcode-select --install`) | compilation |
| Windows | Visual Studio Build Tools (C++), WebView2 (présent sur Windows 10/11) | compilation |
| ffmpeg | facultatif | uniquement pour régénérer les vidéos de test |

## Démarrage rapide

```bash
# 1. Moteur Python
python -m venv .venv && source .venv/bin/activate      # Windows : .venv\Scripts\activate
pip install -r engine/requirements-dev.txt
(cd engine && python -m pytest -q)

# 2. Sidecar (exécutable autonome du moteur, à refaire sur chaque OS)
python tools/build_sidecar.py

# 3. Application
cd app && npm ci
npx tauri dev            # développement (rechargement à chaud de l'interface)
npx tauri build          # installateurs : .dmg/.app (macOS), .msi/.exe (Windows)
```

Développement de l'interface seule dans un navigateur :

```bash
(cd engine && python -m olb_engine --port 8765 --token dev)
(cd app && npm run dev)  # puis http://localhost:1420/?engine=http://127.0.0.1:8765&token=dev
```

Coque Electron de comparaison (après `npm run build` dans `app/` et le build du sidecar) :

```bash
cd electron && npm install && npm start
```

## Test automatique

```bash
python tools/run_autotest.py --app "/Applications/OLB Analytics Spike.app"              # macOS
py tools\run_autotest.py --app "C:\Program Files\OLB Analytics Spike"                    # Windows
```

Chaque rapport est écrit dans `~/OLB-spike-rapports/`. Variables utiles :
`OLB_SPIKE_AUTOTEST=<vidéo>` (lance la batterie puis ferme l'appli),
`OLB_SPIKE_AUTOTEST_CLOCK=raf` (compare avec l'horloge historique),
`OLB_ENGINE_URL` + `OLB_ENGINE_TOKEN` (utiliser un moteur lancé à la main avec `tauri dev`).

## Licences

Code du spike : propriétaire (à définir). Dépendances embarquées : Tauri (MIT/Apache-2.0),
React (MIT), FastAPI (MIT), Starlette (BSD-3), Uvicorn (BSD-3), Pydantic (MIT). **Aucune dépendance
AGPL ni GPL n'est embarquée** ; l'intégration continue le vérifie (`pip-licenses --fail-on`).
PyInstaller (outil de build) est sous GPL-2.0 avec une exception qui autorise la distribution
fermée des applications produites : point à faire confirmer (voir la note de synthèse).
