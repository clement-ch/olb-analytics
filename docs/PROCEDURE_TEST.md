# Procédure de test — Mac et PC Windows

**But** : produire, sur un vrai Mac et un vrai PC Windows, les mesures qui manquent pour clôturer la phase 0 et trancher entre Tauri et Electron (règle de décision : section 6 de la note de synthèse).
**Durée** : environ 45 minutes par poste la première fois (installation des outils comprise), 15 minutes ensuite.
**À me renvoyer** : le dossier `~/OLB-spike-rapports/` de chaque poste et la grille d'observation (section 4) remplie.

> Pourquoi compiler sur chaque poste ? Tauri et PyInstaller ne font pas de compilation croisée : l'installateur macOS se construit sur un Mac, l'installateur Windows sur un PC Windows. Dès qu'un dépôt GitHub existera, l'intégration continue fournira les deux installateurs et cette étape 1 disparaîtra (voir section 5).

---

## 1. Construire l'application

### 1.a Sur le Mac (macOS 12.3 ou plus récent)

Outils à installer une fois :

```bash
xcode-select --install                                   # compilateurs Apple
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh   # Rust (choix par défaut)
```

Puis installer **Node.js 22 LTS** et **Python 3.12** depuis leurs sites officiels (nodejs.org, python.org), ou avec Homebrew (`brew install node@22 python@3.12`).

Construction (depuis le dossier décompressé `olb-spike`) :

```bash
python3.12 -m venv .venv && source .venv/bin/activate
pip install -r engine/requirements-dev.txt
(cd engine && python -m pytest -q)                       # attendu : 9 passed
python tools/build_sidecar.py                            # attendu : OK … olb-engine-aarch64-apple-darwin
cd app && npm ci && npx tauri build --bundles app,dmg && cd ..
```

Installation : ouvrir `app/src-tauri/target/release/bundle/dmg/OLB Analytics Spike_0.1.0_aarch64.dmg` et glisser l'application dans **Applications**.

### 1.b Sur le PC Windows (Windows 10 ou 11, 64 bits)

Outils à installer une fois :

1. **Visual Studio Build Tools 2022**, charge de travail « Développement Desktop en C++ ».
2. **Rust** : `rustup-init.exe` depuis rustup.rs (choix par défaut).
3. **Node.js 22 LTS** (nodejs.org).
4. **Python 3.12** (python.org) en cochant « Add python.exe to PATH ».
5. WebView2 est déjà présent sur Windows 10/11 à jour.

Construction dans **PowerShell**, depuis le dossier `olb-spike` :

```powershell
py -3.12 -m venv .venv
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned      # une seule fois, si l'activation est refusée
.\.venv\Scripts\Activate.ps1
pip install -r engine\requirements-dev.txt
cd engine; python -m pytest -q; cd ..                    # attendu : 9 passed
python tools\build_sidecar.py                            # attendu : OK … olb-engine-x86_64-pc-windows-msvc.exe
cd app; npm ci; npx tauri build --bundles msi,nsis; cd ..
```

