# Note de synthèse — spike technique (phase 0)

**Projet** : application desktop d'analyse vidéo et statistique, Orléans Loiret Basket
**Objet** : valider le socle Tauri 2 + React/TypeScript + moteur Python en sidecar, et la synchronisation image par image d'un calque Canvas sur la vidéo
**Date** : 11 décembre 2026 — **Version** : 0.1.0

---

## 1. Synthèse

| Critère de sortie (16.10) | Statut | Preuve |
|---|---|---|
| Application installable **sans Python** | **Validé** sous Linux, macOS et Windows (installation automatisée en intégration continue) ; reste à vérifier sur un poste du staff | Paquet `.deb` installé dans un environnement sans Python dans le `PATH` : la coque lance le moteur empaqueté (19,5 Mo), qui répond en ~0,5 s ; aucun processus orphelin à la fermeture. L'intégration continue macOS + Windows et la procédure de test sont prêtes. |
| Calque **positionné correctement image par image** | **Validé** sur WebKit macOS, WebView2 Windows, Chromium, Electron et WebKitGTK (100 % exact, section 4.4) ; fluidité à confirmer sur un Mac réel avec GPU | Avec `requestVideoFrameCallback`, **100 % des images contrôlées** ont un calque exact en déplacement (101/101) et en lecture à 1x et 0,25x, sur Chromium, Electron et WebKitGTK. L'horloge historique (`requestAnimationFrame` + `currentTime`) n'est exacte que pour **12,8 %** des images à 1x et **0 %** à 2x : elle est exclue. |

**Recommandation** : conserver **Tauri 2** comme socle, **sous condition** du test sur un Mac réel (règle de décision en section 6). Electron reste le repli, prêt à l'emploi : la coque de comparaison est écrite et utilise la même interface et le même moteur.

**Limite majeure, à dire clairement** : je n'ai pas pu exécuter l'application sur un vrai Mac ni sur un vrai PC Windows. Les mesures de ce document viennent d'un conteneur Linux sans GPU (affichage virtuel Xvfb). WebKitGTK (Linux) et WKWebView (macOS) partagent le moteur WebCore mais **pas** la chaîne de décodage vidéo (GStreamer contre AVFoundation) : le résultat macOS doit être mesuré, il ne se déduit pas. La procédure de test (`docs/PROCEDURE_TEST.md`) et l'intégration continue sont conçues pour produire ces mesures en 15 minutes par poste.

---

## 2. Ce qui a été construit

| Brique | Contenu | Points notables |
|---|---|---|
| Moteur Python | FastAPI : `/health`, `/positions` (10 joueurs par image), `/media/register`, `/media/{id}/probe`, `/media/{id}/stream`, `/reports`, `/shutdown` | Écoute sur 127.0.0.1 uniquement, **jeton aléatoire** par session, CORS limité aux origines de la coque ; lecture des métadonnées MP4 en Python pur (aucun FFmpeg embarqué) ; diffusion vidéo avec requêtes `Range` ; 9 tests pytest |
| Empaquetage | PyInstaller `--onefile`, nommé selon le triplet Rust attendu par Tauri | 19,5 Mo sous Linux ; démarrage interne 30 ms, ~0,5 s mesuré par la coque (décompression comprise) |
| Coque Tauri 2 | ~220 lignes de Rust (dont le mode test automatique) : lance le sidecar, lit la ligne `OLB_ENGINE_READY`, transmet port et jeton, arrête le moteur à la fermeture | Double sécurité contre les processus orphelins : arrêt explicite + arrêt du moteur quand son entrée standard se ferme |
| Interface React | Lecteur vidéo, calque Canvas, pas à pas (← →, Maj = 10 images), vitesses 0,1x à 4x, mesures en direct, batterie de tests | Calque redimensionné selon la zone réellement occupée par l'image (`object-fit: contain`) et la densité de pixels de l'écran |
| Contrôle automatique | Vidéos de test avec code-barres du numéro d'image ; l'interface lit l'image **réellement affichée** et la compare à l'image utilisée pour le calque | C'est un arbitre indépendant de toute horloge : l'écart mesuré est l'écart réel |
| Coque Electron | ~160 lignes, même interface, même moteur | Uniquement pour la comparaison, non empaquetée |
| Intégration continue | GitHub Actions : tests + contrôle des licences, puis matrice macOS (arm64) + Windows (x64) : build, installation silencieuse (MSI), test automatique, rapports et installateurs en artefacts | Non exécutée à ce jour, faute de dépôt GitHub |

---

## 3. Méthode de mesure