Installation : lancer le fichier `.msi` du dossier `app\src-tauri\target\release\bundle\msi\` (ou l'installateur `.exe` du dossier `nsis\`, qui installe pour l'utilisateur courant). Si SmartScreen s'affiche : « Informations complémentaires » puis « Exécuter quand même », et **note-le** dans la grille.

---

## 2. Vérifier l'installation sans Python (critère 1)

Le test probant est l'exécution sur un poste **où Python n'est pas installé**. Deux options, par ordre de préférence :

1. copier l'installateur (`.dmg` ou `.msi`) sur un second poste sans Python (idéalement un poste du staff) et l'installer ;
2. à défaut, sur ton poste : fermer tous les terminaux, puis lancer l'application **depuis le Finder ou le menu Démarrer** (elle n'hérite alors d'aucun environnement Python).

Sur Mac, un installateur copié depuis une autre machine est bloqué par Gatekeeper (application non notarisée). Contournement pour le test : clic droit sur l'application > **Ouvrir**, ou dans le Terminal :
`xattr -dr com.apple.quarantine "/Applications/OLB Analytics Spike.app"`

**Points à observer** :

| # | Vérification | Résultat attendu |
|---|---|---|
| 2.1 | Pastille « Moteur » en haut à droite | Verte, « Moteur v0.1.0 (sidecar) » en moins de 5 s |
| 2.2 | Carte « Moteur » (panneau de droite) | Temps de démarrage affiché : **à noter** (attendu < 2 s sur Mac, < 5 s sous Windows) |
| 2.3 | Moniteur d'activité (Mac) ou Gestionnaire des tâches (Windows) | Un processus `olb-engine` tourne, **aucun** `python` |
| 2.4 | Antivirus (Windows Defender) | Aucune alerte ni mise en quarantaine de `olb-engine.exe` (sinon : noter le message exact) |
| 2.5 | Fermer l'application, attendre 3 s | Plus aucun processus `olb-engine` (Mac : `pgrep -fl olb-engine` ; Windows : `tasklist | findstr olb-engine`) |

---

## 3. Vérifier la synchronisation du calque (critère 2)

Ouvrir l'application, cliquer **Ouvrir une vidéo…** et choisir `samples/test_25fps_h264.mp4`.

### 3.1 Contrôle visuel (5 minutes)

| # | Action | Ce qu'il faut observer |
|---|---|---|
| a | Vidéo en pause | Chaque cercle (bleu clair ou jaune) est **centré** sur le disque du joueur ; le réticule tombe au centre du disque |
| b | Flèche → dix fois, puis ← dix fois | Le joueur **33** (rangée du haut) change de case à **chaque** pression ; son cercle le suit sans aucun temps de retard. L'étiquette en bas à droite affiche « Écart : 0 » en vert |
| c | Maj + → (saut de 10 images) | Même chose ; le numéro « IMAGE 000xxx » incrusté = « Calque : image xxx » |
| d | Lecture à 1x, puis 0,25x, puis 2x | Le joueur **23** traverse le terrain en 1 s : le cercle ne doit **jamais** traîner derrière le disque. Noter tout décrochage visible |
| e | Redimensionner la fenêtre, passer en plein écran, déplacer la fenêtre vers un second écran (Retina ↔ externe) | Les cercles restent alignés |
| f | Panneau « Calque » > Horloge : `requestAnimationFrame + currentTime`, lecture 1x | Décalage visible attendu (méthode à proscrire) : sert de témoin. Revenir ensuite à `requestVideoFrameCallback` |
| g | Ouvrir `samples/test_25fps_h265.mp4` | Mac : lecture attendue. Windows : lecture ou erreur selon l'extension HEVC installée. **Noter le résultat** |
| h | (Tauri uniquement) Panneau « Vidéo » > Source : `Protocole asset Tauri`, rouvrir la vidéo H.264 | Lecture attendue ; le contrôle automatique peut afficher « tainted » (normal, le calque reste dessiné) |

### 3.2 Batterie automatique (≈ 45 s par vidéo)

Dans l'application : **Lancer la batterie** pour chacune des vidéos `test_25fps_h264.mp4`, `test_2997fps_h264.mp4`, `test_50fps_h264.mp4`. Ne pas toucher à la fenêtre pendant le test. Le chemin du rapport s'affiche à la fin.

Ou, en une commande, depuis le dossier `olb-spike` (environnement Python activé) :

```bash
# Mac
python tools/run_autotest.py --app "/Applications/OLB Analytics Spike.app"
# Windows (MSI installé pour tous les utilisateurs)
python tools\run_autotest.py --app "C:\Program Files\OLB Analytics Spike"
```

Le script lance l'application sur chaque vidéo de `samples/`, puis affiche un tableau de synthèse.

### 3.3 Comparaison avec Electron (Mac en priorité)

C'est la mesure qui départage les deux socles sur macOS : même interface, même moteur, Chromium embarqué au lieu de WebKit.

```bash
(cd app && npm run build)
cd electron && npm install
OLB_SPIKE_AUTOTEST="$PWD/../samples/test_25fps_h264.mp4" npm start       # Mac
```

```powershell
cd app; npm run build; cd ..\electron; npm install
$env:OLB_SPIKE_AUTOTEST = (Resolve-Path ..\samples\test_25fps_h264.mp4).Path; npm start; Remove-Item Env:OLB_SPIKE_AUTOTEST
```

Puis comparer : `python tools/report_summary.py ~/OLB-spike-rapports/*.json`.

---

## 4. Grille d'observation à remplir

| Point | Mac (Tauri) | Mac (Electron) | Windows (Tauri) |
|---|---|---|---|
| Modèle et OS (ex. MacBook Pro M2, macOS 15.2) | | | |
| 2.1 Moteur démarré (oui/non) | | | |
| 2.2 Temps de démarrage du moteur | | | |
| 2.3 Aucun processus Python | | | |
| 2.4 Alerte antivirus / SmartScreen | | | |
| 2.5 Aucun processus après fermeture | | | |
| 3.1 a–c Calque exact en pause et pas à pas | | | |
| 3.1 d Décrochage visible en lecture (1x / 0,25x / 2x) | | | |
| 3.1 e Alignement après redimensionnement / changement d'écran | | | |
| 3.1 g Lecture H.265 | | | |
| 3.1 h Lecture via protocole asset | | – | |
| 3.2 Lecture 1x : % calque exact (rapport) | | | |
| 3.2 Lecture 1x : images perdues (rapport) | | | |
| Ressenti général (fluidité, réactivité) | | | |

---

## 5. Variante : installateurs produits par l'intégration continue

Quand un dépôt GitHub privé sera créé et le code poussé, chaque push déclenche `.github/workflows/build.yml`, qui :

1. teste le moteur et vérifie les licences ;
2. construit l'application sur macOS (Apple Silicon) et sur Windows ;
3. installe le MSI en mode silencieux et lance la batterie sur les vidéos de `samples/` ;
4. publie en artefacts les installateurs **et** les rapports, avec un tableau de synthèse dans la page du job.

Les machines de l'intégration continue n'ont pas de GPU : leurs chiffres de fluidité seront plus pessimistes que sur les postes du staff, mais les résultats de positionnement (déplacements, pas à pas) y sont directement exploitables. Pour installer un `.dmg` téléchargé depuis GitHub, appliquer le contournement Gatekeeper de la section 2.