1. `tools/generate_test_video.py` produit des vidéos dont chaque image contient les 10 joueurs aux positions **exactes** que renvoie le moteur (même fonction Python), le numéro d'image en clair et un code-barres (20 bits + parité).
2. À chaque image présentée, l'interface dessine le calque pour l'image *n* calculée depuis l'horloge, puis lit le code-barres de l'image affichée *m*. **Écart = n − m** (positif : calque en avance ; négatif : calque en retard).
3. La batterie automatique (≈ 45 s) enchaîne : 60 déplacements vers des images précises, 41 pas à pas (30 en avant, 10 en arrière), puis lecture continue à 1x (15 s), 0,25x (6 s) et 2x (10 s). Le rapport JSON est enregistré dans `~/OLB-spike-rapports/`.
4. Deux joueurs rendent tout décalage visible à l'œil : le n° 23 traverse le terrain en 1 s, le n° 33 change de case **à chaque image**.

---

## 4. Résultats mesurés (conteneur Linux, sans GPU, Xvfb)

### 4.1 Synchronisation (horloge `requestVideoFrameCallback`)

| Coque / moteur web | Vidéo | Déplacements (calque exact) | Pas à pas | Lecture 1x | Lecture 0,25x | Lecture 2x |
|---|---|---|---|---|---|---|
| Navigateur Chromium 158 | H.264 25 img/s | 60/60 | 41/41 | 376/376 (100 %) | 37/37 | 486/487 (99,8 %) |
| Navigateur Chromium 158 | H.264 29,97 img/s | 60/60 | 41/41 | 451/451 (100 %) | 44/44 | 566/573 (98,8 %)* |
| **Electron 45** (Chromium 156) | H.264 25 img/s | 60/60 | 41/41 | 376/376 (100 %) | 37/37 | 484/486 (99,6 %) |
| **Tauri 2** (WebKitGTK 2.52) | H.264 25 img/s | 60/60 | 41/41 | 207/207 (100 %) | 38/38 | 223/224 (99,6 %) |
| **Tauri 2** (WebKitGTK 2.52) | H.264 29,97 img/s | 60/60 | 41/41 | 204/204 (100 %) | 44/44 | 244/244 (100 %) |
| **Tauri 2** (WebKitGTK 2.52) | H.265 25 img/s | 60/60 | 41/41 | 245/245 (100 %) | 38/38 | 84/84 (100 %) |

\* mesure prise pendant une compilation Rust en parallèle ; une autre exécution sans charge donne 594/594.

Lecture : les rares écarts (−1) n'apparaissent qu'à 2x, sous charge, et correspondent à un calque en retard d'une image sur 1/12,5 s. À vitesse normale et ralentie, **aucun écart**.

### 4.2 Comparaison des horloges (Chromium, H.264 29,97 img/s)

| Horloge | Lecture 1x | Lecture 0,25x | Lecture 2x |
|---|---|---|---|
| `requestVideoFrameCallback` | **100 %** exact | **100 %** | 98,8 à 100 % |
| `requestAnimationFrame` + `currentTime` | 12,8 % (retard d'une image dans 87 % des cas) | 85,6 % | **0 %** (retard de deux images) |

### 4.3 Socle et installation

| Mesure | Valeur |
|---|---|
| Taille du paquet Linux (`.deb`) | 21 Mo (coque 5,6 Mo + moteur 19,5 Mo) |
| Démarrage du moteur (lancement → prêt) | 476 à 515 ms (dont 30 ms côté Python) |
| Latence `/health` | 44 à 70 ms (première requête) |
| Chargement de 500 images de positions | 22 à 39 ms |
| Coût du traitement par image (calque + contrôle) | 2,6 à 3,9 ms en moyenne, 9 ms au maximum |
| Processus orphelins après fermeture | aucun (arrêt explicite et arrêt sur fin d'entrée standard vérifiés) |

### 4.4 Mesures sur macOS et Windows (intégration continue, 12 décembre 2026)

Machines virtuelles GitHub Actions **sans GPU** ; application installée (MSI en mode silencieux sous Windows), batterie lancée automatiquement.

| Système / vue web | Vidéo | Déplacements | Pas à pas | Lecture 1x | Lecture 0,25x | Lecture 2x | Démarrage moteur |
|---|---|---|---|---|---|---|---|
| macOS arm64 / WebKit 21624 | H.264 25 | 60/60 | 41/41 | 100 % (272 img) | 100 % | 100 % | 5,0 s (1er lancement) |
| macOS arm64 / WebKit 21624 | H.265 25 | 60/60 | 41/41 | 100 % (273 img) | 100 % | 100 % | 0,9 s |
| macOS arm64 / WebKit 21624 | H.264 29,97 | 60/60 | 41/41 | 100 % (261 img) | 100 % | 100 % | 1,0 s |
| macOS arm64 / WebKit 21624 | H.264 50 | 60/60 | 41/41 | 100 % (339 img) | 100 % | 100 % | 1,0 s |
| Windows x64 / WebView2 158 | H.264 25 | 60/60 | 41/41 | 100 % (375 img, 0 perdue) | 100 % | 100 % | 1,5 s |
| Windows x64 / WebView2 158 | H.264 29,97 | 60/60 | 41/41 | 100 % (451 img, 0 perdue) | 100 % | 100 % | 1,2 s |
| Windows x64 / WebView2 158 | H.264 50 | 60/60 | 41/41 | 100 % (751 img, 1 perdue) | 100 % | 100 % | 1,2 s |
| Windows x64 / WebView2 158 | H.265 25 | illisible (pas de décodeur HEVC sur la machine) | | | | | |

Constats : **calque exact à 100 % sur les deux systèmes**, dans toutes les phases. Sous macOS virtualisé, environ 70 % des images sont présentées à 1x (rendu sans GPU) : la fluidité reste à confirmer sur un Mac réel. Sous Windows, la lecture est complète. H.265 confirmé non lisible sous Windows sans extension HEVC.

---

## 5. Constats techniques

1. **`requestVideoFrameCallback` est indispensable.** C'est la seule API qui notifie chaque image réellement présentée avec son horodatage. Elle est disponible dans WebView2 (Chromium), dans Electron et dans WebKit (Safari 15.4+, donc macOS 12.3+, version minimale fixée dans la configuration).
2. **Différence de comportement WebKit, trouvée et corrigée pendant le spike.** Après un déplacement, WebKit renvoie dans `mediaTime` la *position demandée* et non l'horodatage de l'image : avec un arrondi au plus proche, le calque était décalé d'une image après **chaque** déplacement (0/60 avant correctif, 60/60 après). La règle retenue (partie entière avec une tolérance de 1 % d'image) est juste sur les deux moteurs. C'est exactement le type d'écart que le spike devait révéler, et c'est la raison pour laquelle le test sur la WebKit de macOS reste obligatoire.
3. **Déplacement au centre de l'image.** Les déplacements visent `(n + 0,5) / cadence`, ce qui supprime l'ambiguïté aux frontières entre deux images : 100 % de déplacements exacts sur tous les moteurs testés.
4. **Fluidité sous WebKitGTK sans GPU.** WebKitGTK n'a présenté qu'environ 55 % des images à 1x dans l'affichage virtuel (décodage et composition logiciels), contre 100 % pour Chromium dans les mêmes conditions. Chaque image présentée avait un calque exact. Ce point **ne se transpose pas** à macOS, qui décode en matériel via AVFoundation ; il doit être mesuré sur le Mac. Par ailleurs, le compteur `presentedFrames` de WebKitGTK n'est pas fiable et `getVideoPlaybackQuality()` y renvoie zéro : le rapport le signale.
5. **Codecs.** H.264 est lu partout. H.265 est lu par WebKitGTK et le sera par macOS ; il est **refusé** par Electron sous Linux et dépend, sous Windows (WebView2), de l'extension HEVC et du matériel. La conversion en H.264 à l'import (copie de travail, section 16.6) est confirmée comme parade, quel que soit le socle.
6. **Source de la vidéo.** La vidéo est servie par le moteur en HTTP local (requêtes `Range`, en-têtes CORS) : le canvas reste lisible, ce qui autorise le contrôle automatique et, plus tard, l'extraction d'images côté interface ; le même chemin fonctionne avec Tauri et Electron. Le protocole `asset` de Tauri reste disponible en option (sélecteur dans l'interface) pour comparer.
7. **Démarrage du moteur.** Le mode `--onefile` de PyInstaller décompresse le moteur à chaque lancement : ~0,5 s ici, probablement 1 à 5 s sous Windows avec l'antivirus. Quand le moteur embarquera PyTorch/ONNX (plusieurs centaines de Mo), il faudra passer en mode `--onedir` livré comme ressource de l'application.
8. **Sécurité.** Moteur limité à la boucle locale, jeton aléatoire par lancement, origines CORS restreintes, politique de sécurité du contenu (CSP) stricte dans Tauri. À durcir avant diffusion : périmètre du protocole `asset` (actuellement dossiers personnels) et liste des fichiers que le moteur accepte d'ouvrir.

---

## 6. Recommandation Tauri contre Electron

| Critère | Tauri 2 | Electron | Avantage |
|---|---|---|---|
| Synchronisation image par image | Exacte sur WebKitGTK et Chromium (WebView2) ; **macOS à mesurer** | Exacte (Chromium identique sur tous les OS) | Electron, tant que macOS n'est pas mesuré |
| Cohérence entre macOS et Windows | Deux moteurs web différents à tester | Un seul moteur | Electron |
| Codecs | Décodeurs du système : HEVC natif sur Mac, aléatoire sous Windows | Décodeurs de Chromium : HEVC selon matériel | Équivalent (conversion H.264 dans les deux cas) |
| Taille de l'installateur | ~21 Mo mesurés (coque 5,6 Mo) | Environ 100 Mo de plus une fois compressé (Electron non empaqueté : 275 Mo mesurés sur disque) | Tauri |
| Mémoire au repos | Vue web du système, partagée | Chromium dédié (ordre de grandeur 150 à 300 Mo, non mesuré ici) | Tauri |
| Mises à jour de sécurité du moteur web | Assurées par l'OS | À notre charge (montée de version d'Electron) | Tauri |
| Code spécifique | ~220 lignes de Rust | ~160 lignes de JavaScript | Équivalent |
| Coût de bascule | — | Faible : interface et moteur strictement identiques, coque déjà écrite | — |

**Recommandation** : **retenir Tauri 2**, avec la règle de décision suivante, appliquée aux rapports produits sur le Mac et le PC du staff avec la vidéo `test_25fps_h264.mp4` :

- **Tauri confirmé** si, sur **les deux** systèmes : déplacements et pas à pas à 100 %, lecture 1x ≥ 99,5 % de calque exact, et au plus 1 % d'images perdues à 1x ;
- **bascule vers Electron** si macOS (WebKit) ne tient pas ces seuils alors que la coque Electron les tient sur le même Mac. Coût estimé : 2 à 3 jours (empaquetage electron-builder, signature, mise à jour automatique), sans retoucher l'interface ni le moteur.

Le risque principal de Tauri est concentré sur macOS ; sous Windows, WebView2 repose sur Chromium, et les résultats Chromium mesurés ici sont un bon indicateur.

---

## 7. Ce qui reste ouvert ou bloque

| Sujet | Nature | Action proposée |
|---|---|---|
| Test sur un vrai Mac et un vrai PC Windows | Bloquant pour la décision | Procédure `docs/PROCEDURE_TEST.md` (≈ 15 min par poste), rapports à me transmettre |
| Intégration continue non exécutée | Pas de dépôt GitHub | Créer un dépôt privé (sur ton accord), pousser, lancer le workflow |
| Signature macOS et notarisation | Sans compte Apple Developer (99 USD/an), Gatekeeper bloque l'application téléchargée | Spike : signature ad hoc + contournement documenté ; avant diffusion au staff : compte Apple |
| Signature Windows | SmartScreen et antivirus : avertissements et faux positifs possibles sur l'exécutable PyInstaller | Certificat de signature de code avant diffusion ; mesurer les faux positifs dès maintenant |
| Mac Intel | La CI produit seulement Apple Silicon | Ajouter une cible `x86_64-apple-darwin` ou un binaire universel si le staff a des Mac Intel |
| Vidéos longues et haute définition | Non testé (clips de 30 à 60 s en 720p) | Tester un match complet 1080p (≈ 2 h) en phase 1 : déplacements dans un fichier de plusieurs Go |
| Licences | Voir section 8 | Décisions à prendre par toi, éventuellement avec un conseil |

---

## 8. Licences : points à trancher (non tranchés ici)

- **Aucune dépendance AGPL ni GPL n'est embarquée** dans le binaire distribué (Tauri MIT/Apache-2.0, React MIT, FastAPI MIT, Starlette et Uvicorn BSD-3, Pydantic MIT, OpenTelemetry API Apache-2.0). L'intégration continue fait échouer le build si une dépendance GPL ou AGPL apparaît dans le moteur.
- **PyInstaller** est sous GPL-2.0 **avec une exception** qui autorise la distribution, sous n'importe quelle licence, des applications produites. C'est l'usage prévu par ses auteurs ; à faire confirmer si le club exige une revue formelle.
- **FFmpeg** n'est **pas** embarqué : le générateur de vidéos de test l'utilise uniquement sur le poste de développement. Son intégration future (conversion H.264, extraits) posera une question LGPL/GPL selon la compilation retenue.
- **Electron**, en cas de bascule, embarque une version de FFmpeg pour décoder H.264 : à examiner à ce moment-là.
- **Modèles de vision** (phase 1) : les modèles YOLO d'Ultralytics sont sous AGPL-3.0 ou licence commerciale ; aucun n'est introduit dans ce spike. Le choix du détecteur devra intégrer ce critère avant toute ligne de code.

---

## 9. Prochaines étapes proposées

1. Exécuter la procédure de test sur un Mac et un PC Windows, et appliquer la règle de décision de la section 6.
2. Créer un dépôt GitHub privé pour activer l'intégration continue (installateurs et rapports produits automatiquement sur les deux systèmes).
3. Lancer la phase 1 (POC vision caméra fixe) en réutilisant tel quel le contrat moteur ↔ interface : seul le contenu de `/positions` change (positions réelles au lieu de positions factices).
