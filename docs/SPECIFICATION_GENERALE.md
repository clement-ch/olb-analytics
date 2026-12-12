# Spécification fonctionnelle et technique générale

**OLB Analytics — application d'analyse vidéo et statistique du basket (client pilote : Orléans Loiret Basket)**

| Élément | Valeur |
|---|---|
| Version | 0.3 — brouillon soumis à revue |
| Date | 12 décembre 2026 |
| Auteur | Claude, pour Clément (porteur et propriétaire du produit) |
| Statut | À relire et valider par Clément ; les hypothèses marquées **H-xx** et les questions **Q-xx** attendent une confirmation |
| Documents de référence | Document de cadrage `OLB_Projet_Dashboard_Analytics_Basket.md` (16 sections, la section 16 faisant référence) ; note de synthèse du spike `docs/NOTE_SYNTHESE.md` ; procédure de test `docs/PROCEDURE_TEST.md` |

### Historique des versions

| Version | Date | Changements |
|---|---|---|
| 0.1 | 12/12/2026 | Première version, rédigée sous hypothèses (caméra fixe prioritaire, démonstrateur personnel) |
| 0.2 | 12/12/2026 | Intégration des réponses de Clément : **produit commercial** dont il est propriétaire, client pilote OLB ; **vidéo de diffusion en priorité**, caméra fixe en appui ; **premier cas d'usage = une possession finie par un tir** ; **plusieurs postes** dès le départ ; développement appuyé sur les **skills Claude**. Conséquences : section 2.5 (synthèse des changements), feuille de route réordonnée (section 11), licences traitées comme décision (9.8), droits de diffusion et RGPD commercial (8.6, 13), distribution signée dès la phase 1 (8.4), méthode de développement (section 15) |
| 0.3 | 12/12/2026 | Ajout de D-21 (cible : niveau professionnel, un seul club ; pas de modèle de prix) ; la phase 5 devient conditionnelle |
| 0.3 (initiale) | 12/12/2026 | Source vidéo précisée (capture d'écran de LNB TV pour le développement et les tests, puis droits de récupération ou caméra fixe du club) : section 5.5 ; analyse des **adversaires** au même rang que celle de l'équipe propre (D-19, M11 refondu, gestion multi-équipes) ; **comparaison fonctionnelle avec Sqvad** (section 5.6 et annexe D) ; clause de responsabilité sur l'origine des vidéos dans la licence d'utilisation (EF-COM-03) |

---

## Sommaire

0. [Mode d'emploi du document](#0-mode-demploi-du-document)
1. [Synthèse : où le projet mène](#1-synthèse--où-le-projet-mène)
2. [Miroir de compréhension](#2-miroir-de-compréhension)
3. [Vision, objectifs et indicateurs de succès](#3-vision-objectifs-et-indicateurs-de-succès)
4. [Utilisateurs, rôles et cas d'usage](#4-utilisateurs-rôles-et-cas-dusage)
5. [Périmètre et hors-périmètre](#5-périmètre-et-hors-périmètre)
6. [Spécification fonctionnelle par module](#6-spécification-fonctionnelle-par-module)
7. [Modèle de données du jeu (modèle conceptuel)](#7-modèle-de-données-du-jeu-modèle-conceptuel)
8. [Exigences non fonctionnelles](#8-exigences-non-fonctionnelles)
9. [Architecture technique cible](#9-architecture-technique-cible)
10. [Modèle de données physique](#10-modèle-de-données-physique)
11. [Découpage en lots et jalons](#11-découpage-en-lots-et-jalons)
12. [Stratégie de qualité, de test et de mesure](#12-stratégie-de-qualité-de-test-et-de-mesure)
13. [Risques](#13-risques)
14. [Hypothèses, points ouverts et questions](#14-hypothèses-points-ouverts-et-questions)
15. [Méthode de développement assistée par les skills Claude](#15-méthode-de-développement-assistée-par-les-skills-claude)
16. [Glossaire](#16-glossaire)
- [Annexe A — Ontologie des événements de jeu](#annexe-a--ontologie-des-événements-de-jeu)
- [Annexe B — Catalogue des indicateurs statistiques](#annexe-b--catalogue-des-indicateurs-statistiques)
- [Annexe C — Traçabilité avec le document de cadrage](#annexe-c--traçabilité-avec-le-document-de-cadrage)
- [Annexe D — Comparaison fonctionnelle avec Sqvad](#annexe-d--comparaison-fonctionnelle-avec-sqvad)

---

## 0. Mode d'emploi du document

### 0.1 Objet

Ce document décrit **l'application cible dans son ensemble**, et non la seule phase suivante. Il a trois fonctions :

1. **Ne rien oublier** : recenser l'ensemble des fonctions, des données, des contraintes et des chantiers transverses (installation, mises à jour, conformité, sauvegarde), y compris ceux qui n'apparaissent qu'en fin de feuille de route.
2. **Donner le cap** : montrer comment chaque phase de la feuille de route (section 16.10 du cadrage) contribue à l'application finale, et ce que le staff peut faire concrètement à l'issue de chacune.
3. **Servir de miroir** : expliciter ce qui est compris du projet, distinguer les décisions des hypothèses, et lister franchement les zones d'ombre (section 2 et section 14) plutôt que de les combler silencieusement.

### 0.2 Conventions

| Notation | Signification |
|---|---|
| **EF-Mxx-nn** | Exigence fonctionnelle du module Mxx |
| **ENF-xx** | Exigence non fonctionnelle |
| **RG-xx** | Règle de gestion |
| **H-xx** | Hypothèse de rédaction, à confirmer ; le document reste valable si elle est confirmée, et indique ce qui change sinon |
| **Q-xx** | Question ouverte adressée à Clément ou au club |
| **D-xx** | Décision déjà prise (cadrage ou spike) |
| **R-xx** | Risque |

Priorités (méthode MoSCoW) : **M** = indispensable (Must), **S** = important (Should), **C** = souhaitable (Could), **W** = exclu de la version 1 (Won't, pour l'instant).

Phase : numéro de phase de la feuille de route 16.10 (0 à 5) à laquelle l'exigence est livrée.

### 0.3 Ce que ce document n'est pas

- Ce n'est pas une spécification détaillée prête à coder pour chaque écran : les maquettes et les spécifications détaillées seront produites lot par lot, au début de chaque phase.
- Ce n'est pas un avis juridique : les sections relatives aux licences et au RGPD identifient les questions et les options, la validation revient au club et, le cas échéant, à un juriste.
- Les chiffres de précision, de durée de traitement et de volume sont des **ordres de grandeur ou des cibles**, pas des mesures, sauf mention explicite (les seules mesures disponibles à ce jour sont celles du spike).

---

## 1. Synthèse : où le projet mène

### 1.1 La destination en une phrase

Un **produit logiciel**, dont Clément est propriétaire, installé sur les postes du staff d'un club (macOS et Windows), qui **transforme une vidéo de match — d'abord une vidéo de diffusion, puis une vidéo de caméra fixe — en données de jeu fiables** (possessions, tirs, passes, positions), **validées rapidement par un humain**, et qui les restitue **sous forme de statistiques, de rejeux 2D et de clips toujours reliés à l'image vidéo**. L'Orléans Loiret Basket en est le **client pilote** ; le produit a vocation à être **vendu** à d'autres clubs.

### 1.2 La chaîne de valeur

```
 Vidéo            Ingestion         Compréhension        Reconnaissance       Validation        Données de jeu       Restitution
 (diffusion,  ->  (bibliothèque, -> de la vidéo      ->  (joueurs, équipes, -> (humain dans -> (possessions,    -> (tableaux de bord,
  caméra fixe)     copie de          (plans, terrain      ballon, tirs,         la boucle,       tirs, passes,       rejeu 2D, clips,
                   travail H.264)    par image, bandeau   passes, possessions)  corrections      positions, stats)   scouting, rapports)
                                     de score)                                  tracées)
                                                                                    |
                                                                                    +--> données étiquetées --> amélioration des modèles
```

L'étape « compréhension de la vidéo » est **nouvelle en version 0.2** : une vidéo de diffusion alterne plans larges, gros plans, ralentis et coupures. Avant toute reconnaissance, il faut découper la vidéo en plans, ne garder que les plans exploitables, et recalculer la position du terrain **à chaque image** puisque la caméra bouge et zoome.

Le point clé, déjà identifié dans le cadrage (section 10), reste valable : **la question n'est pas « la machine sait-elle tout reconnaître ? » mais « combien de temps humain faut-il pour obtenir des données exploitables ? »**. Le produit est donc conçu autour de la **validation assistée** : la machine propose, l'humain confirme ou corrige en quelques secondes, et chaque correction améliore les modèles.

### 1.3 Ce que le staff peut faire à l'issue de chaque phase (feuille de route v0.2)

| Phase | Ce qui est livré | Ce que le staff peut faire concrètement |
|---|---|---|
| **0 — Spike** (livré) | Socle Tauri + moteur Python + lecteur avec calque synchronisé | Rien encore : preuve technique (installation sans Python, calque exact image par image sur macOS et Windows) |
| **1 — Tranche verticale « une possession finie par un tir »** | Sur une vidéo de diffusion : découpage en plans, calibration du terrain par image (assistée), joueurs et équipes, ballon et tir (assistés), fiche de possession, rejeu 2D ; installateurs **signés** et mise à jour automatique | Sélectionner une possession d'un match diffusé, obtenir **le tireur, la position et le résultat du tir, les passes et le rejeu 2D de la possession**, reliés au clip, après une courte validation |
| **2 — Match complet, statistiques et adversaires** | Toutes les possessions d'un match diffusé, files de validation, codage manuel, bibliothèque, référentiels multi-équipes, tableaux de bord, profils d'adversaires, clips et playlists | Obtenir **la carte de tirs et les possessions d'un match entier**, de l'OLB **ou d'un adversaire**, consulter les indicateurs et le profil d'une équipe adverse, cliquer sur un chiffre pour voir les actions |
| **3 — Passes, schémas, rejeu, rapports** | Passes et réseaux de passes, schémas simples, règles de coaching, rapports post-match et adverses | **Rejouer toutes les possessions**, recevoir des constats fondés sur les règles du coach, produire un rapport post-match ou adverse |
| **4 — Caméra fixe et entraînements** | Calibration unique, suivi des 10 joueurs en continu, chasubles, indicateurs physiques | Analyser les **entraînements** et obtenir des données complètes (tous les joueurs visibles en permanence) sur les matchs à domicile |
| **5 — Commercialisation et réseau** (conditionnelle, D-21) | Configuration multi-clubs, licences d'utilisation, mode serveur local (tablette), synchronisation entre postes | Déployer le produit **dans d'autres clubs** ; travailler à plusieurs sur une même bibliothèque |

Conséquence favorable du choix de la diffusion : **le scouting adverse utilise la même technologie que l'analyse des matchs de l'OLB**. Conformément à D-19, il n'est pas un chantier de fin de projet : profils d'adversaires dès la phase 2, rapports de préparation en phase 3, sous réserve des droits sur les vidéos.

### 1.4 Propositions structurantes de ce document

Ces propositions ne sont pas toutes validées ; elles sont signalées pour être challengées.

1. **Tranche verticale d'abord** (nouveau en 0.2). Le premier cas d'usage choisi par Clément (une possession finie par un tir) traverse toutes les couches. La phase 1 le réalise de bout en bout, **en mode semi-automatique** (l'humain peut corriger la calibration, le ballon ou le tireur), plutôt que de perfectionner chaque brique séparément. On automatise ensuite là où la mesure montre que le temps humain est le plus élevé.
2. **Codage manuel des événements dès la phase 2** (module M07) : filet de sécurité si la reconnaissance automatique reste imparfaite sur la diffusion, et source de données d'entraînement.
3. **Séparation stricte des résultats de la machine et des corrections humaines** (section 7.4) : relancer une analyse avec un meilleur modèle n'efface jamais le travail de validation.
4. **Aucun composant sous licence AGPL ou GPL dans le produit distribué** (décision proposée D-14, section 9.8) : incompatible avec un produit propriétaire vendu.
5. **Le produit ne capture lui-même aucun flux** (D-15, section 5.5) : il importe des fichiers fournis par l'utilisateur, qui répond de leur origine. C'est une condition pour pouvoir le vendre.
6. **Les adversaires sont analysés comme l'équipe propre** (D-19) : modèle multi-équipes symétrique, scouting livré dès la phase 2.
7. **Le socle fonctionnel de Sqvad est la base attendue**, la différenciation vient de la reconnaissance automatique et des données spatiales (section 5.6, annexe D).

---

## 2. Miroir de compréhension

Cette section répond directement à la question « as-tu tous les éléments de compréhension du projet ? ». Elle distingue quatre niveaux de certitude, puis récapitule ce que les réponses de Clément du 12 décembre 2026 ont changé.

### 2.1 Ce qui est décidé (et ne sera pas rouvert sans raison forte)

| Réf. | Décision | Source |
|---|---|---|
| D-01 | Application **unique** : lecture vidéo, reconnaissance, validation, statistiques, scouting et rapports dans le même outil | Cadrage 12.1 et 16.1 |
| D-02 | **Installable sur macOS et Windows**, sans prérequis technique (ni Python ni ligne de commande), **sur plusieurs postes** | Cadrage 16.1 ; réponse 3 de Clément |
| D-03 | **Power BI abandonné** ; Supabase seulement en option de synchronisation | Cadrage 16.1, 16.4 |
| D-04 | Socle **Tauri 2** (Electron en repli), interface **React 19 + TypeScript + Vite**, graphiques **ECharts / D3**, calque et rejeu **PixiJS / Canvas** | Cadrage 16.3, spike |
| D-05 | Moteur **Python** (FastAPI, ONNX Runtime) empaqueté en **sidecar PyInstaller**, à l'écoute sur 127.0.0.1 avec jeton de session | Cadrage 16.4, spike |
| D-06 | **SQLite** pour les données transactionnelles, **Parquet + DuckDB** pour l'analytique (positions, événements) | Cadrage 16.5 |
| D-07 | **Local d'abord** : aucune donnée ne quitte le poste par défaut | Cadrage 16.4, 16.9 |
| D-08 | **Vidéo de diffusion en priorité** (match diffusé en streaming), **caméra fixe ensuite, en appui** | Réponse 2 de Clément (remplace la priorité caméra fixe du cadrage 12.5) |
| D-09 | NitoMatch (AGPL-3.0) est une **référence d'architecture uniquement** : aucun code n'est repris | Cadrage 12.3, 12.8 |
| D-10 | Synchronisation du calque par `requestVideoFrameCallback`, image *n* = `floor(mediaTime × fps + 0,01)`, positionnement à `(n + 0,5) / fps` ; exactitude mesurée à 100 % sur macOS (WebKit) et Windows (WebView2) | Spike, note de synthèse 4.4 |
| D-11 | **Tauri retenu** à l'issue du spike (règle de décision atteinte) | Spike |
| D-12 | Intégration continue GitHub Actions en matrice **macOS arm64 + Windows x64**, avec contrôle des licences (`pip-licenses --fail-on`) | Spike |
| D-13 | Terrain de référence **FIBA 28 × 15 m** | Cadrage 11.4 |
| D-16 | **Produit propriétaire** de Clément, client pilote OLB, **destiné à la vente** | Réponses 1 et 4 de Clément |
| D-17 | **Premier cas d'usage** : reconnaissance et analyse d'une **possession de jeu finie par un tir** | Réponse 5 de Clément |
| D-18 | Développement appuyé au **maximum sur les skills Claude** disponibles (méthode, section 15) | Message de Clément |
| D-15 | **Le produit ne capture lui-même aucun flux** : il importe des fichiers vidéo fournis par l'utilisateur. La **responsabilité de l'origine et des droits d'usage des fichiers** reste du côté de l'utilisateur (le club), et la licence d'utilisation le stipule (EF-COM-03) | Principe d'architecture réaffirmé après la réponse de Clément du 12/12/2026 (section 5.5) |
| D-19 | L'application analyse **les adversaires au même titre que l'équipe propre** : toutes les équipes, leurs effectifs et leurs vidéos sont gérés de la même façon ; le scouting est une fonction **centrale** | Message de Clément du 12/12/2026 |
| D-20 | **Sqvad** (sqvad.fr) est la **référence fonctionnelle** pour le codage, les statistiques et la restitution ; le produit s'en différencie par la reconnaissance automatique (section 5.6, annexe D) | Message de Clément du 12/12/2026 |
| D-21 | **Cible actuelle : le niveau professionnel et un seul club** (l'OLB). D'autres cibles (autres clubs, niveau amateur) ne seront envisagées qu'en fonction de la maturité et de l'efficacité mesurées du produit. **Pas de modèle de prix** à ce stade | Message de Clément du 12/12/2026, 19 h 55 |

**Décisions proposées, en attente de validation par Clément** :

| Réf. | Décision proposée | Raison |
|---|---|---|
| D-14 | **Exclure du produit distribué tout composant AGPL ou GPL**, en particulier YOLO d'Ultralytics (code et poids), au profit de détecteurs sous licence Apache-2.0 ou MIT ; FFmpeg en build LGPL | L'AGPL imposerait de publier le code source du produit vendu ; la seule alternative est une licence commerciale Ultralytics payante (section 9.8) |

### 2.2 Ce qui est compris (interprétation du besoin, sans ambiguïté majeure)

- Le projet est un **produit personnel** de Clément, distinct de la plateforme bénévoles de l'OLB. **Le staff de l'OLB n'est pas encore informé** : le produit doit être suffisamment abouti pour être **présenté** puis **proposé** au club (LNB Élite 2, salle CO'Met Arena), puis à d'autres clubs.
- La finalité pour le client est l'**aide à la décision sportive** : améliorer le jeu de l'équipe, suivre la progression individuelle, préparer les adversaires.
- La finalité pour Clément est double : un outil qui fonctionne réellement, et un **produit commercialisable** (propriété intellectuelle maîtrisée, licences compatibles, installation et mise à jour professionnelles).
- Le **lien systématique entre une donnée et son image vidéo** est la valeur différenciante : tout chiffre doit pouvoir être « ouvert » en clips.
- Le principe directeur est « **mesurer avant d'investir** » : chaque phase se termine par une mesure de qualité qui conditionne la suivante.

### 2.3 Ce qui est supposé (hypothèses de rédaction)

| Réf. | Hypothèse |
|---|---|
| H-01 | Le premier utilisateur au club sera **un entraîneur adjoint ou un analyste vidéo** ; tant que le club n'est pas informé, Clément joue le rôle d'utilisateur |
| H-02 | La version 1 fonctionne avec **une bibliothèque locale par poste** ; le partage entre postes passe par export / import, puis par une synchronisation optionnelle (phase 5). « Duplicable sur plusieurs postes » est compris comme « installable et configurable sur plusieurs postes », pas comme « base partagée en temps réel » (Q-06) |
| H-03 | L'interface est **en français** en version 1, avec les textes externalisés ; l'**anglais** devient probable si le produit est vendu hors de France |
| H-04 | Le **fonctionnement hors ligne** est obligatoire pour tout le cœur de l'application ; seuls l'import de données publiques, l'activation de licence, la mise à jour et le téléchargement des modèles nécessitent Internet |
| H-05 | La vidéo de diffusion source est en **1080p, 25 ou 50 images/s**, issue d'une diffusion de type LNB TV ; la caméra fixe éventuelle (phase 4) est en 1080p, une caméra plein terrain |
| H-06 | Le **poste de Clément** sert au développement et aux tests ; les postes cibles du club ne sont pas connus. Le produit doit donc fonctionner sur un portable sans GPU dédié (plus lentement) et tirer parti d'un GPU NVIDIA ou d'un Mac Apple Silicon s'il est présent |
| H-07 | Pas d'**usage au banc** pendant les matchs en version 1 |
| H-08 | Des **joueurs mineurs** peuvent apparaître (vidéos d'espoirs, entraînements communs) ; le dispositif RGPD le prévoit |
| H-09 | La saison régulière d'Élite 2 compte de l'ordre de **34 journées** (à vérifier) |
| H-10 | Sur la diffusion, le **bandeau de score** (score, période, chronomètre) est lisible par OCR et permet d'aligner le temps vidéo sur le temps de jeu ; sur caméra fixe, l'alignement se fait par repères manuels |

### 2.4 Ce qui est inconnu (zones d'ombre franches)

1. **Les droits sur les vidéos de diffusion** (partiellement éclairé en v0.3 : capture d'écran pour le développement, droits ou caméra fixe à terme, section 5.5) : les conditions d'utilisation de LNB TV (ou de la plateforme qui diffuse l'Élite 2) autorisent-elles l'enregistrement et l'analyse, a fortiori dans un produit commercial ? C’est **le point dur n° 1** pour la phase commerciale (R-08, Q-10b).
2. **Le contenu exact des conditions d'utilisation de LNB TV**, non lisibles depuis l'environnement de rédaction (5.5).
3. **Le cadre contractuel** : compatibilité avec le contrat de travail de Clément (clause d'exclusivité, propriété des créations), structure juridique de commercialisation (Q-04).
4. **Le moment et la manière de présenter le produit au club**, et l'existence d'outils déjà utilisés par le staff (benchmark, R-13).
5. **Le budget** pour les coûts récurrents désormais nécessaires dès la phase 1 : signature des installateurs macOS et Windows, éventuelle licence de modèle, stockage (Q-08).
6. La **philosophie de jeu du coach** (vocabulaire des systèmes, règles tactiques), à recueillir une fois le club approché.

### 2.5 Ce que les réponses du 12 décembre 2026 ont changé (versions 0.2 et 0.3)

| Réponse de Clément | Avant (v0.1) | Après (v0.2) | Coût ou conséquence à assumer |
|---|---|---|---|
| Staff non informé ; produit personnel à proposer au club | Hypothèse d'un utilisateur au club dès la phase 1 | Clément est l'utilisateur de référence jusqu'à la présentation au club ; ajout d'un **jalon de présentation** (J1b) | Pas de retour du staff avant la présentation : risque de construire à côté du besoin (R-02) ; le benchmark du marché devient prioritaire |
| Produit propriétaire, destiné à la vente | Démonstrateur, licences « à trancher » | **Décision D-14** (pas d'AGPL / GPL), **D-15** (pas de captation de flux protégés), configuration **multi-clubs**, propriété intellectuelle, RGPD d'éditeur (8.6) | Pas de YOLO d'Ultralytics sans licence payante ; obligations d'éditeur (support, mises à jour, conformité) |
| Pas de caméra fixe ; priorité à un match diffusé | Caméra fixe prioritaire, diffusion en phase 5 | **Diffusion en priorité** : découpage en plans, calibration par image, OCR du bandeau, gestion des ralentis dès la phase 1 ; caméra fixe en phase 4 | Techniquement **plus difficile** : joueurs hors champ, caméra mobile, ralentis ; plus de validation humaine par possession ; **droits de diffusion** à sécuriser (R-08) ; en contrepartie, le scouting adverse arrive plus tôt et le chronomètre devient lisible |
| Poste de Clément pour le développement, duplicable sur plusieurs postes | Mono-poste, signature en phase 5 | **Installateurs signés, mise à jour automatique et configuration de déploiement dès la phase 1** (ENF-16, ENF-17) | Coûts récurrents de signature (compte développeur Apple, signature Windows) engagés dès la phase 1 |
| Premier cas d'usage : une possession finie par un tir | MVP proposé : carte de tirs d'un match en caméra fixe | **Tranche verticale** sur une possession, de la vidéo au rejeu 2D (phase 1) | La phase 1 touche toutes les couches (ballon, tir, passes) en mode assisté, au lieu de la seule détection des joueurs |
| Utiliser un maximum de skills Claude | — | **Section 15** : méthode de développement, skill par activité et par lot | — |
| Capture d'écran de LNB TV pour le développement, puis droits de récupération ou caméra fixe | Question ouverte Q-10 | Section 5.5 : deux régimes distincts (développement, commercial) ; D-15 réaffirmé : le produit importe des fichiers, l'utilisateur répond de leur origine | Les conditions d'utilisation de LNB TV n'ont pas pu être lues depuis cet environnement ; le régime de la copie privée ne couvre ni le contournement d'une protection, ni l'usage commercial, ni le partage avec un club (5.5) |
| Les adversaires sont analysés autant que l'OLB | Scouting secondaire (« dossier adversaire ») | D-19 : modèle **multi-équipes symétrique**, M11 refondu en « analyse des adversaires », livré dès la phase 2 | Plus de données de référence (effectifs adverses) à maintenir ; volume de vidéos plus élevé |
| Se baser sur Sqvad | — | Section 5.6 et annexe D : reprise du socle fonctionnel de Sqvad (codage, statistiques, lien clip, exports), écart assumé sur la gestion de club, le mobile et le direct | La partie « codage + statistiques » seule ne différencie pas le produit, Sqvad la propose déjà à bas prix |

---

## 3. Vision, objectifs et indicateurs de succès

### 3.1 Énoncé de vision

> Pour le staff sportif d'un club de basket professionnel — à commencer par l'Orléans Loiret Basket, client pilote —, qui doit analyser ses matchs, ses entraînements et ses adversaires avec des moyens humains limités, OLB Analytics est un **outil d'analyse vidéo et statistique local et unique** qui **transforme la vidéo en données de jeu fiables et reliées à l'image**. Contrairement aux statistiques publiques (agrégées, sans lien vidéo) et aux outils de codage manuel (chronophages), elle **automatise l'essentiel de la reconnaissance**, laisse l'humain **valider en quelques secondes**, et restitue l'information dans le **vocabulaire et selon les règles du coach**.

### 3.2 Objectifs

| Réf. | Objectif | Nature |
|---|---|---|
| OBJ-1 | Réduire le **temps de préparation** d'une analyse post-match et d'un rapport adverse | Efficacité du staff |
| OBJ-2 | Produire des **indicateurs inaccessibles aujourd'hui** (positions de tir précises, espacement, distances parcourues, réseaux de passes, efficacité par type de possession) | Richesse de l'analyse |
| OBJ-3 | Relier **chaque indicateur à ses images vidéo** pour faciliter le débriefing avec les joueurs | Pédagogie |
| OBJ-4 | Constituer un **historique propre au club** (matchs et entraînements), exploitable dans la durée | Capital de données |
| OBJ-5 | Garantir la **confidentialité** des vidéos et des analyses (exécution locale) | Confiance |
| OBJ-6 | Rester **maintenable par une seule personne** (Clément) sur deux systèmes d'exploitation | Soutenabilité |

### 3.3 Indicateurs de succès

Les cibles ci-dessous sont **des propositions**, à affiner avec le staff et à remplacer par des mesures.

| Indicateur | Mesure | Cible proposée (version 1) |
|---|---|---|
| Temps de validation d'une possession finie par un tir (diffusion, premier cas d'usage) | Chronomètre sur 20 possessions | ≤ 2 min en moyenne |
| Temps de validation d'un match (tirs et possessions) | Chronomètre sur 3 matchs | ≤ 60 min en diffusion, ≤ 45 min en caméra fixe |
| Placement des joueurs visibles (diffusion et caméra fixe) | Proportion de joueurs placés à moins de 1 m de leur position réelle, sur un échantillon étiqueté | ≥ 90 % |
| Continuité du suivi | IDF1 (section 12.3) sur un échantillon étiqueté | ≥ 0,75 avant correction, 1,0 après validation |
| Rappel des tirs | Tirs détectés / tirs réels | ≥ 90 % avant validation |
| Exactitude des données validées | Comparaison avec la feuille de match officielle (points, tirs tentés et réussis) | Écart nul sur les totaux |
| Usage | Nombre de sessions hebdomadaires du staff | Usage au moins hebdomadaire pendant la saison |
| Satisfaction | Avis du coach sur l'utilité des rapports | Jugé utile pour la préparation d'au moins un match sur deux |

---

## 4. Utilisateurs, rôles et cas d'usage

### 4.1 Profils d'utilisateurs

| Profil | Besoins principaux | Fréquence d'usage | Compétences numériques supposées |
|---|---|---|---|
| **Entraîneur principal** | Vue synthétique, rapports adverses, clips choisis, constats tactiques | Hebdomadaire, sessions courtes | Moyennes ; exige une interface directe |
| **Entraîneurs adjoints** | Préparation des adversaires, découpage de clips, analyse des systèmes | Plusieurs fois par semaine | Moyennes à bonnes |
| **Analyste vidéo** (si le poste existe, sinon un adjoint) | Import, traitement, validation, codage, production de rapports | Quotidienne | Bonnes ; utilisateur intensif (raccourcis clavier) |
| **Préparateur physique** | Distances, vitesses, charge par séance et par joueur | Hebdomadaire | Moyennes |
| **Joueurs** (lecture seule) | Leurs clips, leurs statistiques, leurs cartes de tirs | Ponctuelle | Variables ; consultation sur exports ou playlists |
| **Administrateur** (Clément au départ) | Installation, modèles, sauvegardes, comptes, diagnostic | Ponctuelle | Expert |

### 4.2 Rôles et droits (cible)

| Fonction | Administrateur | Staff complet | Staff consultation | Joueur |
|---|---|---|---|---|
| Importer et traiter des vidéos | Oui | Oui | Non | Non |
| Calibrer, valider, coder des événements | Oui | Oui | Non | Non |
| Consulter tableaux de bord, rejeux, clips | Oui | Oui | Oui | Ses données uniquement (via export ou partage) |
| Créer des playlists, rapports, règles de coaching | Oui | Oui | Non | Non |
| Exporter des données et des vidéos | Oui | Oui (journalisé) | Non | Non |
| Gérer les comptes, les modèles, les sauvegardes, la conservation | Oui | Non | Non | Non |
| Supprimer définitivement des données | Oui | Non | Non | Non |

En version 1 mono-poste (H-02), la gestion des rôles se limite à des **profils locaux** protégeant l'accès à l'application et aux actions sensibles (section 6.15). Les joueurs n'accèdent pas à l'application ; ils reçoivent des **exports** (playlists vidéo, PDF).

### 4.3 Le cycle de travail hebdomadaire du staff (hypothèse à valider avec le club)

La conception suit le rythme d'une semaine type avec un match le samedi.

| Moment | Activité du staff | Fonctions de l'application |
|---|---|---|
| **J+1 (dimanche, lundi)** — post-match | Importer la vidéo du match, lancer le traitement, valider tirs et possessions, débriefer | M01, M05, M06, M07, M08, M10, M13 (rapport post-match, playlists par joueur) |
| **J+2 à J+4** — entraînements | Filmer les séances, suivre la charge physique, analyser un exercice précis | M01, M05 (chasubles), M08 (stats d'exercice), M09 (rejeu) |
| **J+3 à J+5** — préparation de l'adversaire | Visionner les matchs de l'adversaire, coder ses systèmes, produire un rapport | M11, M07, M10, M13 (rapport adverse) |
| **J-1** — veille de match | Revoir les clips clés avec les joueurs | M10 (playlists), présentation plein écran |
| **Jour de match** | Hors périmètre en version 1 (pas d'usage au banc, H-07) | Éventuellement en phase 5 : consultation sur tablette, codage en direct |

### 4.4 Cas d'usage prioritaires

Les phases indiquées suivent la feuille de route v0.2 (section 11).

| Réf. | Cas d'usage | Acteur | Phase | Priorité |
|---|---|---|---|---|
| UC-01 | Importer une vidéo de match diffusé (ou d'entraînement) et la rattacher à un match ou une séance | Analyste | 1 | M |
| UC-02 | Calibrer le terrain : valider la calibration proposée image par image sur la diffusion, ou placer 4 points sur une caméra fixe | Analyste | 1 (diffusion), 4 (fixe) | M |
| UC-03 | Lancer l'analyse automatique et suivre sa progression | Analyste | 1 | M |
| UC-04 | Visualiser la vidéo avec le calque des joueurs et la vue tactique 2D synchronisée | Tous | 1 | M |
| UC-05 | Corriger une identité de joueur sur une piste entière en une action | Analyste | 1 | M |
| UC-20 | **Analyser une possession finie par un tir** : bornes de la possession, porteurs successifs, passes, tireur, position et résultat du tir, rejeu 2D, clip | Analyste, coach | **1** | **M** |
| UC-07 | Consulter le tableau de bord d'un match et cliquer sur un indicateur pour voir les clips correspondants | Coach, adjoints | 2 | M |
| UC-08 | Coder à la main les faits de jeu d'un match avec un panneau de boutons et des raccourcis | Analyste | 2 | M |
| UC-09 | Importer les statistiques publiques d'un match et les rapprocher des données vidéo | Analyste | 2 | S |
| UC-10 | Valider la liste des tirs détectés (position, résultat, tireur) en file d'attente | Analyste | 2 | M |
| UC-11 | Afficher la carte de tirs d'un joueur sur une saison avec filtres | Coach | 2 | M |
| UC-17 | Créer une playlist de clips pour un joueur et l'exporter en vidéo | Adjoints | 2 | M |
| UC-15 | Analyser un match diffusé d'un adversaire (y compris entre deux adversaires) et consulter son profil d'équipe et de joueurs | Adjoints | 2 | M |
| UC-18 | Sauvegarder et restaurer la bibliothèque | Administrateur | 2 | M |
| UC-12 | Rejouer n'importe quelle possession sur le terrain 2D avec passes et tir | Coach, joueurs | 3 | M |
| UC-13 | Définir une règle de coaching et consulter ses occurrences | Coach, adjoints | 3 | S |
| UC-14 | Produire un rapport post-match PDF avec clips liés | Adjoints | 3 | M |
| UC-16 | Produire un rapport adverse type | Adjoints | 3 | M |
| UC-06 | Consulter les distances parcourues et l'occupation du terrain par joueur pour une séance (caméra fixe) | Préparateur physique | 4 | S |
| UC-19 | Installer le produit sur un nouveau poste et le mettre à jour sans perte de données | Administrateur | **1** | M |
| UC-21 | Configurer le produit pour un nouveau club (équipe propre, couleurs, effectif, licence) | Éditeur (Clément) | 5 | M |

---

## 5. Périmètre et hors-périmètre

### 5.1 Dans le périmètre de la version 1 (fin de phase 5)

- Application desktop macOS (Apple Silicon ; Intel à confirmer, Q-11) et Windows 10/11 x64, **installable et mise à jour sur plusieurs postes**.
- Vidéos de **diffusion** (matchs de l'équipe et de ses adversaires) en priorité, puis vidéos de **caméra fixe** (matchs à domicile, entraînements).
- Compréhension de la vidéo de diffusion : découpage en plans, sélection des plans exploitables, détection des ralentis, calibration par image, lecture du bandeau de score.
- Reconnaissance : terrain, joueurs, arbitres, équipes, numéros (assistés), ballon, possessions, tirs, passes, pertes de balle, rebonds (assistés), schémas simples.
- Codage manuel des événements, validation assistée, clips, playlists, rejeu 2D, tableaux de bord, scouting, règles de coaching, rapports, exports.
- Import de données publiques (statistiques de match), sous réserve des conditions d'utilisation des sites.
- Profils locaux, journal des actions, sauvegarde, conservation des données, mises à jour, **configuration par club** et **licences d'utilisation** du produit.

### 5.2 Hors périmètre de la version 1

| Élément exclu | Raison | Évolution possible |
|---|---|---|
| **Capture ou enregistrement des flux de diffusion** (LNB TV ou autre) par l'application | Décision proposée D-15 : un produit vendu ne peut pas embarquer une fonction de contournement des conditions d'utilisation ou des protections (DRM) d'un diffuseur ; l'application **importe des fichiers** obtenus par l'utilisateur dans le respect de ses droits | Partenariat ou licence avec le détenteur des droits ; import depuis une plateforme d'échange vidéo entre clubs si elle existe (à vérifier) ; voir 5.5 |
| Analyse **en direct** pendant le match | Latence, matériel, ergonomie au banc | Codage manuel en direct sur tablette en mode serveur local (après la version 1) |
| Pilotage d'une **caméra** | Le matériel de captation est hors du logiciel | Pilotage d'une caméra IP (après la version 1) |
| Application **web ou mobile** grand public | Pas de besoin identifié ; contraire au principe local d'abord | Mode serveur local pour tablette (phase 5, option) |
| **Multi-utilisateurs en temps réel** sur une base partagée | Complexité de synchronisation | Synchronisation optionnelle (phase 5) |
| Offre **en ligne (SaaS)** hébergeant les vidéos des clubs | Contraire au local d'abord ; obligations d'hébergeur et RGPD lourdes | À reconsidérer selon le marché |
| Données **médicales** ou de blessures | Données de santé (régime renforcé du RGPD) ; non demandé | Uniquement avec un cadre juridique dédié |
| Capteurs portés (GPS, cardiofréquencemètres) | Non demandé | Import de fichiers capteurs (après la version 1) |
| Pose 3D, biomécanique fine du tir | Coût élevé, intérêt à confirmer | Après la version 1 |

### 5.3 Premier cas d'usage et MVP

Cas d'usage retenu par Clément (D-17) : **la reconnaissance et l'analyse d'une possession de jeu finie par un tir**.

**Définition opérationnelle proposée** (à valider) : pour une possession choisie dans un match diffusé, l'application produit une **fiche de possession** comprenant :

| Élément | Contenu | Niveau d'automatisation visé en phase 1 |
|---|---|---|
| Bornes | Image de début (gain du ballon) et de fin (tir) ; période et temps de jeu (bandeau de score) | Proposé automatiquement, ajustable |
| Équipe en attaque | Équipe en possession | Automatique |
| Joueurs | Positions sur le terrain 2D des joueurs visibles à chaque image du plan large ; équipe ; identité | Positions et équipes automatiques ; identités attribuées une fois par piste par l'humain, aidées par le numéro lu |
| Ballon et porteurs | Porteur successif du ballon | Proposé, validé par l'humain |
| Passes | Passeur, receveur, instant, distance | Déduites des changements de porteur, validées |
| Tir | Tireur, position (x, y), distance, valeur (2 ou 3 points), résultat, type si possible | Position et tireur proposés ; **résultat confirmé par l'humain** (ou lu sur le bandeau de score) |
| Contexte | Défenseur le plus proche au moment du tir, durée de la possession, nombre de passes | Calculé |
| Restitution | Clip de la possession, rejeu 2D animé, fiche exportable | Automatique |

**Critère de succès du MVP** (proposé) : sur un échantillon de **20 possessions finies par un tir** issues d'au moins 2 matchs diffusés, la fiche est complète et exacte après une validation de **moins de 2 minutes par possession** en moyenne (cible à affiner après les premières mesures).

**Limite à connaître** : sur une vidéo de diffusion, **tous les joueurs ne sont pas visibles en permanence** (cadrage serré, joueurs hors champ, coupures, ralentis). Le rejeu 2D d'une possession est donc **partiel** : les joueurs hors champ sont signalés comme tels, et leur position peut être interpolée sur de courtes absences seulement. La caméra fixe (phase 4) lèvera cette limite pour les matchs à domicile.

### 5.4 Exigences liées à la commercialisation

| Réf. | Exigence | Prio. | Phase |
|---|---|---|---|
| EF-COM-01 | Aucune donnée propre à l'OLB codée en dur : l'**équipe propre**, ses couleurs, son logo et sa charte de rapport sont des paramètres | M | 1 |
| EF-COM-02 | **Marque** du produit distincte de celle du club (nom, icône, site), sous réserve des droits sur la marque « OLB » | S | 1 (nom de travail), 5 |
| EF-COM-03 | **Licence d'utilisation** du produit (contrat de licence utilisateur final) acceptée à l'installation ; elle stipule que **l'utilisateur est seul responsable de l'origine des vidéos importées et de la détention des droits** nécessaires à leur analyse, et que le produit ne fournit aucun moyen de capture | M | 1 (version pilote), 5 |
| EF-COM-04 | **Activation** par clé de licence liée au club et au nombre de postes, fonctionnant hors ligne après activation | C | 5 (conditionnelle, D-21) |
| EF-COM-05 | **Mentions de licences tierces** (composants open source et modèles) générées automatiquement et accessibles dans l'application | M | 1 |
| EF-COM-06 | Canaux de mise à jour (stable, pilote) pour livrer des versions de test au club pilote sans affecter les autres clients | S | 2 |
| EF-COM-07 | Collecte de diagnostics **uniquement à l'initiative de l'utilisateur** (export d'un paquet de diagnostic), aucune télémétrie par défaut | M | 1 |
| EF-COM-08 | Documentation utilisateur et guide d'installation livrés avec le produit | M | 2 |

### 5.5 Sources vidéo : phase de développement et phase commerciale

Clément a précisé le 12 décembre 2026 : pour le développement et les tests, il envisage d'**enregistrer par capture d'écran** des matchs diffusés sur LNB TV ; à terme, il faudra **des droits de récupération des matchs diffusés**, ou une **caméra fixe du club**. Ce document distingue donc deux régimes.

| | Phase de développement et de test | Phase commerciale (club pilote, puis clients) |
|---|---|---|
| Source | Captures d'écran de matchs diffusés sur LNB TV, réalisées par Clément | Fichiers fournis par le club : vidéos obtenues avec des droits de récupération (diffuseur, ligue, échanges entre clubs) ou filmées par sa propre caméra fixe |
| Qui capture | Clément, en dehors du produit, avec un outil tiers | Le club, en dehors du produit |
| Usage | Constitution des jeux de référence, entraînement et évaluation des modèles, démonstrations **internes** | Analyse par le staff du club, dans le cadre de ses droits |
| Ce que fait le produit | Importer un fichier, comme pour tout utilisateur | Idem |
| Responsabilité de l'origine | Clément | Le club (licence d'utilisation, EF-COM-03) |
| Point d'attention | Voir ci-dessous | Démonstrations commerciales uniquement sur des vidéos dont les droits sont acquis (ENF-52) |

**Ce que les conditions d'utilisation impliquent, dit franchement** (analyse de travail, pas un avis juridique) :

- Les conditions d'utilisation de LNB TV **n'ont pas pu être lues** depuis l'environnement de rédaction : la recherche n'a pas renvoyé leur texte. Elles doivent être lues directement sur la plateforme, en particulier les clauses sur l'enregistrement, la reproduction, l'usage privé et l'usage commercial. Les conditions d'abonnement des plateformes comparables (par exemple celles de Ligue 1+) réservent en général le contenu à un **usage privé, personnel et non commercial** et interdisent la reproduction, l'enregistrement et la rediffusion ; il est probable, **sans que ce soit vérifié**, que LNB TV contienne des clauses de même nature.
- En droit français, l'**exception de copie privée** autorise sous conditions une copie à usage strictement personnel, à partir d'une source licite. Elle **ne couvre pas** : le contournement d'une mesure technique de protection (DRM), un usage collectif ou commercial, la remise des fichiers à un tiers (le club), ni leur utilisation dans des démonstrations commerciales.
- Utiliser des images pour **entraîner des modèles** d'un produit vendu est une zone grise : les statistiques et positions extraites ne sont pas protégées comme les images elles-mêmes, mais les jeux de référence contiennent des images. Ces jeux restent donc **sur le poste de Clément**, ne sont **jamais distribués** avec le produit, et les modèles distribués ne contiennent aucune image.
- Conséquence pratique : la capture d'écran pour le développement est **ton arbitrage**, à faire en connaissance de cause après lecture des conditions de LNB TV. Le produit lui-même n'en dépend pas, puisqu'il n'embarque aucune fonction de capture (D-15). Pour la phase commerciale, la voie robuste est l'obtention de **droits de récupération** (ligue, diffuseur ou échanges vidéo entre clubs, à vérifier) ou la **caméra fixe** du club.

**Exigences** :

| Réf. | Exigence | Prio. | Phase |
|---|---|---|---|
| EF-SRC-01 | Le produit importe des fichiers vidéo locaux ; il ne contient **aucune fonction** de capture d'écran, d'enregistrement de flux ou de contournement de protection | M | 1 |
| EF-SRC-02 | À l'import, l'utilisateur indique l'**origine** de la vidéo (diffusion, caméra du club, échange entre clubs, autre) ; l'information est conservée et affichée | M | 1 |
| EF-SRC-03 | Les captures d'écran étant souvent de qualité variable (cadence irrégulière, doublons d'images, bandeau d'interface du lecteur web, compression), l'import **normalise** la vidéo : cadence constante, suppression des doublons, recadrage de la zone de jeu | M | 1 |
| EF-SRC-04 | Les jeux de référence et données d'entraînement sont stockés dans un espace de développement **séparé** de la bibliothèque produit, et exclus de tout paquet distribué | M | 1 |

### 5.6 Positionnement face à Sqvad (référence fonctionnelle)

Sqvad (sqvad.fr) est un logiciel commercial français de **statistiques et d'analyse vidéo du basket**, étudié sur son site public le 12 décembre 2026 (pages accueil, tarifs, produit vidéo, confidentialité). La comparaison détaillée figure en **annexe D**. Synthèse :

- **Ce que Sqvad fait déjà, et bien** : saisie manuelle des statistiques (console en direct et « mode film » sur la vidéo, où un tag crée à la fois la statistique et la séquence), calage de l'horloge par ancres par période, bibliothèque de séquences filtrable, lien de chaque statistique vers ses clips, indicateurs avancés (Four Factors, OER/DER/NET, possessions, compositions et On/Off, connexions passeur-marqueur, évaluation FIBA, carte de tirs), scouting adverse, éditeur de systèmes de jeu, exports CSV, PDF, MP4 et JSON, multi-plateformes (iOS, Android, macOS, navigateur, Windows annoncé), gestion de club (convocations, entraînements, charge, bien-être, infirmerie), pour **89 à 399 € par an**.
- **Ce que Sqvad ne fait pas, d'après son site** : aucune **reconnaissance automatique** (ni suivi des joueurs, ni détection du ballon ou des tirs), aucune **position des joueurs** sur le terrain hors position de tir saisie, pas de **rejeu 2D**, pas de mesures spatiales (espacement, distances), pas de mention de **caméra fixe** ni du niveau LNB.
- **Conséquence pour le produit de Clément** : la partie « codage manuel + statistiques + clips », à elle seule, **ne différencie pas** le produit ; elle doit être au niveau de Sqvad (c'est la base attendue par un staff) mais la **différenciation** repose sur : (1) la reconnaissance automatique qui réduit le temps de saisie, (2) les données spatiales (positions de tous les joueurs, rejeu 2D, espacement, contexte défensif des tirs), (3) l'analyse automatisée des adversaires à partir de leurs vidéos, (4) le fonctionnement local sans cloud, (5) un positionnement **professionnel** (LNB, centres de formation) plutôt qu'amateur.
- **Risque assumé** : la différenciation repose sur la brique la plus risquée techniquement (la vision sur diffusion). Si elle échoue, le produit se retrouve face à Sqvad sans avantage décisif. D'où l'importance du jalon J1 (mesure) avant tout investissement lourd dans le reste.

---

## 6. Spécification fonctionnelle par module

### 6.0 Carte des modules

| Module | Nom | Phase de première livraison (v0.2) | Dépendances |
|---|---|---|---|
| M01 | Bibliothèque et ingestion vidéo | 1 | — |
| M02 | Référentiels (saisons, compétitions, équipes, effectifs, séances) | 1 (minimal), 2 (complet) | — |
| M03 | Lecteur vidéo analytique et calques | 0 (socle), 1 | M01 |
| M04 | Calibration du terrain (par image sur la diffusion, unique sur caméra fixe) et compréhension de la vidéo | 1 (diffusion), 4 (caméra fixe) | M01, M03 |
| M05 | Reconnaissance automatique (moteur de vision) | 1 (tranche verticale) à 4 | M01, M04 |
| M06 | Validation assistée | 1 (possession), 2 (match) | M03, M05 |
| M07 | Codage manuel des événements | 2 | M02, M03 |
| M08 | Statistiques et tableaux de bord | 2 | M02, M06 ou M07 |
| M09 | Vue tactique 2D et rejeu des possessions | 1 (une possession), 3 (complet) | M04, M05 |
| M10 | Clips, playlists et présentation | 1 (clip de possession), 2 | M03 |
| M11 | Analyse des adversaires (scouting), multi-équipes | 1 (effectifs), 2 (profils, face-à-face), 3 (rapports) | M05, M07, M10 |
| M12 | Règles de coaching | 3 | M05, M08 |
| M13 | Rapports et exports | 1 (fiche de possession), 3 (rapports) | M08, M10 |
| M14 | Import de données publiques | 2 | M02 |
| M15 | Administration, sécurité, déploiement et paramètres | 1 (installation, mise à jour, diagnostic), 5 (complet) | — |
| M16 | Gestion des modèles et amélioration continue | 2 | M05, M06 |

### 6.1 M01 — Bibliothèque et ingestion vidéo

**Objectif** : centraliser les vidéos de matchs, d'entraînements et d'adversaires, les rattacher à leur contexte (match, séance) et préparer une copie de travail lisible et analysable sur les deux systèmes.

**Parcours principal (UC-01)**

1. L'utilisateur clique sur « Importer » ou glisse un ou plusieurs fichiers dans la bibliothèque.
2. Le moteur lit les métadonnées (durée, résolution, cadence, codec, rotation, horodatage de création).
3. L'utilisateur choisit le type de contenu (match, entraînement, vidéo adverse, autre), le rattache à un match ou une séance existants ou en crée un, et indique le type de source (caméra fixe, diffusion, téléphone).
4. Le moteur vérifie la compatibilité : si le codec n'est pas lisible nativement sur les deux systèmes (H.265 sous Windows, par exemple), il crée une **copie de travail H.264** en arrière-plan.
5. La vidéo apparaît dans la bibliothèque avec une vignette, son statut (en cours de préparation, prête, analysée, validée) et sa durée.

**Exigences**

| Réf. | Exigence | Prio. | Phase |
|---|---|---|---|
| EF-M01-01 | Importer des fichiers MP4, MOV, MKV ; formats H.264 et H.265 en entrée | M | 1 |
| EF-M01-02 | Lire les métadonnées techniques et les afficher | M | 1 |
| EF-M01-03 | Créer automatiquement une copie de travail H.264 (cadence d'origine conservée, images clés rapprochées pour un déplacement rapide) lorsque le fichier n'est pas compatible ; conserver l'original | M | 1 |
| EF-M01-04 | Calculer une empreinte (hachage) du fichier pour détecter les doublons et garantir l'intégrité | M | 1 |
| EF-M01-05 | Proposer deux modes de stockage : **copie dans la bibliothèque** (par défaut) ou **référence vers le fichier d'origine** (disque externe, NAS), avec détection des fichiers manquants | S | 2 |
| EF-M01-06 | Rattacher plusieurs fichiers à un même match (mi-temps séparées, plusieurs caméras) avec un décalage temporel entre eux | S | 2 (fichiers successifs), après v1 (multi-caméras) |
| EF-M01-07 | Rechercher et filtrer la bibliothèque (saison, type, adversaire, date, statut, étiquettes) | M | 2 |
| EF-M01-08 | Afficher la place disque utilisée par vidéo et au total, et proposer la purge des copies de travail ou des fichiers intermédiaires | S | 2 |
| EF-M01-09 | Découper une vidéo longue (entraînement de 2 h) en segments utiles (exercices) par marquage début / fin | S | 2 |
| EF-M01-10 | Importer en lot (une saison de vidéos) avec une file de préparation | C | 5 |

**Règles de gestion**

- **RG-01** : un fichier d'origine n'est jamais modifié par l'application.
- **RG-02** : une vidéo est identifiée par son empreinte ; importer deux fois le même fichier propose de réutiliser l'existant.
- **RG-03** : la référence temporelle canonique d'une vidéo est le **numéro d'image de la copie de travail** ; si la copie de travail change de cadence (cas à éviter), une table de correspondance est conservée.

### 6.2 M02 — Référentiels

**Objectif** : disposer des données de contexte qui donnent du sens à la vidéo : saisons, compétitions, équipes, joueurs, effectifs par saison, matchs, séances d'entraînement, exercices.

**Exigences**

| Réf. | Exigence | Prio. | Phase |
|---|---|---|---|
| EF-M02-01 | Gérer les **équipes** (nom, abréviation, couleurs de maillot domicile et extérieur, logo) | M | 1 |
| EF-M02-02 | Gérer les **joueurs** (nom, prénom, poste, taille, latéralité, photo facultative) et leur **appartenance** à une équipe sur une période, avec le **numéro de maillot** de la saison | M | 1 |
| EF-M02-03 | Gérer les **saisons** et **compétitions** (championnat Élite 2, coupe, matchs amicaux) | M | 2 |
| EF-M02-04 | Gérer les **matchs** (date, lieu, domicile / extérieur, adversaire, score final, scores par période, arbitres facultatifs) | M | 2 |
| EF-M02-05 | Gérer la **feuille de match** : joueurs présents, cinq de départ, numéros portés ce jour-là | M | 2 |
| EF-M02-06 | Gérer les **séances d'entraînement** (date, thème, joueurs présents) et les **exercices** (nom, type, durée, composition des groupes avec couleur de chasuble) | M | 1 (minimal), 2 |
| EF-M02-07 | Importer l'effectif et le calendrier depuis un fichier CSV ou depuis l'import public (M14) | S | 2 |
| EF-M02-08 | Gérer un **référentiel de systèmes de jeu** du coach (nom, description, schéma), avec un **éditeur graphique** (playbook, fonction présente chez Sqvad), utilisé par le codage et les règles | S | 3 |

**Règle de gestion** : **RG-04** : un joueur peut changer de numéro et d'équipe ; l'identité d'un joueur est indépendante de son numéro, et les statistiques s'agrègent par joueur, pas par numéro.

### 6.3 M03 — Lecteur vidéo analytique et calques

**Objectif** : offrir un lecteur précis à l'image près, avec calques synchronisés (joueurs, trajectoires, zones, événements), frise chronologique et commandes adaptées à l'analyse. Le socle (synchronisation exacte) est validé par le spike (D-10).

**Exigences**

| Réf. | Exigence | Prio. | Phase |
|---|---|---|---|
| EF-M03-01 | Lecture, pause, vitesses de 0,1x à 4x, lecture arrière par pas | M | 0 (fait), 1 |
| EF-M03-02 | Pas à pas image par image (flèches), par 10 images (Maj + flèches), saut de ± 5 s | M | 0 (fait) |
| EF-M03-03 | Calque des joueurs synchronisé à l'image près : boîte ou ellipse au sol, numéro, couleur d'équipe, identifiant de piste ; affichage activable par type d'élément | M | 1 |
| EF-M03-04 | Traînées de déplacement sur une durée paramétrable | S | 1 |
| EF-M03-05 | Affichage des zones du terrain (raquette, zones de tir) projetées sur l'image grâce à la calibration | S | 1 |
| EF-M03-06 | **Frise chronologique** sous la vidéo : périodes, possessions (couleur par équipe), événements (icônes), marqueurs de l'utilisateur ; clic pour se positionner | M | 2 |
| EF-M03-07 | Vue **double synchronisée** : vidéo et terrain 2D côte à côte (M09) | M | 1 |
| EF-M03-08 | Dessin libre et annotations sur une image figée (flèches, cercles, texte), enregistrés avec le clip | S | 4 |
| EF-M03-09 | Zoom et déplacement dans l'image (loupe) | S | 2 |
| EF-M03-10 | Raccourcis clavier configurables pour toutes les commandes fréquentes | M | 2 |
| EF-M03-11 | Mode plein écran et mode présentation (deuxième écran, vidéoprojecteur) | S | 2 |
| EF-M03-12 | Lecture fluide d'une vidéo de 2 h 30 sans chargement préalable complet (diffusion par plages) | M | 0 (fait), 1 |
| EF-M03-13 | Affichage de l'horloge de jeu (période et temps restant) lorsque l'alignement est disponible (M02, M07) | S | 2 |

**Règles de gestion**

- **RG-05** : toutes les données affichées en calque sont indexées par numéro d'image ; la conversion temps vidéo ↔ image suit la formule validée par le spike (D-10).
- **RG-06** : le calque ne doit jamais afficher une donnée d'une image différente de l'image présentée ; en cas d'absence de données pour l'image, le calque est masqué plutôt que décalé.

### 6.4 M04 — Compréhension de la vidéo et calibration du terrain

**Objectif** : établir, pour chaque image utile, la correspondance entre les pixels et les coordonnées réelles du terrain (mètres, repère FIBA 28 × 15 m). Sur une **vidéo de diffusion** (priorité v0.2), cela suppose de découper d'abord la vidéo en plans, de ne garder que les plans exploitables, puis de calculer une calibration **par image**. Sur une **caméra fixe** (phase 4), une calibration unique suffit.

**Parcours principal sur vidéo de diffusion (UC-02)**

1. À l'import, le moteur **découpe la vidéo en plans** (détection des changements de plan) et **classe** chaque plan : plan large de jeu (exploitable), plan rapproché, ralenti, public ou banc, habillage graphique, publicité.
2. Pour chaque plan large, le moteur détecte les **points-clés du terrain** (intersections de lignes, raquette, cercles, ligne médiane) et calcule une **homographie par image**, lissée dans le temps.
3. L'utilisateur voit sur la frise les plans retenus et exclus, et peut corriger un classement.
4. Les lignes théoriques du terrain sont superposées à la vidéo ; si elles décrochent, l'utilisateur **corrige la calibration sur une image clé** (placement de 4 points ou plus), et le moteur la propage aux images voisines par suivi du mouvement de caméra.
5. Un indicateur de qualité (erreur de reprojection estimée) est affiché par plan ; les plans de mauvaise qualité sont exclus des mesures spatiales.

**Parcours sur caméra fixe (phase 4)** : placement de 4 points ou plus sur une image, superposition des lignes, ajustement, réutilisation de la calibration pour toutes les vidéos d'une même installation.

**Exigences**

| Réf. | Exigence | Prio. | Phase |
|---|---|---|---|
| EF-M04-01 | **Découpage en plans** (coupures franches et fondus) | M | 1 |
| EF-M04-02 | **Classement des plans** (large exploitable, rapproché, ralenti, public, graphique, publicité), avec correction manuelle | M | 1 |
| EF-M04-03 | **Détection des ralentis** et des répétitions d'action, pour ne pas compter deux fois un même événement | M | 1 |
| EF-M04-04 | Détection des **points-clés du terrain** par image et calcul d'une homographie par image, avec lissage temporel | M | 1 |
| EF-M04-05 | **Correction manuelle** de la calibration sur des images clés et propagation aux images voisines | M | 1 |
| EF-M04-06 | Indicateur de qualité de calibration par plan et exclusion automatique des plans douteux des mesures spatiales | M | 1 |
| EF-M04-07 | **Lecture du bandeau de score** (score, période, chronomètre, éventuellement possession et fautes d'équipe) par OCR, avec zone du bandeau paramétrable par diffuseur | M | 1 (chronomètre et score), 2 (complet) |
| EF-M04-08 | Modèle de terrain FIBA paramétrable (dimensions, ligne à 3 points à 6,75 m, raquette, zone de non-charge) ; marquages multisports pour les gymnases | M | 1 |
| EF-M04-09 | Calibration **manuelle par 4 points** pour une caméra fixe, avec profils de caméra réutilisables par salle | M | 4 |
| EF-M04-10 | Correction de la **distorsion optique** (objectifs grand angle des caméras fixes) | S | 4 |
| EF-M04-11 | Gestion de **deux caméras** fixes couvrant chacune un demi-terrain | C | après v1 |
| EF-M04-12 | **Profils de diffuseur** : position du bandeau, habillage, style de réalisation, pour améliorer le classement des plans | S | 2 |

**Règles de gestion**

- **RG-07** : le repère du terrain a pour origine le centre du terrain, l'axe x dans la longueur (de −14 à +14 m), l'axe y dans la largeur (de −7,5 à +7,5 m) ; le sens d'attaque de chaque équipe par période est enregistré pour normaliser les analyses.
- **RG-12** : aucune mesure spatiale (position de tir, distance, espacement) n'est produite à partir d'une image dont la calibration est jugée douteuse ; la donnée est marquée « position indisponible » plutôt qu'estimée silencieusement.
- **RG-13** : les événements détectés pendant un **ralenti** sont rattachés à l'événement original (même action) et jamais comptés deux fois.

### 6.5 M05 — Reconnaissance automatique (moteur de vision)

**Objectif** : produire automatiquement, à partir d'une vidéo dont les plans exploitables sont calibrés, les données de jeu brutes : positions et identités des joueurs, équipes, ballon, possessions, événements. Le moteur est **modulaire** : chaque étape est un module remplaçable avec une interface stable (section 9.5).

**Étapes du pipeline**

| Étape | Entrée | Sortie | Approche envisagée (à valider) | Phase |
|---|---|---|---|---|
| 1. Compréhension de la vidéo | Vidéo | Plans classés, calibration par image, bandeau de score lu | Module M04 (détection des changements de plan, classification, points-clés du terrain, OCR du bandeau) | 1 |
| 2. Échantillonnage | Plans exploitables | Images à analyser | Toutes les images des plans larges pour le suivi (25 img/s), ou une cadence réduite pour un aperçu | 1 |
| 3. Détection des personnes | Image | Boîtes (joueurs, arbitres, autres) | Détecteur sous licence permissive (RF-DETR, D-FINE ou RT-DETR, section 9.8), fine-tuné sur des images de basket diffusé | 1 |
| 4. Filtrage | Boîtes + calibration | Personnes sur le terrain | Position au sol projetée dans le terrain (avec marge) ; exclusion du banc, du public, des personnels | 1 |
| 5. Suivi multi-objets | Boîtes successives | Pistes (identifiants stables **au sein d'un plan**) | ByteTrack ou BoT-SORT (bibliothèque `supervision`) avec compensation du mouvement de caméra ; ré-identification par apparence **entre plans** | 1 |
| 6. Affectation des équipes | Pistes + images | Équipe par piste (A, B, arbitre) | Plongements visuels (SigLIP ou équivalent) + regroupement, initialisé par les couleurs de maillot du match | 1 |
| 7. Projection au sol | Pistes + homographie par image | Positions en mètres | Point bas-centre de la boîte (ou des pieds via la pose) projeté ; lissage (filtre de Kalman) | 1 |
| 8. Identification des joueurs | Pistes + effectif du jour | Joueur par piste | Lecture assistée des numéros (OCR fine-tuné sur des crops ; les gros plans de diffusion aident), fusion avec l'effectif et **attribution humaine une fois par piste** | 1 (assisté), 2 (amélioré) |
| 9. Détection du ballon | Images | Position du ballon (image, puis terrain) | Détecteur fine-tuné + modèle de trajectoire (de type TrackNet) + filtre de Kalman | 1 (assisté), 2 |
| 10. Possession et porteur | Ballon + joueurs | Porteur, équipe en possession, bornes de possession | Proximité ballon / joueur avec hystérésis ; confirmation par le score et le chronomètre du bandeau | 1 |
| 11. Tirs | Ballon + porteur + panier + bandeau | Tir (position, tireur, instant, résultat proposé) | Trajectoire vers le panier ; résultat proposé par le ballon dans le cercle **et** par la variation du score lue sur le bandeau ; validation humaine | 1 |
| 12. Passes et pertes | Séquence de possession | Passes, pertes, interceptions | Changements de porteur au sein d'une même équipe (passe) ou entre équipes | 1 (une possession), 3 (match) |
| 13. Rebonds, fautes, autres | Séquence + contexte | Événements proposés | Rebond : premier contrôle après un tir manqué ; fautes et violations : **codage manuel** | 2 |
| 14. Schémas | Positions + événements | Schémas proposés (pick and roll, isolation, transition…) | Règles sur trajectoires, puis apprentissage sur les codages validés ; **limité par les joueurs hors champ** en diffusion | 3 |
| 15. Indicateurs physiques | Positions lissées | Distances, vitesses | **Caméra fixe uniquement** (sur la diffusion, les joueurs ne sont pas visibles en continu) | 4 |

**Exigences**

| Réf. | Exigence | Prio. | Phase |
|---|---|---|---|
| EF-M05-01 | Lancer l'analyse sur une vidéo, un segment ou **une possession**, en arrière-plan, avec progression, durée estimée et possibilité d'annuler ou de mettre en pause | M | 1 |
| EF-M05-02 | Choisir le **profil d'analyse** (aperçu rapide, complet) et les étapes à exécuter | S | 1 |
| EF-M05-03 | **Reprise** après interruption à partir du dernier lot traité | M | 1 |
| EF-M05-04 | Chaque résultat porte la **version du pipeline et des modèles** et un **score de confiance** | M | 1 |
| EF-M05-05 | Produire une **vidéo annotée** (calques incrustés) exportable | S | 1 |
| EF-M05-06 | Signaler les zones de faible confiance (occlusions, pertes de piste, joueurs hors champ) pour orienter la validation | M | 1 |
| EF-M05-07 | Relancer une étape avec une nouvelle version de modèle **sans perdre les corrections humaines** (section 7.4) | M | 2 |
| EF-M05-08 | Détecter le matériel au démarrage, choisir le fournisseur d'exécution ONNX adapté et **estimer la durée** de traitement | M | 1 |
| EF-M05-09 | Mettre plusieurs analyses en **file d'attente** (traitement de nuit) | S | 2 |
| EF-M05-10 | Distinguer dans toutes les données les joueurs **visibles**, **interpolés** (absence courte) et **hors champ** | M | 1 |

### 6.6 M06 — Validation assistée (humain dans la boucle)

**Objectif** : permettre de corriger rapidement les propositions de la machine, en concentrant l'attention humaine là où la confiance est faible, et en traçant chaque correction.

**Principes d'ergonomie**

- **File de validation** : les éléments à valider (pistes non identifiées, tirs, possessions, passes) sont présentés un par un, triés par confiance croissante ; chaque élément affiche son clip en boucle (par exemple 3 s avant, 2 s après) et la proposition de la machine.
- **Action en une touche** : valider (Entrée), rejeter (Suppr), corriger (touche dédiée à chaque valeur fréquente, par exemple les numéros des joueurs présents).
- **Correction propagée** : corriger l'identité d'une piste corrige toutes ses images ; fusionner deux pistes ou en couper une se fait en une action.
- **Mesure du temps** : l'application mesure le temps passé en validation par match (indicateur de succès, section 3.3).

**Exigences**

| Réf. | Exigence | Prio. | Phase |
|---|---|---|---|
| EF-M06-01 | Attribuer un joueur (de l'effectif du jour) à une piste ; propager à toute la piste | M | 1 |
| EF-M06-02 | Fusionner deux pistes, couper une piste à une image donnée, supprimer une fausse détection | M | 1 |
| EF-M06-03 | Corriger l'équipe d'une piste | M | 1 |
| EF-M06-04 | File de validation des **tirs** : tireur, position (glisser sur le terrain 2D), résultat (réussi / manqué / contré), valeur (2 ou 3 points), type de tir | M | 1 (une possession), 2 (match) |
| EF-M06-05 | File de validation des **possessions** : début, fin, équipe, issue | M | 1 (une possession), 2 (match) |
| EF-M06-06 | File de validation des **passes** et des **pertes de balle** | M | 1 (une possession), 3 (match) |
| EF-M06-07 | Ajouter un événement oublié par la machine depuis la file (bascule vers le codage manuel M07) | M | 3 |
| EF-M06-08 | Statut de validation par match et par type d'événement (non validé, partiellement validé, validé) ; les tableaux de bord indiquent le niveau de validation des données affichées | M | 3 |
| EF-M06-09 | **Contrôle de cohérence** avec la feuille de match officielle (points, tirs tentés et réussis par joueur), avec liste des écarts à résoudre | S | 3 |
| EF-M06-10 | Chaque correction est **journalisée** (auteur, date, valeur avant, valeur après) et peut être annulée | M | 1 |
| EF-M06-11 | Export des corrections comme **données d'entraînement** pour les modèles (M16) | S | 3 |

### 6.7 M07 — Codage manuel des événements (proposition)

**Objectif** : permettre de coder à la main, en regardant la vidéo, tous les faits de jeu, avec la même ontologie que la reconnaissance automatique (annexe A). C'est le **filet de sécurité** du projet et la base du scouting assisté.

**Parcours principal (UC-08)**

1. L'utilisateur ouvre un match et choisit un **panneau de codage** (par défaut « statistiques FIBA » ; d'autres panneaux : « systèmes offensifs », « défense », « exercice d'entraînement »).
2. En lecture, il clique sur un bouton (ou une touche) : « tir à 3 points manqué », puis sur le joueur, puis éventuellement sur la position du tir sur le terrain 2D.
3. L'événement est créé à l'image courante, avec une fenêtre de clip par défaut (par exemple −5 s / +2 s) ajustable.
4. Les statistiques du match se mettent à jour en direct.

**Exigences**

| Réf. | Exigence | Prio. | Phase |
|---|---|---|---|
| EF-M07-01 | Panneaux de codage configurables (boutons, raccourcis, attributs demandés, durée de clip par défaut) | M | 2 |
| EF-M07-02 | Panneau « statistiques FIBA » couvrant la feuille de statistiques (tirs, lancers francs, rebonds, passes décisives, interceptions, contres, pertes, fautes) | M | 2 |
| EF-M07-03 | Saisie de la position de tir par clic sur le terrain 2D | M | 2 |
| EF-M07-04 | Marquage des débuts et fins de période, des temps morts et des remplacements, pour reconstituer les **cinq en jeu** et le temps de jeu | M | 2 |
| EF-M07-05 | Codage de **séquences** (possession, système joué, issue) en plus des événements ponctuels | S | 2 |
| EF-M07-06 | Codage simultané par deux équipes (OLB et adversaire) avec bascule rapide | M | 2 |
| EF-M07-07 | Étiquettes libres et commentaires sur un événement | S | 2 |
| EF-M07-08 | Import d'un fichier de **feuille de match** ou d'actions jeu par jeu (CSV ou format structuré) pour pré-remplir les événements, sous réserve de disponibilité et de droits | C | 2 |

### 6.8 M08 — Statistiques et tableaux de bord

**Objectif** : restituer les indicateurs d'équipe, de joueur, de match, de séance et d'adversaire, avec des filtres croisés et un **lien systématique vers la vidéo**. Le contenu fonctionnel reprend les 5 pages du cadrage (section 8), adaptées à l'application.

**Pages**

| Page | Contenu principal | Phase |
|---|---|---|
| **Saison** | Bilan, points marqués et encaissés, différentiel, séries, tendances par match, indicateurs avancés (rythme, efficacité offensive et défensive), comparaison domicile / extérieur | 2 |
| **Match** | Score par période, feuille de statistiques par joueur, indicateurs avancés, évolution du score, cinq majeurs et leurs différentiels, carte de tirs des deux équipes, frise des possessions | 2 (stats), 3 (tirs, possessions) |
| **Joueur** | Statistiques par match et cumulées, tendances, carte de tirs et efficacité par zone, comparaison à la moyenne de l'équipe et à son poste, indicateurs physiques | 2, 3 |
| **Tactique** | Réseau de passes, efficacité par type de possession et par système, occupation du terrain, espacement moyen, transitions | 4 |
| **Séance d'entraînement** | Par exercice : charge physique par joueur, occupation, indicateurs propres à l'exercice (tirs réussis dans un exercice de tir, par exemple) | 1 (physique), 2 |
| **Adversaire** | Profil de l'adversaire (rythme, zones de tir, joueurs clés, systèmes fréquents), comparaison avec l'OLB | 5 |

**Exigences**

| Réf. | Exigence | Prio. | Phase |
|---|---|---|---|
| EF-M08-01 | **Filtres globaux** persistants (saison, compétition, période du match, domicile / extérieur, adversaire, joueur, cinq en jeu, score serré ou non) appliqués à toutes les vues | M | 2 |
| EF-M08-02 | **Filtres croisés** : sélectionner un élément dans un graphique filtre les autres | M | 2 |
| EF-M08-03 | **Lien vidéo** : tout indicateur fondé sur des événements ouvre la liste des clips correspondants (par exemple « 3 points manqués dans le coin gauche au 4e quart-temps ») | M | 2 |
| EF-M08-04 | Navigation de la vue d'ensemble vers le détail (saison → match → joueur → événement → clip) | M | 2 |
| EF-M08-05 | Sélection par zone sur le terrain (dessiner une zone pour filtrer les tirs ou les positions) | S | 3 |
| EF-M08-06 | Cartes de tirs : points individuels, agrégation par zones (zones standard et zones personnalisables), efficacité comparée à la moyenne | M | 3 |
| EF-M08-07 | Cartes de chaleur des positions (par joueur, par équipe, en attaque ou en défense) | M | 1 |
| EF-M08-08 | Indicateurs avancés calculés selon le catalogue de l'annexe B, avec définition consultable dans une infobulle | M | 2 |
| EF-M08-09 | Mention systématique de la **qualité des données** (source : publique, codage manuel, vision validée, vision non validée ; taille d'échantillon) | M | 2 |
| EF-M08-10 | Export de chaque tableau en CSV et de chaque vue en image ou PDF | M | 2 |
| EF-M08-11 | Temps de réponse : section 8.1 | M | 2 |
| EF-M08-12 | Tableaux de bord personnalisables (choisir et disposer les blocs, enregistrer des vues) | C | 5 |

**Règle de gestion** : **RG-08** : un indicateur ne mélange jamais silencieusement des données de qualités différentes ; si un filtre inclut des matchs non validés, l'indicateur l'affiche.

### 6.9 M09 — Vue tactique 2D et rejeu des possessions

**Objectif** : représenter le jeu sur un terrain vu de dessus, synchronisé avec la vidéo, et rejouer une possession de façon animée (fonction « Play » du cadrage, section 9).

**Exigences**

| Réf. | Exigence | Prio. | Phase |
|---|---|---|---|
| EF-M09-01 | Terrain 2D (28 × 15 m) avec joueurs (couleur d'équipe, numéro), arbitres facultatifs, ballon lorsqu'il est disponible | M | 1 |
| EF-M09-02 | **Synchronisation** avec la vidéo : la vue 2D suit la lecture ; cliquer dans la frise ou sur un événement positionne les deux | M | 1 |
| EF-M09-03 | **Rejeu autonome** d'une possession : lecture, pause, vitesses 0,25x à 2x, curseur, pas à pas, boucle ; joueurs hors champ signalés (diffusion) | M | 1 |
| EF-M09-04 | Superposition des passes (flèches), des tirs (réussi / manqué), des traînées, des écrans | M | 4 |
| EF-M09-05 | Indicateurs instantanés : espacement (enveloppe convexe des 5 attaquants), distance au défenseur le plus proche, alignements | S | 4 |
| EF-M09-06 | Sélection de possessions par filtres (équipe, issue, système, période, cinq en jeu) et enchaînement de rejeux | M | 4 |
| EF-M09-07 | Normalisation du sens d'attaque (toutes les attaques vers le même panier) | M | 1 |
| EF-M09-08 | Export du rejeu en vidéo (MP4) ou en image animée, pour les réunions avec les joueurs | S | 4 |
| EF-M09-09 | Mode « tableau tactique » : déplacer manuellement les joueurs pour illustrer une correction, à partir d'une image réelle | C | après v1 |
| EF-M09-10 | Rendu fluide (60 images/s) de 10 joueurs, 3 arbitres et du ballon, avec traînées, sur un portable récent | M | 4 |

### 6.10 M10 — Clips, playlists et présentation

**Exigences**

| Réf. | Exigence | Prio. | Phase |
|---|---|---|---|
| EF-M10-01 | Un **clip** est une référence (vidéo, image de début, image de fin), sans recopie de vidéo ; il peut être lié à un ou plusieurs événements | M | 2 |
| EF-M10-02 | Créer un clip à la volée (touches « début » / « fin ») ou depuis un événement ou un indicateur | M | 2 |
| EF-M10-03 | **Playlists** ordonnées, avec titre, commentaire par clip et annotations dessinées (M03) | M | 2 |
| EF-M10-04 | Playlists dynamiques à partir d'un filtre (« tous les pick and roll défendus par le n° 12 ») | S | 4 |
| EF-M10-05 | Lecture enchaînée en mode présentation | M | 2 |
| EF-M10-06 | **Export** d'une playlist en un fichier MP4 unique (avec titres et annotations incrustés, calques facultatifs) ou en fichiers séparés | M | 2 |
| EF-M10-07 | Export vers les joueurs avec **filigrane** facultatif (nom du destinataire) pour limiter les fuites | S | 5 |

### 6.11 M11 — Analyse des adversaires (scouting)

**Objectif** : analyser les adversaires **au même titre que l'équipe propre** (D-19), à partir de leurs vidéos de diffusion, avec le même pipeline (M04, M05), le même codage (M07) et les mêmes tableaux de bord (M08). Le scouting n'est plus une fonction de fin de projet : il est **central** et livré dès la phase 2.

**Principe de modèle de données** : aucune différence de structure entre l'équipe propre et une équipe adverse. Toute équipe a un effectif par saison, des matchs, des vidéos, des événements et des statistiques. Un même match diffusé entre deux adversaires de l'OLB (par exemple Vichy contre Pau) est analysable : il alimente les dossiers des deux équipes.

**Exigences**

| Réf. | Exigence | Prio. | Phase |
|---|---|---|---|
| EF-M11-01 | Gestion de **toutes les équipes** de la compétition (et d'autres compétitions), de leurs **effectifs** par saison, de leurs numéros et de leurs couleurs de maillot, importables (CSV, données publiques M14) | M | 1 (minimal), 2 |
| EF-M11-02 | **Bibliothèque vidéo par équipe** : une vidéo de match est rattachée aux deux équipes ; filtre « tous les matchs vidéo de l'équipe X » | M | 2 |
| EF-M11-03 | Analyse des matchs **entre deux adversaires** (sans l'OLB) avec le même pipeline et la même validation | M | 2 |
| EF-M11-04 | **Profil d'équipe** : rythme, répartition et efficacité des tirs par zone, Four Factors, joueurs clés, compositions les plus utilisées, systèmes fréquents et leur efficacité, tendances par période et en fin de match | M | 2 |
| EF-M11-05 | **Fiches individuelles** des joueurs adverses : zones de tir, main forte, tendances (catch and shoot ou après dribble), efficacité selon la défense | M | 2 |
| EF-M11-06 | **Face-à-face** : comparaison d'une équipe adverse avec l'équipe propre, indicateur par indicateur | M | 2 |
| EF-M11-07 | Codage assisté des **systèmes** adverses (M07) avec suggestion par similarité avec les systèmes déjà codés | S | 3 |
| EF-M11-08 | **Rapport de préparation** d'un adversaire (M13), avec playlists de clips par thème (systèmes, joueurs clés, défense) | M | 3 |
| EF-M11-09 | Préparation d'un match : sélection de l'adversaire de la prochaine journée, regroupement automatique de ses derniers matchs vidéo et de ses statistiques | S | 3 |

### 6.12 M12 — Règles de coaching

**Objectif** : formaliser, avec le staff, des **règles tactiques explicites et explicables** qui produisent des constats lisibles (principe repris de NitoMatch, cadrage 12.3).

**Exemples de règles** (à co-construire avec le coach) :

- « Espacement insuffisant » : surface de l'enveloppe convexe des 5 attaquants inférieure à un seuil pendant plus de 2 s d'une attaque placée.
- « Repli défensif tardif » : moins de 3 défenseurs revenus sous la ligne médiane 3 s après une perte de balle.
- « Tir contesté » : défenseur le plus proche à moins de 1,2 m au moment du tir.
- « Sur-utilisation d'un côté » : plus de 70 % des actions d'une période sur le même côté du terrain.

**Exigences**

| Réf. | Exigence | Prio. | Phase |
|---|---|---|---|
| EF-M12-01 | Bibliothèque de règles définies dans des fichiers lisibles (YAML) et éditables par un formulaire : condition, seuils, contexte d'application, message | M | 4 |
| EF-M12-02 | Évaluation des règles sur un match ou une séance, liste des occurrences avec clips | M | 4 |
| EF-M12-03 | Chaque constat **explique** la règle et les valeurs mesurées (pas de « boîte noire ») | M | 4 |
| EF-M12-04 | Ajustement des seuils et visualisation immédiate de l'effet sur le nombre d'occurrences | S | 4 |
| EF-M12-05 | Intégration des constats dans les rapports | S | 4 |

### 6.13 M13 — Rapports et exports

**Exigences**

| Réf. | Exigence | Prio. | Phase |
|---|---|---|---|
| EF-M13-01 | Rapport **post-match** (1 à 3 pages) : score, indicateurs clés, cartes de tirs, faits marquants, constats, liens vers les playlists | M | 4 |
| EF-M13-02 | Rapport **adverse** (2 à 5 pages) | M | 5 |
| EF-M13-03 | Rapport **individuel** de joueur (progression sur une période) | S | 4 |
| EF-M13-04 | Rapport **de séance** (charge physique, indicateurs d'exercice) | S | 2 |
| EF-M13-05 | Modèles de rapport à la charte de l'OLB, export PDF | M | 4 |
| EF-M13-06 | Exports de données : CSV, Parquet, JSON ; export complet d'un match (vidéo de travail + données) pour transfert entre postes | M | 2 |
| EF-M13-07 | Import d'un paquet de match exporté par un autre poste (H-02) | M | 2 |

### 6.14 M14 — Import de données publiques

**Exigences**

| Réf. | Exigence | Prio. | Phase |
|---|---|---|---|
| EF-M14-01 | Import du calendrier, des résultats et des statistiques par joueur de l'OLB et de ses adversaires depuis une ou plusieurs sources publiques (Proballers, Sofascore, site de la LNB…), **uniquement si les conditions d'utilisation le permettent** | S | 2 |
| EF-M14-02 | Import manuel par fichier CSV comme alternative systématique | M | 2 |
| EF-M14-03 | Rapprochement automatique des joueurs et des équipes avec les référentiels (avec résolution manuelle des ambiguïtés) | M | 2 |
| EF-M14-04 | Traçabilité de la source et de la date d'import de chaque donnée | M | 2 |
| EF-M14-05 | Connecteurs isolés et désactivables : la défaillance d'une source ne bloque jamais l'application | M | 2 |

### 6.15 M15 — Administration, sécurité et paramètres

**Exigences**

| Réf. | Exigence | Prio. | Phase |
|---|---|---|---|
| EF-M15-01 | **Profils locaux** avec mot de passe ou code ; rôles du tableau 4.2 | S | 2 (simple), 5 (complet) |
| EF-M15-02 | **Journal** des actions sensibles : import, export, suppression, modification des droits, corrections | M | 2 |
| EF-M15-03 | Choix de l'**emplacement de la bibliothèque** (disque interne, disque externe) | M | 1 |
| EF-M15-04 | **Sauvegarde** de la base et des données d'analyse (hors vidéos, ou avec vidéos), planifiable, et **restauration** | M | 2 |
| EF-M15-05 | **Politique de conservation** : durée par type de contenu (entraînement, match, adversaire), alertes et purge assistée | M | 5 |
| EF-M15-06 | Écran **diagnostic** : versions, matériel détecté, fournisseur d'exécution, espace disque, journaux techniques exportables | M | 1 |
| EF-M15-07 | Paramètres de traitement (cadence d'analyse, profils, nombre de tâches simultanées) | S | 1 |
| EF-M15-08 | Gestion des **mises à jour** (vérification, téléchargement, installation, notes de version) | M | 1 |
| EF-M15-09 | Droits des personnes (RGPD) : retrouver toutes les données d'un joueur, les exporter, les anonymiser ou les supprimer | M | 5 |

### 6.16 M16 — Gestion des modèles et amélioration continue

**Exigences**

| Réf. | Exigence | Prio. | Phase |
|---|---|---|---|
| EF-M16-01 | Catalogue des modèles installés (nom, version, licence, date, jeu d'entraînement, métriques mesurées) | M | 3 |
| EF-M16-02 | Téléchargement des modèles au premier lancement ou à la demande, avec vérification d'intégrité | S | 3 |
| EF-M16-03 | Export des données validées au format d'entraînement (images + annotations) pour un réentraînement **hors application** (environnement Python de développement) | M | 3 |
| EF-M16-04 | Évaluation d'un nouveau modèle sur le **jeu de référence** (section 12.2) avant activation, et comparaison avec le modèle en place | S | 3 |
| EF-M16-05 | Retour à la version précédente d'un modèle | S | 3 |

---

## 7. Modèle de données du jeu (modèle conceptuel)

### 7.1 Entités principales

```mermaid
erDiagram
    SAISON ||--o{ COMPETITION : comprend
    COMPETITION ||--o{ MATCH : comprend
    EQUIPE ||--o{ APPARTENANCE : emploie
    JOUEUR ||--o{ APPARTENANCE : "joue pour"
    MATCH ||--o{ PARTICIPATION : "feuille de match"
    JOUEUR ||--o{ PARTICIPATION : participe
    SEANCE ||--o{ EXERCICE : comprend
    MATCH ||--o{ VIDEO : "filmé dans"
    SEANCE ||--o{ VIDEO : "filmée dans"
    VIDEO ||--o{ CALIBRATION : "calibrée par"
    VIDEO ||--o{ ANALYSE : "analysée par"
    ANALYSE ||--o{ PISTE : produit
    PISTE }o--o| JOUEUR : "identifiée comme"
    MATCH ||--o{ PERIODE : comprend
    MATCH ||--o{ POSSESSION : comprend
    POSSESSION ||--o{ EVENEMENT : contient
    EVENEMENT }o--o| JOUEUR : "acteur principal"
    EVENEMENT ||--o{ CLIP : illustre
    PLAYLIST ||--o{ CLIP : ordonne
    EVENEMENT ||--o{ CORRECTION : "corrigé par"
```

### 7.2 Les trois niveaux de données

| Niveau | Contenu | Granularité | Volume par match (estimation) | Stockage |
|---|---|---|---|---|
| **Référentiel et transactions** | Équipes, joueurs, matchs, séances, vidéos, calibrations, analyses, clips, playlists, utilisateurs, corrections | Ligne par objet | Quelques milliers de lignes | SQLite |
| **Événements** | Possessions, tirs, passes, rebonds, fautes, schémas, constats | Ligne par événement | 200 à 1 000 événements, 150 à 200 possessions | SQLite (source de vérité, car éditable) **et** Parquet (copie analytique) |
| **Suivi** | Positions des pistes et du ballon par image analysée | Ligne par objet et par image | ~14 objets × 10 img/s × 9 000 s ≈ 1,3 million de lignes, soit ~20 à 40 Mo en Parquet compressé | Parquet (lecture par DuckDB) |

### 7.3 Le temps : trois horloges à réconcilier

| Horloge | Définition | Source | Usage |
|---|---|---|---|
| **Temps vidéo** | Numéro d'image de la copie de travail (RG-03) | Vidéo | Référence canonique de toutes les données issues de la vidéo |
| **Temps de jeu** | Période + temps restant au chronomètre officiel | Repères manuels (M07), OCR du tableau d'affichage (diffusion), feuille de match | Statistiques par période, temps de jeu des joueurs, alignement avec les données officielles |
| **Temps réel** | Date et heure | Métadonnées de fichier, saisie | Classement chronologique, rapprochement multi-caméras |

**RG-09** : la conversion temps vidéo → temps de jeu est une fonction par morceaux définie par des **repères** (début de période, arrêts de jeu si connus). Sans repère, les indicateurs dépendant du temps de jeu (minutes jouées, statistiques par période) sont marqués indisponibles plutôt qu'estimés silencieusement.

### 7.4 Provenance, versions et corrections

Le modèle doit permettre de **relancer la machine sans perdre le travail humain**. Il distingue :

- **Analyse** : exécution d'un pipeline (version du code, versions des modèles, paramètres) sur une vidéo ; produit des **résultats bruts** immuables (pistes, détections, événements proposés).
- **Couche de validation** : ensemble des **décisions humaines** (identités de pistes, fusions, événements confirmés, corrigés, ajoutés, rejetés), stockées séparément, chacune référant à l'élément concerné et portant auteur et date.
- **Vue consolidée** : résultat brut + validation = données utilisées par les statistiques.

**RG-10** : lors d'une nouvelle analyse, les décisions humaines sont **reportées** sur les nouveaux résultats par appariement temporel et spatial (un tir validé à l'image 41 230 est rapproché du tir proposé le plus proche dans une fenêtre de ± 1 s) ; les décisions qui ne trouvent pas de correspondant sont présentées à l'utilisateur.

**Attribut de provenance de chaque événement** : `source` ∈ {`vision`, `vision_validee`, `manuel`, `import`}, `confiance` (0 à 1), `analyse_id`, `auteur`, `date_validation`.

### 7.5 Ontologie des événements

L'ontologie détaillée figure en **annexe A**. Ses principes :

- Elle couvre au minimum la **feuille de statistiques FIBA** (pour être comparable aux statistiques officielles), puis les **séquences tactiques** (possessions, systèmes, schémas).
- Chaque type d'événement déclare ses **attributs obligatoires** et facultatifs (par exemple un tir : tireur, position, valeur, résultat ; facultatifs : type de tir, contestation, passeur).
- Elle est **versionnée** : ajouter un attribut ne casse pas les données existantes.

---

## 8. Exigences non fonctionnelles

### 8.1 Performance

| Réf. | Exigence | Cible | Justification ou statut |
|---|---|---|---|
| ENF-01 | Démarrage de l'application jusqu'à l'écran d'accueil utilisable | ≤ 5 s (≤ 10 s au premier lancement) | Mesuré au spike : moteur prêt en 0,5 à 5 s selon le système |
| ENF-02 | Ouverture d'une vidéo de 2 h 30 et première image affichée | ≤ 2 s | Diffusion par plages validée au spike |
| ENF-03 | Déplacement dans la vidéo (seek) | ≤ 300 ms avec la copie de travail (images clés rapprochées) | À mesurer en phase 1 |
| ENF-04 | Calque exact à l'image près | 100 % en déplacement et pas à pas ; ≥ 99,5 % en lecture 1x | Validé au spike (D-10) |
| ENF-05 | Temps de réponse d'un tableau de bord après changement de filtre | ≤ 500 ms pour une saison (≈ 40 matchs) ; ≤ 2 s pour plusieurs saisons | DuckDB sur Parquet local |
| ENF-06 | Rejeu 2D fluide | 60 img/s, 14 objets, traînées | PixiJS / WebGL |
| ENF-07 | Durée d'analyse d'un match complet (caméra fixe, profil complet) | Cible : ≤ 1 fois la durée de la vidéo sur un GPU NVIDIA de milieu de gamme ; analyse « de nuit » acceptable sur Mac | **Non mesuré** ; à établir en phase 1 (R-05) |
| ENF-08 | L'interface reste réactive pendant une analyse | Aucune action d'interface bloquée plus de 100 ms | Traitements dans des processus séparés |

### 8.2 Volumétrie et stockage

| Élément | Hypothèse de calcul | Volume estimé |
|---|---|---|
| Vidéo d'un match (1080p, H.264, 8 Mbit/s, 2 h) | 8 Mbit/s × 7 200 s | ≈ 7 Go |
| Vidéo d'un entraînement (2 h) | Identique | ≈ 7 Go |
| Saison de matchs à domicile (H-09 : ~17 matchs + marge) | 20 × 7 Go | ≈ 140 Go |
| Saison d'entraînements filmés (hypothèse : 3 séances filmées par semaine, 35 semaines) | 105 × 7 Go | ≈ 735 Go |
| Copies de travail (si nécessaires) | Jusqu'à + 100 % du volume source | Variable |
| Données de suivi et d'événements d'une saison | ~125 séances et matchs × 40 Mo | ≈ 5 Go |
| Modèles | Détection, suivi, équipes, ballon, OCR | 0,3 à 2 Go |

**Conséquence** : une saison complète avec entraînements dépasse **1 To**. Il faut prévoir un **disque externe ou un NAS** pour les vidéos (EF-M01-05), une politique de conservation (EF-M15-05) et éventuellement un réencodage d'archivage à débit réduit pour les entraînements anciens. Q-03 et Q-12 portent sur ce point.

| Réf. | Exigence |
|---|---|
| ENF-09 | Fonctionner avec une bibliothèque de 5 saisons (≈ 200 matchs, 500 séances) sans dégradation notable de la navigation |
| ENF-10 | Vidéos stockables sur un emplacement distinct de la base (disque externe, NAS) |
| ENF-11 | Avertir avant saturation du disque (seuil paramétrable) et refuser proprement une opération qui ne peut pas aboutir |

### 8.3 Fonctionnement hors ligne

| Réf. | Exigence |
|---|---|
| ENF-12 | Toutes les fonctions, sauf l'import de données publiques, la vérification des mises à jour et le téléchargement initial des modèles, fonctionnent **sans connexion Internet** (H-04) |
| ENF-13 | Aucune donnée (vidéo, statistique, télémétrie) n'est envoyée à l'extérieur sans action explicite de l'utilisateur ; aucune télémétrie par défaut |

### 8.4 Installation, compatibilité, déploiement et mises à jour

Le produit doit être **installable sur plusieurs postes** dès la phase 1 (D-02) : la signature et la mise à jour automatique ne sont plus repoussées en fin de projet.

| Réf. | Exigence | Phase |
|---|---|---|
| ENF-14 | Systèmes supportés : macOS 13 ou ultérieur (Apple Silicon ; Intel à confirmer, Q-11), Windows 10 22H2 et Windows 11 x64 | 1 |
| ENF-15 | Installation sans prérequis (ni Python, ni FFmpeg, ni pilote spécifique hors pilote GPU) ; WebView2 installé si absent sous Windows | 0 (validé) |
| ENF-16 | Installateurs **signés** : macOS avec un certificat Developer ID et **notarisation Apple** (programme développeur Apple, payant) ; Windows avec une **signature de code** (certificat OV ou EV, ou service de signature dans le cloud de Microsoft ; coût et éligibilité à vérifier) | **1** |
| ENF-17 | **Mise à jour automatique** intégrée (module de mise à jour Tauri, paquets signés, serveur de publication), sans perte de données, avec canaux stable et pilote (EF-COM-06) | **1** (mécanisme), 2 (canaux) |
| ENF-18 | **Migrations de schéma** automatiques de la base locale, avec sauvegarde préalable | 1 |
| ENF-19 | Taille de l'installateur hors modèles ≤ 300 Mo ; modèles téléchargeables séparément et vérifiés | 1 |
| ENF-20 | Configuration minimale : 16 Go de mémoire, 50 Go libres hors vidéos, sans GPU dédié (traitement lent mais fonctionnel) ; recommandée : GPU NVIDIA (8 Go) sous Windows ou Mac Apple Silicon (M1 Pro ou ultérieur) | 1 (à confirmer par mesure) |
| ENF-21 | Désinstallation propre, avec choix de conserver la bibliothèque | 1 |
| ENF-47 | **Déploiement multi-postes** : installation silencieuse (paramètres en ligne de commande, MSI sous Windows), configuration initiale importable (club, équipe, emplacement de la bibliothèque) pour dupliquer un poste en quelques minutes | 1 (installation silencieuse, validée au spike), 2 (configuration importable) |
| ENF-48 | Support des **antivirus** : signature, déclaration auprès des éditeurs si faux positif sur le moteur empaqueté | 1 |

### 8.5 Sécurité

| Réf. | Exigence |
|---|---|
| ENF-22 | Le moteur n'écoute que sur 127.0.0.1, avec un **jeton aléatoire par session** (validé au spike) ; en mode serveur local (phase 5), authentification par compte et chiffrement TLS obligatoires |
| ENF-23 | Les politiques de sécurité de la vue web (CSP, capacités Tauri) limitent l'accès aux fichiers et aux commandes au strict nécessaire |
| ENF-24 | Chiffrement du disque recommandé (FileVault, BitLocker) et vérifié par l'écran diagnostic ; chiffrement applicatif de la base à étudier si les postes sont partagés |
| ENF-25 | Mots de passe des profils stockés sous forme de hachage robuste (Argon2 ou équivalent) |
| ENF-26 | Exports journalisés (EF-M15-02) ; filigrane facultatif des vidéos exportées (EF-M10-07) |
| ENF-27 | Dépendances analysées automatiquement (vulnérabilités, licences) dans l'intégration continue |

### 8.6 Protection des données personnelles (RGPD)

Les images des joueurs et les analyses de performance sont des **données personnelles**. Le dispositif ci-dessous est un cadre de travail, à valider par le club (responsable de traitement probable) et, le cas échéant, par un juriste.

| Réf. | Exigence |
|---|---|
| ENF-28 | Identifier le **responsable de traitement** (le club, si l'outil lui est destiné) et le rôle de Clément (sous-traitant, bénévole, prestataire) |
| ENF-29 | Définir la **base légale** (intérêt légitime du club pour la préparation sportive, ou exécution du contrat de travail des joueurs professionnels ; consentement et autorisation parentale pour les mineurs) |
| ENF-30 | **Information des personnes filmées** (joueurs, staff, arbitres, public éventuellement visible) |
| ENF-31 | **Minimisation** : pas de données de santé ; pas de reconnaissance faciale ; identification par numéro et attribution humaine |
| ENF-32 | **Durées de conservation** par type de contenu, appliquées par l'application (EF-M15-05) |
| ENF-33 | **Exercice des droits** (accès, rectification, effacement, opposition) facilité par EF-M15-09 |
| ENF-34 | Hébergement **local** par défaut ; toute synchronisation externe en **Union européenne** et contractualisée |
| ENF-35 | Analyse d'impact (AIPD) à envisager si le traitement est systématique et concerne des mineurs |

**Spécificités liées à la commercialisation** (D-16) :

| Réf. | Exigence |
|---|---|
| ENF-49 | Clarifier les **rôles RGPD** : le club client est en principe **responsable de traitement** des vidéos et analyses de ses joueurs ; Clément, éditeur d'un logiciel installé localement **sans accès aux données**, n'est en principe pas sous-traitant. S'il accède aux données (support, synchronisation hébergée, entraînement des modèles sur les vidéos du club), un **contrat de sous-traitance** (article 28 du RGPD) devient nécessaire |
| ENF-50 | **Amélioration des modèles** à partir des vidéos d'un club : uniquement avec un **accord écrit** du club, sur des données minimisées (crops, annotations), jamais par collecte automatique |
| ENF-51 | **Droit à l'image des joueurs professionnels** : l'usage interne par le club relève de la préparation sportive ; tout usage **promotionnel** du produit (démonstrations publiques, site, salons) utilisant des images de joueurs ou de matchs nécessite des **autorisations spécifiques** (joueurs, club, détenteur des droits de diffusion). Les dispositions de la convention collective du basket professionnel et des contrats des joueurs sont à vérifier |
| ENF-52 | **Démonstrations commerciales** réalisées sur des vidéos dont les droits sont acquis (vidéos du club client avec son accord, vidéos libres de droits, ou vidéos tournées spécifiquement) |
| ENF-53 | Fourniture au client d'une **documentation de conformité** : description des traitements, mesures de sécurité, durées de conservation paramétrables, procédure d'exercice des droits, pour faciliter sa propre documentation RGPD |

### 8.7 Ergonomie et accessibilité

| Réf. | Exigence |
|---|---|
| ENF-36 | Interface conçue pour l'usage intensif au clavier (analyste) et pour la consultation à la souris (coach) |
| ENF-37 | Résolution minimale 1440 × 900 ; prise en charge des écrans haute densité et du double écran |
| ENF-38 | Thèmes clair et sombre ; couleurs d'équipe distinguables par les personnes ayant un trouble de la vision des couleurs (formes ou numéros en complément de la couleur) |
| ENF-39 | Textes externalisés (H-03) ; vocabulaire basket en français, avec les anglicismes d'usage du staff (pick and roll, catch and shoot) |
| ENF-40 | Toute opération longue affiche une progression et peut être annulée |

### 8.8 Maintenabilité, qualité et exploitation

| Réf. | Exigence |
|---|---|
| ENF-41 | Code organisé en modules indépendants (interface, moteur, modules de vision) avec interfaces documentées ; un module de vision remplaçable sans toucher à l'interface |
| ENF-42 | Tests automatisés : unitaires (moteur, calculs statistiques), intégration (API), bout en bout (application installée, comme au spike) ; exécution sur macOS et Windows à chaque modification |
| ENF-43 | **Tests de non-régression des modèles** sur le jeu de référence (section 12.2), avec seuils bloquants |
| ENF-44 | Journaux techniques locaux, rotatifs, sans données personnelles inutiles, exportables pour le diagnostic |
| ENF-45 | Documentation : guide utilisateur, guide d'installation, documentation d'architecture, registre des décisions (ADR) |
| ENF-46 | Contrôle des licences bloquant dans l'intégration continue (déjà en place au spike) étendu aux modèles et aux binaires embarqués (FFmpeg) |

---

## 9. Architecture technique cible

### 9.1 Vue d'ensemble

```
+------------------------------- Application OLB Analytics (macOS / Windows) --------------------------------+
|                                                                                                            |
|  COQUE NATIVE (Tauri 2, Rust)                                                                              |
|   - cycle de vie du moteur (lancement, jeton, arrêt)   - fenêtres, menus, dialogues fichiers               |
|   - mises à jour signées                               - accès disque contrôlé (capacités)                 |
|                                                                                                            |
|  INTERFACE (React 19 + TypeScript + Vite, dans la vue web : WebKit sous macOS, WebView2 sous Windows)      |
|   Bibliothèque | Lecteur + calques (Canvas / PixiJS) | Calibration | Validation | Codage | Tableaux de bord  |
|   (ECharts / D3) | Vue 2D et rejeu (PixiJS) | Clips et playlists | Scouting | Rapports | Administration      |
|   État : requêtes vers le moteur (cache), état local de l'interface ; synchronisation image par image (rVFC)|
|                         |  HTTP + WebSocket sur 127.0.0.1, jeton de session                                |
|                         v                                                                                  |
|  MOTEUR LOCAL (Python, sidecar PyInstaller)                                                                |
|   API FastAPI : bibliothèque, référentiels, médias (diffusion par plages), analyses, validation,           |
|                 événements, statistiques, exports, administration                                          |
|   Gestionnaire de tâches : file persistante (SQLite), processus de travail séparés, reprise, progression   |
|   Pipeline de vision : modules calibration / détection / suivi / équipes / projection / identification /   |
|                        ballon / possession / tirs / passes / schémas / physique                            |
|   Inférence : ONNX Runtime (CUDA ou TensorRT, DirectML, CoreML, processeur)                                |
|   Vidéo : FFmpeg (exécutable séparé, build LGPL) pour sonde, transcodage, extraction, export de clips      |
|   Statistiques : DuckDB (SQL sur Parquet) + Polars                                                         |
|                         |                                                                                  |
|                         v                                                                                  |
|  DONNÉES LOCALES (bibliothèque)                                                                            |
|   olb.sqlite (référentiels, transactions, événements, corrections, tâches, journal)                        |
|   analyses/<video>/<analyse>/*.parquet (suivi, détections, événements proposés)                           |
|   videos/ (originaux, copies de travail) - clips/ et exports/ - modeles/*.onnx - sauvegardes/              |
+------------------------------------------------------------------------------------------------------------+
        Optionnel (phase 5) : mode serveur local (tablette par navigateur, réseau du club)
                              synchronisation entre postes (serveur du club ou Supabase en UE)
```

### 9.2 Processus et communication

| Processus | Rôle | Communication |
|---|---|---|
| Coque Tauri | Hôte de la fenêtre, lance et arrête le moteur | Lit la ligne `OLB_ENGINE_READY {json}` sur la sortie standard du moteur ; transmet port et jeton à l'interface |
| Vue web (interface) | Affichage, interactions | HTTP (requêtes), WebSocket (progression des tâches, notifications), flux vidéo HTTP avec requêtes `Range` |
| Moteur principal (FastAPI) | API, accès aux données, orchestration | Processus unique, réactif ; ne fait jamais de calcul lourd dans la boucle de requêtes |
| Processus de travail (1 à N) | Analyses vidéo, transcodage, exports | Lancés par le gestionnaire de tâches ; échangent par la file en base et par fichiers ; un seul processus GPU à la fois par défaut |
| FFmpeg | Opérations vidéo | Lancé en sous-processus par le moteur, avec suivi de progression |

**Protocole moteur** (repris du spike) : arguments `--port 0 --token <jeton> --exit-on-stdin-eof` ; double sécurité contre les processus orphelins (arrêt explicite et arrêt à la fermeture de l'entrée standard).

### 9.3 Organisation de l'API du moteur (cible)

| Domaine | Exemples de points d'accès |
|---|---|
| Système | `GET /health`, `GET /system/hardware`, `GET /system/diagnostics`, `POST /shutdown` |
| Bibliothèque | `POST /videos/import`, `GET /videos`, `GET /videos/{id}`, `GET /videos/{id}/stream`, `GET /videos/{id}/thumbnail` |
| Référentiels | `/teams`, `/players`, `/seasons`, `/competitions`, `/games`, `/sessions`, `/drills` |
| Calibration | `POST /videos/{id}/calibrations`, `GET /calibrations/{id}/court-lines` |
| Analyses | `POST /videos/{id}/analyses`, `GET /analyses/{id}`, `POST /analyses/{id}/cancel` |
| Suivi | `GET /analyses/{id}/tracks?from=&to=` (positions par plage d'images, format binaire compact pour le calque) |
| Validation | `GET /games/{id}/review-queue?type=shot`, `POST /decisions`, `POST /decisions/{id}/undo` |
| Événements | `GET/POST/PATCH /games/{id}/events`, `GET /games/{id}/possessions` |
| Statistiques | `POST /stats/query` (requête paramétrée et validée, jamais de SQL libre envoyé par l'interface) |
| Clips | `/clips`, `/playlists`, `POST /playlists/{id}/export` |
| Tâches | `GET /jobs`, WebSocket `/ws/jobs` |
| Administration | `/profiles`, `/audit-log`, `/backups`, `/retention`, `/models` |

Le contrat de l'API est décrit en **OpenAPI** (généré par FastAPI) et les types TypeScript de l'interface sont **générés** à partir de ce contrat, pour éviter les divergences.

### 9.4 Gestionnaire de tâches

- File persistante en SQLite (table `job`) : type, paramètres, priorité, statut, progression, dates, erreur.
- Découpage d'une analyse en **lots d'images** (par exemple 30 s de vidéo) avec point de reprise : un arrêt n'entraîne que la perte du lot en cours (EF-M05-03).
- Écriture des résultats par lot dans des fichiers Parquet partiels, consolidés en fin d'étape.
- Politique de ressources : un seul travail GPU à la fois par défaut, transcodages en parallèle limités, priorité basse pour ne pas gêner l'usage interactif.

### 9.5 Pipeline de vision : contrat des modules

Chaque module implémente une interface commune :

```python
class Module(Protocol):
    name: str            # ex. "detection.personnes"
    version: str         # ex. "rfdetr-base-ft-olb-2027.01"
    inputs: list[str]    # artefacts requis, ex. ["frames", "calibration"]
    outputs: list[str]   # artefacts produits, ex. ["detections"]

    def run(self, ctx: AnalysisContext, batch: FrameBatch) -> ArtifactBatch: ...
```

- Les artefacts intermédiaires (détections, pistes, positions) sont persistés : une étape aval peut être relancée sans recalculer l'amont.
- La configuration d'une analyse (modules, versions, paramètres) est enregistrée avec l'analyse (EF-M05-04), ce qui la rend **reproductible**.
- Le développement et l'entraînement des modèles se font **hors application**, en PyTorch, dans un environnement de développement ; l'application n'embarque que des modèles **exportés en ONNX** (cadrage 16.7).

### 9.6 Vidéo et synchronisation

- Lecture dans l'élément vidéo natif de la vue web ; synchronisation du calque par `requestVideoFrameCallback` (D-10) ; données de suivi chargées par plages et mises en cache (validé au spike : 500 images en 22 à 39 ms).
- **Copie de travail** H.264 (profil High, images clés toutes les 0,5 à 1 s, cadence d'origine) pour garantir la compatibilité Windows et un déplacement rapide ; l'original est conservé.
- Encodage : privilégier les **encodeurs matériels du système** (VideoToolbox sous macOS, Media Foundation ou NVENC sous Windows) ou OpenH264, pour éviter d'embarquer x264 (GPL), voir 9.8.
- Export de clips et de playlists par FFmpeg, avec incrustation facultative des calques (rendu des calques en images, puis composition).

### 9.7 Données et statistiques

- **SQLite** est la **source de vérité** de tout ce qui est éditable (référentiels, événements, décisions). Mode WAL, clés étrangères actives, migrations versionnées.
- **Parquet** stocke les données volumineuses et immuables (suivi, détections) et une **copie analytique** des événements consolidés, régénérée après chaque validation.
- **DuckDB** interroge Parquet et peut lire SQLite directement (extension SQLite) : les tableaux de bord exécutent des requêtes SQL paramétrées côté moteur, à partir d'un **catalogue de requêtes** (une requête nommée par indicateur), jamais de SQL construit par l'interface.
- Les définitions des indicateurs (annexe B) sont **centralisées** dans le moteur et testées unitairement sur des cas connus (feuille de match réelle).

### 9.8 Licences des composants (décision proposée D-14)

Le produit est **propriétaire et destiné à la vente** (D-16). Il est distribué sous forme de binaire à des tiers et son code n'est pas publié. Les licences « copyleft fort » (AGPL, GPL) imposent dans ce cas la publication des sources du produit. La question n'est donc plus un risque ouvert mais une **décision à prendre maintenant**, avant le choix du détecteur de la phase 1.

**Options pour la détection et le suivi**

| Option | Contenu | Coût en précision (à mesurer sur nos données) | Coût financier et juridique | Avis |
|---|---|---|---|---|
| **A — Pile permissive** (recommandée) | Détection : RF-DETR (Apache-2.0), D-FINE ou RT-DETRv2 (Apache-2.0) ; suivi : ByteTrack / BoT-SORT via `supervision` (MIT) ; équipes : SigLIP (Apache-2.0) ; ballon : TrackNetV3 (MIT) ou détecteur fine-tuné | Sur les bancs d'essai publics (COCO), ces détecteurs annoncent une précision **comparable ou supérieure** aux YOLO récents à latence équivalente ; l'écart réel sur le basket diffusé est **inconnu** et sera mesuré en phase 1. Le coût principal est d'**outillage** : moins d'outils clés en main pour l'entraînement et l'export que l'écosystème Ultralytics | Aucun coût de licence ; mentions de licences à fournir | **Recommandée** |
| B — Ultralytics avec licence commerciale | YOLO11 ou version ultérieure, sous licence « Enterprise » | Référence de l'écosystème ; outillage complet (entraînement, export ONNX et CoreML) | Licence payante sur devis, récurrente ; dépendance à un fournisseur | Possible si la pile A se révèle nettement inférieure sur nos mesures |
| C — Ultralytics sous AGPL | YOLO en AGPL-3.0 | Identique à B | Oblige à **publier le code source du produit** sous AGPL | **Incompatible** avec un produit propriétaire |

Ultralytics reste **utilisable pour l'expérimentation interne non distribuée** (comparaison de référence en phase 1), à condition qu'aucun code ni aucun poids AGPL ne se retrouve dans l'installateur.

**Licences des autres composants**

| Composant | Licence (à revérifier au moment du choix) | Recommandation |
|---|---|---|
| NitoMatch | AGPL-3.0 | Référence d'architecture uniquement (D-09) |
| RF-DETR, D-FINE, RT-DETRv2, YOLOX | Apache-2.0 (vérifier la licence de chaque taille de modèle et de chaque jeu de poids pré-entraînés) | Candidats pour la détection |
| ByteTrack, BoT-SORT, `supervision` | MIT | Suivi |
| Modèles de détection des changements de plan (TransNetV2 ou équivalent) | À vérifier | Compréhension de la vidéo de diffusion |
| Modèles de points-clés du terrain | Variable (souvent entraînés par l'utilisateur) | Entraîner notre propre modèle sur une base permissive |
| SAM 2 (Meta) | Apache-2.0 | Outil d'annotation et de correction plutôt qu'inférence systématique |
| SigLIP | Apache-2.0 | Équipes |
| TrackNetV3 | MIT | Ballon |
| OCR (numéros, bandeau de score) : PARSeq, PaddleOCR, autres | Variable (PaddleOCR en Apache-2.0, à vérifier) | Fine-tuning sur données propres |
| **Jeux de données publics** utilisés pour l'entraînement | Souvent **non commerciaux** (licences CC BY-NC, conditions de recherche) | **Vérifier chaque jeu de données** : un modèle entraîné sur des données « non commerciales » peut être inutilisable dans un produit vendu |
| **FFmpeg** | LGPL-2.1 par défaut ; **GPL** si compilé avec x264, x265 ou d'autres composants GPL | **Build LGPL** en exécutable séparé ; encodage H.264 par les encodeurs matériels du système (VideoToolbox, Media Foundation, NVENC) ou OpenH264 ; mention et possibilité de remplacement de la bibliothèque |
| PyAV (si utilisé) | BSD ; les roues embarquent un FFmpeg dont le build est à vérifier | Vérifier avant adoption, sinon exécutable FFmpeg |
| OpenCV | Apache-2.0 | Retenu |
| ONNX Runtime | MIT | Retenu |
| PyInstaller | GPL-2.0 avec exception pour les programmes empaquetés | Acceptable ; lecture de l'exception à confirmer |
| Tauri, React, ECharts, D3, PixiJS | MIT ou Apache-2.0 | Retenus |
| DuckDB, SQLite, Polars | MIT ou domaine public | Retenus |
| Codecs H.264 / H.265 | Brevets gérés par des groupements de licences ; le décodage par le système d'exploitation est en principe couvert | Utiliser les décodeurs du système ; vérifier la question des brevets pour l'encodage dans un produit vendu |

**Règle RG-11** : aucun composant AGPL ou GPL (hors exceptions explicites comme PyInstaller) n'est embarqué dans l'installateur ; aucun modèle entraîné sur des données à usage non commercial n'est distribué. Le contrôle de licences de l'intégration continue est étendu aux **poids des modèles** et aux **jeux de données d'entraînement** (manifeste avec licence et provenance de chaque modèle) et aux binaires tiers.

### 9.9 Mode serveur local et synchronisation (phase 5, options)

| Option | Principe | Intérêt | Coût et risques |
|---|---|---|---|
| **Export / import de paquets** (version 1) | Un match exporté (données + vidéo de travail) est importé sur un autre poste | Simple, sans infrastructure | Pas de travail simultané ; doublons à gérer |
| **Mode serveur local** | Le moteur d'un poste écoute sur le réseau du club ; tablettes et autres postes y accèdent par navigateur | Consultation au banc ou en salle vidéo ; une seule bibliothèque | Sécurité (authentification, TLS), réseau du club, interface adaptée au tactile |
| **Synchronisation** (serveur du club ou Supabase en UE) | Réplication des métadonnées et événements ; vidéos sur NAS | Plusieurs analystes | Conflits d'édition, RGPD (hébergement), coût, complexité |

Recommandation : export / import en version 1 (H-02), décision sur les deux autres options après la réponse à Q-06 et Q-07.

### 9.10 Intégration continue et livraison

- Reprise de la matrice du spike (macOS arm64, Windows x64) : tests du moteur, contrôle des licences, construction du sidecar, de l'application et des installateurs, installation silencieuse et test automatique de bout en bout.
- Ajouts : tests de non-régression des modèles sur le jeu de référence (sur un poste équipé d'un GPU ou en mode processeur réduit), signature et notarisation (dès la phase 1), publication des mises à jour signées.
- Gestion de versions sémantique ; notes de version générées ; registre des décisions d'architecture (ADR) dans `docs/adr/`.

---

## 10. Modèle de données physique

### 10.1 Base SQLite (extrait de la cible)

Le schéma ci-dessous est une **cible indicative** ; il sera affiné lot par lot et géré par migrations.

```sql
-- Référentiels
CREATE TABLE season      (id INTEGER PRIMARY KEY, label TEXT NOT NULL, start_date DATE, end_date DATE);
CREATE TABLE competition (id INTEGER PRIMARY KEY, season_id INTEGER REFERENCES season(id),
                          name TEXT NOT NULL, kind TEXT CHECK (kind IN ('championnat','coupe','amical','autre')));
CREATE TABLE team        (id INTEGER PRIMARY KEY, name TEXT NOT NULL, short_name TEXT,
                          color_home TEXT, color_away TEXT, logo_path TEXT, is_own_team INTEGER DEFAULT 0);
CREATE TABLE player      (id INTEGER PRIMARY KEY, last_name TEXT NOT NULL, first_name TEXT,
                          position TEXT, height_cm INTEGER, handedness TEXT, birth_year INTEGER,
                          is_minor INTEGER DEFAULT 0, photo_path TEXT);
CREATE TABLE membership  (id INTEGER PRIMARY KEY, player_id INTEGER REFERENCES player(id),
                          team_id INTEGER REFERENCES team(id), season_id INTEGER REFERENCES season(id),
                          jersey_number INTEGER, start_date DATE, end_date DATE);

-- Matchs et séances
CREATE TABLE game        (id INTEGER PRIMARY KEY, competition_id INTEGER REFERENCES competition(id),
                          date DATETIME, venue TEXT, home_team_id INTEGER REFERENCES team(id),
                          away_team_id INTEGER REFERENCES team(id), home_score INTEGER, away_score INTEGER);
CREATE TABLE game_period (id INTEGER PRIMARY KEY, game_id INTEGER REFERENCES game(id), number INTEGER,
                          is_overtime INTEGER DEFAULT 0, home_score INTEGER, away_score INTEGER);
CREATE TABLE game_roster (game_id INTEGER REFERENCES game(id), player_id INTEGER REFERENCES player(id),
                          team_id INTEGER REFERENCES team(id), jersey_number INTEGER, is_starter INTEGER,
                          PRIMARY KEY (game_id, player_id));
CREATE TABLE practice    (id INTEGER PRIMARY KEY, date DATETIME, venue TEXT, theme TEXT);
CREATE TABLE drill       (id INTEGER PRIMARY KEY, practice_id INTEGER REFERENCES practice(id),
                          name TEXT, kind TEXT, start_frame INTEGER, end_frame INTEGER, video_id INTEGER);
CREATE TABLE drill_group (drill_id INTEGER REFERENCES drill(id), label TEXT, bib_color TEXT,
                          player_id INTEGER REFERENCES player(id));

-- Vidéos, calibrations, analyses
CREATE TABLE video       (id INTEGER PRIMARY KEY, sha256 TEXT UNIQUE NOT NULL, original_path TEXT,
                          working_path TEXT, storage_mode TEXT CHECK (storage_mode IN ('copie','reference')),
                          source_kind TEXT CHECK (source_kind IN ('camera_fixe','diffusion','telephone','autre')),
                          game_id INTEGER REFERENCES game(id), practice_id INTEGER REFERENCES practice(id),
                          offset_frames INTEGER DEFAULT 0, fps_num INTEGER, fps_den INTEGER,
                          width INTEGER, height INTEGER, duration_frames INTEGER, codec TEXT,
                          status TEXT, imported_at DATETIME);
CREATE TABLE camera_profile (id INTEGER PRIMARY KEY, venue TEXT, label TEXT, calibration_json TEXT);
CREATE TABLE calibration (id INTEGER PRIMARY KEY, video_id INTEGER REFERENCES video(id),
                          camera_profile_id INTEGER REFERENCES camera_profile(id),
                          frame_from INTEGER, frame_to INTEGER,      -- plage de validité (diffusion : par plan)
                          points_json TEXT NOT NULL, homography_json TEXT NOT NULL,
                          distortion_json TEXT, reprojection_error_cm REAL, created_at DATETIME);
CREATE TABLE analysis    (id INTEGER PRIMARY KEY, video_id INTEGER REFERENCES video(id),
                          pipeline_version TEXT, config_json TEXT, models_json TEXT,
                          status TEXT, started_at DATETIME, finished_at DATETIME, artifacts_dir TEXT);
CREATE TABLE track       (id INTEGER PRIMARY KEY, analysis_id INTEGER REFERENCES analysis(id),
                          track_key INTEGER, first_frame INTEGER, last_frame INTEGER,
                          proposed_team TEXT, proposed_jersey INTEGER, confidence REAL);

-- Événements (source de vérité éditable)
CREATE TABLE possession  (id INTEGER PRIMARY KEY, game_id INTEGER REFERENCES game(id),
                          video_id INTEGER REFERENCES video(id), team_id INTEGER REFERENCES team(id),
                          start_frame INTEGER, end_frame INTEGER, period INTEGER,
                          outcome TEXT, play_type TEXT, source TEXT, confidence REAL,
                          analysis_id INTEGER, status TEXT);
CREATE TABLE event       (id INTEGER PRIMARY KEY, game_id INTEGER, practice_id INTEGER,
                          video_id INTEGER REFERENCES video(id), possession_id INTEGER REFERENCES possession(id),
                          type TEXT NOT NULL,              -- voir annexe A
                          frame INTEGER NOT NULL, clip_start_frame INTEGER, clip_end_frame INTEGER,
                          period INTEGER, game_clock_s REAL,
                          team_id INTEGER, player_id INTEGER, secondary_player_id INTEGER,
                          x_m REAL, y_m REAL,              -- repère RG-07
                          attributes_json TEXT,            -- attributs propres au type
                          source TEXT CHECK (source IN ('vision','vision_validee','manuel','import')),
                          confidence REAL, analysis_id INTEGER, status TEXT,
                          created_by INTEGER, created_at DATETIME, updated_at DATETIME);

-- Couche de validation
CREATE TABLE decision    (id INTEGER PRIMARY KEY, target_kind TEXT,  -- 'track','event','possession'
                          target_id INTEGER, action TEXT,             -- 'assign','merge','split','confirm','edit','reject','add'
                          payload_json TEXT, before_json TEXT, author_id INTEGER, created_at DATETIME,
                          undone_at DATETIME);

-- Clips, playlists, rapports, règles
CREATE TABLE clip        (id INTEGER PRIMARY KEY, video_id INTEGER REFERENCES video(id),
                          start_frame INTEGER, end_frame INTEGER, title TEXT, note TEXT,
                          drawing_json TEXT, event_id INTEGER REFERENCES event(id));
CREATE TABLE playlist    (id INTEGER PRIMARY KEY, title TEXT, description TEXT, filter_json TEXT,
                          created_by INTEGER, created_at DATETIME);
CREATE TABLE playlist_item (playlist_id INTEGER REFERENCES playlist(id), clip_id INTEGER REFERENCES clip(id),
                          position INTEGER, PRIMARY KEY (playlist_id, position));
CREATE TABLE coaching_rule (id INTEGER PRIMARY KEY, name TEXT, definition_yaml TEXT, version INTEGER, active INTEGER);

-- Administration
CREATE TABLE user_profile (id INTEGER PRIMARY KEY, name TEXT, role TEXT, password_hash TEXT, active INTEGER);
CREATE TABLE audit_log   (id INTEGER PRIMARY KEY, at DATETIME, user_id INTEGER, action TEXT, target TEXT, details_json TEXT);
CREATE TABLE job         (id INTEGER PRIMARY KEY, kind TEXT, params_json TEXT, priority INTEGER,
                          status TEXT, progress REAL, checkpoint_json TEXT, error TEXT,
                          created_at DATETIME, started_at DATETIME, finished_at DATETIME);
CREATE TABLE model       (id INTEGER PRIMARY KEY, name TEXT, version TEXT, task TEXT, license TEXT,
                          sha256 TEXT, metrics_json TEXT, path TEXT, active INTEGER);
CREATE TABLE schema_migration (version INTEGER PRIMARY KEY, applied_at DATETIME);
```

### 10.2 Fichiers Parquet

| Fichier | Colonnes principales | Partitionnement |
|---|---|---|
| `detections.parquet` | `frame`, `det_id`, `class`, `x1`, `y1`, `x2`, `y2`, `score` | Par analyse |
| `tracks.parquet` | `frame`, `track_key`, `x_px`, `y_px`, `x_m`, `y_m`, `vx`, `vy`, `team`, `confidence`, `interpolated` | Par analyse |
| `ball.parquet` | `frame`, `x_px`, `y_px`, `x_m`, `y_m`, `z_m_est`, `visible`, `confidence`, `holder_track_key` | Par analyse |
| `events_consolidated.parquet` | Projection de la table `event` après application des décisions, enrichie (zone de tir, distance, cinq en jeu) | Par match, régénéré après validation |
| `physical.parquet` | `player_id`, `segment`, `distance_m`, `max_speed`, `hsr_distance_m`, `sprints` | Par séance ou match |

### 10.3 Arborescence de la bibliothèque

```
OLB-Bibliotheque/
  olb.sqlite                      base principale (WAL)
  videos/<sha256>/original.mp4    original (mode copie)
  videos/<sha256>/travail.mp4     copie de travail H.264 (si nécessaire)
  videos/<sha256>/vignettes/      vignettes et frise d'aperçu
  analyses/<video_id>/<analysis_id>/  artefacts Parquet, journal d'analyse, configuration
  exports/                        playlists, rapports, paquets de match
  modeles/                        modèles ONNX + manifeste (version, licence, empreinte)
  sauvegardes/                    sauvegardes de la base et des artefacts
  journaux/                       journaux techniques rotatifs
```

---

## 11. Découpage en lots et jalons

### 11.1 Feuille de route v0.2 et écart avec le cadrage

La feuille de route 16.10 du cadrage supposait la caméra fixe en premier et le scouting de diffusion en dernier. Les réponses de Clément **inversent** cet ordre et fixent un premier cas d'usage précis. La feuille de route est donc réordonnée :

| Phase cadrage 16.10 | Phase v0.2 | Changement |
|---|---|---|
| 0 — Spike | 0 — Spike (livré) | Inchangé |
| 1 — POC vision caméra fixe | **1 — Tranche verticale « possession finie par un tir » sur diffusion** + socle distribuable signé | Source vidéo et périmètre changés ; signature et mise à jour avancées |
| 2 — Statistiques et bibliothèque | **2 — Match diffusé complet, statistiques, codage manuel, bibliothèque** | Fusionne l'ancienne phase 2 et le cœur de l'ancienne phase 3 |
| 3 — Ballon, possessions, tirs | (intégré aux phases 1 et 2) | — |
| 4 — Passes, schémas, rejeu | **3 — Passes, schémas, rejeu, règles, rapports, scouting assisté** | Le scouting arrive avec la même technologie |
| 5 — Scouting et industrialisation | **4 — Caméra fixe et entraînements** puis **5 — Commercialisation et réseau** | La caméra fixe devient un appui ; l'industrialisation est répartie dès la phase 1 |

Les lots durent de 1 à 3 semaines (hypothèse d'effort à temps partiel, à recalibrer après le premier lot). Chaque lot a un critère de sortie vérifiable. La colonne « Skills » renvoie à la méthode de la section 15.

### 11.2 Phase 0 — Spike technique (livrée)

| Lot | Contenu | Statut |
|---|---|---|
| L0 | Coque Tauri + moteur sidecar + lecteur avec calque synchronisé + intégration continue macOS et Windows | **Livré** ; calque exact à 100 % sur les deux systèmes ; réserves : fluidité sans GPU non mesurée, H.265 non lisible sous Windows sans extension, installateurs non signés |

### 11.3 Phase 1 — Tranche verticale « une possession finie par un tir »

**Prérequis** : disposer d'au moins **deux matchs diffusés** sous forme de fichiers, réalisés par Clément par capture d’écran de LNB TV (section 5.5), utilisés uniquement pour le développement et jamais distribués (EF-SRC-04) ; valider D-14 (licences) avant L1.3.

| Lot | Contenu | Critère de sortie | Skills |
|---|---|---|---|
| L1.0 — Cadrage juridique et données | Lecture des conditions d'utilisation de la plateforme de diffusion ; constitution du **jeu de référence** (20 à 40 possessions finies par un tir, annotées : bornes, porteurs, passes, tireur, position et résultat du tir) ; manifeste des licences | Jeu de référence figé ; note sur les droits d'usage | `legal:compliance-check`, `legal:legal-risk-assessment` |
| L1.1 — Socle distribuable | Base SQLite et migrations ; import vidéo, empreinte, copie de travail ; FFmpeg LGPL ; gestionnaire de tâches avec reprise ; écran diagnostic ; **signature macOS et Windows, notarisation, mise à jour automatique** ; installation silencieuse ; équipe propre paramétrable | Installation signée et mise à jour réussies sur deux postes (macOS et Windows) sans avertissement de sécurité | `engineering:architecture`, `engineering:deploy-checklist`, `engineering:testing-strategy` |
| L1.2 — Compréhension de la vidéo | Découpage en plans, classement des plans, détection des ralentis, OCR du bandeau (score, période, chronomètre), frise des plans dans le lecteur | Proportion de plans correctement classés mesurée sur 2 matchs ; chronomètre lu sur ≥ 95 % des images de plans larges (cible) | `data:explore-data`, `engineering:debug` |
| L1.3 — Calibration par image | Points-clés du terrain, homographie par image et lissage, correction sur images clés, indicateur de qualité | Erreur de reprojection mesurée sur un échantillon d'images annotées | `engineering:testing-strategy` |
| L1.4 — Joueurs et équipes | Détection (pile permissive, comparée en interne à une référence Ultralytics), filtrage, suivi avec compensation du mouvement de caméra, équipes, attribution assistée des identités ; calque des pistes | Précision et rappel de détection, IDF1 au sein des plans, exactitude des équipes, mesurés sur le jeu de référence | `engineering:code-review`, `simplify` |
| L1.5 — Ballon, porteur, passes, tir | Détection du ballon (assistée), porteur, passes, tir (position, tireur, résultat confirmé par le bandeau et l'humain) | Rappel du tireur et erreur de position du tir mesurés | `engineering:debug` |
| L1.6 — Fiche de possession et rejeu | Fiche de possession, validation en une vue, rejeu 2D animé (joueurs visibles, interpolés, hors champ), clip, export PDF de la fiche | **Critère de sortie de phase** : 20 possessions validées en moins de 2 minutes chacune en moyenne, fiche exacte après validation (5.3) | `frontend-design`, `dataviz`, `design:ux-copy`, `design:accessibility-review`, `pdf` |
| L1.7 — Mesure et décision | Note de résultats (précision par brique, temps humain par possession, durée de traitement sur le poste de Clément), décision sur la suite | Décision explicite : poursuivre, ajuster ou changer d'approche sur une brique | `data:statistical-analysis`, `engineering:documentation` |

**Jalon J1** : « go / no-go tranche verticale », avec la note de mesure.

**Jalon J1b (proposé)** : **présentation au club** d'une démonstration sur un match de l'OLB (sous réserve des droits sur la vidéo utilisée), avec un support de présentation et une proposition de pilote. Préparation : benchmark des solutions du marché (`marketing:competitive-brief`), support (`pptx` ou artefact de présentation), proposition (`sales:create-an-asset`).

### 11.4 Phase 2 — Match diffusé complet et statistiques

| Lot | Contenu | Critère de sortie |
|---|---|---|
| L2.1 — Référentiels | Saisons, compétitions, équipes, joueurs, appartenances, matchs, feuilles de match, séances ; import CSV | Saison en cours saisie ou importée |
| L2.2 — Match complet | Segmentation de toutes les possessions d'un match, tirs, rebonds assistés, files de validation, report des décisions entre analyses, contrôle de cohérence avec la feuille de match et le bandeau | Temps de validation d'un match complet mesuré ; totaux identiques à la feuille de match |
| L2.3 — Codage manuel | Panneaux de codage, panneau FIBA, positions de tir, périodes et remplacements, frise chronologique | Un match complet codé ; totaux identiques à la feuille officielle |
| L2.4 — Tableaux de bord v1 | Pages saison, match, joueur ; filtres globaux et croisés ; lien vers les clips ; qualité des données affichée | Démonstration au staff (si le pilote est engagé) |
| L2.5 — Import public | Connecteur vers une source publique autorisée, rapprochement des joueurs | Statistiques publiques des matchs importées (si les conditions d'utilisation le permettent) |
| L2.6 — Clips, playlists, sauvegarde | Clips, playlists, présentation, export MP4 ; sauvegarde et restauration ; export et import de paquets de match ; configuration de poste importable ; canaux de mise à jour | Une playlist par joueur exportée ; restauration réussie sur un autre poste |
| L2.8 — Adversaires | Effectifs de toutes les équipes, bibliothèque par équipe, analyse de matchs entre adversaires, profils d'équipe et de joueurs, face-à-face | Profil complet d'un adversaire à partir de 2 de ses matchs |
| L2.7 — Gestion des modèles | Catalogue des modèles, export des données validées pour l'entraînement, évaluation sur le jeu de référence | Un modèle réentraîné sur les données validées, mesuré avant activation |

**Jalon J2** : un match diffusé complet analysé et validé de bout en bout ; premiers indicateurs consultés.

### 11.5 Phase 3 — Passes, schémas, rejeu, rapports, scouting

| Lot | Contenu | Critère de sortie |
|---|---|---|
| L3.1 — Passes et pertes sur un match | Détection, validation, réseaux de passes | Précision des passes mesurée |
| L3.2 — Rejeu complet | Rejeu de toutes les possessions, superpositions, export vidéo | Démonstration |
| L3.3 — Schémas et règles | Schémas simples, référentiel des systèmes du coach, règles de coaching, constats expliqués | Règles définies avec le coach et évaluées sur 3 matchs |
| L3.4 — Rapports | Post-match, individuel, adverse ; charte du club | Rapport post-match produit en routine |
| L3.5 — Préparation des adversaires | Rapport de préparation, playlists par thème, codage assisté des systèmes, préparation de la prochaine journée | Temps de préparation d'un adversaire mesuré |

**Jalon J3** : rapport post-match et rapport adverse produits en routine.

### 11.6 Phase 4 — Caméra fixe et entraînements

**Prérequis** : une caméra fixe installée ou prêtée (CO'Met Arena ou gymnase), avec l'accord du club et l'information des joueurs.

| Lot | Contenu | Critère de sortie |
|---|---|---|
| L4.1 — Calibration fixe | Calibration 4 points, distorsion, profils de caméra | Erreur de reprojection ≤ 15 cm (cible) |
| L4.2 — Suivi continu | Suivi des 10 joueurs en continu, chasubles, séances et exercices | IDF1 mesuré sur un entraînement |
| L4.3 — Physique et entraînement | Distances, vitesses, cartes de chaleur, rapport de séance | Rapport de séance jugé utile par le préparateur physique |
| L4.4 — Fusion diffusion / caméra fixe | Pour un même match à domicile, combiner la caméra fixe (positions complètes) et la diffusion (numéros, gros plans) | Rejeu complet des 10 joueurs sur un match à domicile |

**Jalon J4** : entraînement analysé ; match à domicile avec rejeu complet.

### 11.7 Phase 5 — Commercialisation et réseau (conditionnelle)

Conformément à D-21, cette phase n'est engagée que si la maturité et l'efficacité du produit, mesurées chez le club pilote, le justifient. D'ici là, seules les exigences peu coûteuses qui préservent cette option sont tenues : aucune donnée de l'OLB codée en dur (EF-COM-01), licence d'utilisation (EF-COM-03), mentions de licences tierces (EF-COM-05).

| Lot | Contenu | Critère de sortie |
|---|---|---|
| L5.1 — Multi-clubs et licences | Configuration par club, activation par clé de licence, marque du produit, contrat de licence | Installation chez un deuxième club (ou simulation complète) |
| L5.2 — Conformité | Rôles complets, conservation, droits RGPD, documentation de conformité pour le client | Documentation remise au club pilote |
| L5.3 — Options réseau | Selon décision : mode serveur local (tablette) et / ou synchronisation | Selon décision (Q-06, Q-07) |
| L5.4 — Industrialisation | Guide utilisateur, support, processus de publication | Mise à jour livrée sans intervention chez le club pilote |

**Jalon J5** : version 1.0 commercialisable.

### 11.8 Chantiers transverses

| Chantier | Démarrage | Contenu |
|---|---|---|
| **Droits sur les vidéos de diffusion** | **Avant la phase 1** | Conditions d'utilisation du diffuseur, usage de développement, usage par le club, usage commercial, démonstrations |
| Cadre contractuel et propriété intellectuelle | Avant la présentation au club (J1b) | Contrat de travail de Clément, structure de commercialisation, marque, contrat de licence |
| Licences | Phase 1 (choix du détecteur) | Manifeste des licences des modèles, jeux de données et binaires ; contrôle dans l'intégration continue |
| RGPD | Avant la phase 1 pour les vidéos de développement ; avant le pilote pour le club | 8.6 |
| Benchmark des solutions du marché | Avant J1b | Comparaison avec Sqvad faite sur son site (annexe D) ; à compléter par un **essai réel** de Sqvad et par les outils professionnels (internationaux) d'analyse vidéo du basket |
| Co-conception avec le staff | Dès le pilote engagé | Démonstration à chaque jalon, vocabulaire, règles de coaching |
| Mesure | Chaque phase | Jeux de référence, métriques, notes de résultats |

### 11.9 Calendrier

Aucune durée n'est engagée à ce stade. Proposition : estimer la phase 1 à l'issue du lot L1.1, puis réestimer à chaque jalon à partir de la vitesse réellement observée. Le passage à la vidéo de diffusion **augmente** l'incertitude sur la phase 1 par rapport à la v0.1.

---

## 12. Stratégie de qualité, de test et de mesure

### 12.1 Niveaux de test

| Niveau | Objet | Outils | Fréquence |
|---|---|---|---|
| Unitaire | Moteur (calibration, projection, calculs statistiques, règles), interface (composants, synchronisation) | pytest, Vitest | Chaque modification |
| Intégration | API du moteur, base et migrations, gestionnaire de tâches | pytest + client HTTP | Chaque modification |
| Bout en bout | Application installée sur macOS et Windows, scénarios automatisés (import, analyse courte, calque, export) | Mode test automatique hérité du spike | Chaque modification sur la branche principale |
| Modèles | Métriques sur jeux de référence | Scripts d'évaluation | Chaque changement de modèle ou de pipeline |
| Recette utilisateur | Scénarios des cas d'usage avec le staff | Démonstrations, retours | Chaque jalon |

### 12.2 Jeux de référence (vérité terrain)

- **Jeu A — possessions de diffusion** : 20 à 40 possessions finies par un tir, issues d'au moins 2 matchs diffusés ; annotations : plans, calibration sur des images clés, positions et identités sur un échantillon d'images, porteurs, passes, tireur, position et résultat du tir (phase 1).
- **Jeu B — match diffusé complet** : un match codé manuellement (événements FIBA + positions de tir) et un échantillon d'images annoté (ballon, joueurs) (phase 2).
- **Jeu C — caméra fixe** : entraînement et match à domicile, positions et identités annotées (phase 4).

Les jeux sont **figés et versionnés** ; ils ne servent jamais à l'entraînement des modèles (séparation entraînement / évaluation). Leur constitution est elle-même soumise aux droits sur les vidéos (5.5).

### 12.3 Métriques

| Capacité | Métriques |
|---|---|
| Détection des joueurs | Précision, rappel, F1 |
| Suivi | HOTA, IDF1, nombre de changements d'identité par minute |
| Placement au sol | Erreur moyenne et 90e centile en mètres ; proportion à moins de 1 m |
| Équipes | Exactitude par piste |
| Ballon | Rappel et précision par image, erreur de position |
| Tirs | Rappel, précision, erreur de position, exactitude du résultat proposé |
| Passes | Rappel, précision |
| Effort humain | Minutes de validation par match, nombre de corrections par type |

---

## 13. Risques

Échelle : probabilité (P) et impact (I) de 1 (faible) à 3 (fort).

| Réf. | Risque | P | I | Mesures de réduction |
|---|---|---|---|---|
| R-08 | **Droits sur les vidéos de diffusion** : les conditions d'utilisation du diffuseur peuvent interdire l'enregistrement, l'analyse ou l'usage commercial ; le flux peut être protégé (DRM). Pour le développement, la capture d'écran de LNB TV est l'arbitrage de Clément (5.5) ; pour un produit vendu, c'est le **risque n° 1** | 3 | 3 | D-15 (aucune capture dans le produit, responsabilité de l'origine côté utilisateur, EF-COM-03) ; jeux de référence jamais distribués (EF-SRC-04) ; lecture des conditions d'utilisation avant la phase 1 ; usage de développement strictement privé ; pour le club : vidéos obtenues par ses propres canaux (échanges entre clubs, ligue) ; à terme, accord avec le détenteur des droits ; démonstrations sur vidéos dont les droits sont acquis |
| R-17 | **Difficulté technique de la diffusion** : caméra mobile, zooms, coupures, ralentis, joueurs hors champ, habillage graphique ; plus de validation humaine qu'en caméra fixe | 3 | 2 | Tranche verticale semi-automatique ; correction de calibration sur images clés ; exploitation du bandeau de score ; mesure du temps humain par possession ; caméra fixe en phase 4 |
| R-02 | **Adhésion du staff** : le club n'est pas informé ; risque de construire à côté du besoin, ou d'un refus | 2 | 3 | Présentation précoce (J1b) d'une démonstration concrète ; benchmark ; proposition de pilote ; le codage manuel apporte de la valeur même sans vision parfaite |
| R-14 | **Cadre contractuel** : clause d'exclusivité ou de propriété des créations dans le contrat de travail de Clément ; absence de structure de commercialisation | 2 | 3 | Vérifier le contrat de travail avant la présentation au club ; choisir une structure juridique avant toute vente |
| R-06 | **Licences** incompatibles avec un produit propriétaire (Ultralytics, FFmpeg GPL, jeux de données non commerciaux) | 2 | 3 | D-14 ; RG-11 ; manifeste des licences et des données d'entraînement |
| R-03 | **Détection du ballon** insuffisante (petit, rapide, masqué, flou de mouvement en diffusion) | 3 | 2 | Fine-tuning, modèle de trajectoire, confirmation par le bandeau de score pour les tirs réussis, validation assistée |
| R-04 | **Identification des joueurs** (numéros) peu fiable | 2 | 2 | Attribution humaine une fois par piste ; ré-identification entre plans ; les gros plans de diffusion facilitent la lecture des numéros |
| R-05 | **Matériel** : postes du club inconnus ; traitement trop long sans GPU | 2 | 2 | Mesure dès L1.1 sur le poste de Clément ; analyse limitée à la possession ou au match ; traitement de nuit ; configuration recommandée communiquée au club |
| R-09 | **Ampleur du projet** pour une personne à temps partiel, accrue par le passage à la diffusion et par les obligations d'éditeur | 3 | 3 | Tranche verticale, lots courts, jalons de décision, appui sur les skills Claude (section 15), report assumé des fonctions secondaires |
| R-07 | **RGPD et droit à l'image**, y compris pour l'usage promotionnel du produit | 2 | 3 | 8.6 (ENF-49 à ENF-53) ; démonstrations sur vidéos dont les droits sont acquis |
| R-13 | **Outils commerciaux** couvrant déjà le besoin : Sqvad propose codage vidéo, statistiques avancées et scouting pour 89 à 399 € par an ; le club en utilise peut-être déjà un | 3 | 2 | Annexe D ; différenciation sur la reconnaissance automatique et les données spatiales ; gain de temps à mesurer et à démontrer ; essai de Sqvad avant J1b |
| R-10 | **Maintenance sur deux systèmes** (vues web, signatures, codecs) | 2 | 2 | Intégration continue en matrice ; copie de travail H.264 ; tests bout en bout automatisés |
| R-11 | **Volumétrie vidéo** (≈ 7 Go par match diffusé en 1080p ; plus de 1 To par saison avec les entraînements en phase 4) | 2 | 2 | Stockage externe ou NAS, conservation, réencodage d'archivage |
| R-15 | **Faux positifs d'antivirus** sur le moteur empaqueté | 2 | 1 | Signature dès la phase 1, mode `--onedir` si nécessaire, déclaration auprès des éditeurs |
| R-16 | **Export ONNX** difficile pour certains modèles | 2 | 2 | Vérifier l'export dès le choix du modèle ; garder des alternatives |
| R-18 | **Changement de réalisation du diffuseur** (habillage, position du bandeau, angles) qui dégrade la reconnaissance | 2 | 1 | Profils de diffuseur paramétrables (EF-M04-12) ; tests de non-régression sur plusieurs matchs |
| R-12 | **Fluidité de lecture** sur Mac réel non mesurée | 1 | 2 | Test sur le poste de Clément en début de phase 1 |

---

## 14. Hypothèses, points ouverts et questions

### 14.1 Registre des hypothèses

| Réf. | Hypothèse | Impact si elle est fausse |
|---|---|---|
| H-01 | Premier utilisateur au club : un adjoint ou un analyste ; Clément joue ce rôle d'ici là | Si c'est le coach : priorité aux vues de synthèse et aux rapports |
| H-02 | Une bibliothèque locale par poste ; partage par export / import | Si plusieurs analystes travaillent en parallèle : synchronisation à avancer, identifiants globaux dès la phase 2 |
| H-03 | Français en version 1, anglais probable pour la vente | Coût faible si les textes sont externalisés dès la phase 1 |
| H-04 | Hors ligne obligatoire | Peu d'impact |
| H-05 | Diffusion 1080p, 25 ou 50 img/s | Une diffusion en 720p dégrade la lecture des numéros et la détection du ballon |
| H-06 | Postes du club inconnus ; fonctionnement sans GPU requis | Si le club dispose d'un GPU NVIDIA : traitements plus rapides, profils plus lourds possibles |
| H-07 | Pas d'usage au banc en version 1 | Mode serveur local et interface tactile à avancer |
| H-08 | Des mineurs peuvent apparaître | Dispositif RGPD allégé sinon |
| H-09 | Environ 34 journées de saison régulière | Ajustement de la volumétrie uniquement |
| H-10 | Bandeau de score lisible par OCR sur la diffusion | Sinon, repères manuels pour le temps de jeu et validation manuelle des tirs réussis |

### 14.2 Points ouverts du cadrage, statut au 12 décembre 2026

| Point ouvert | Statut | Où il est traité |
|---|---|---|
| Accès au staff et au club | **Répondu** : staff non informé, présentation à préparer | J1b, R-02 |
| Caméra fixe existante | **Répondu** : aucune ; diffusion en priorité | D-08, phase 4 |
| Cadre du projet | **Répondu** : produit propriétaire destiné à la vente ; contrat de travail encore à vérifier | D-16, R-14, Q-04 |
| Premier cas d'usage | **Répondu** : possession finie par un tir | D-17, 5.3 |
| Postes | **Partiellement répondu** : poste de Clément pour le développement, déploiement multi-postes | H-06, ENF-47 |
| Licences (AGPL, YOLO Ultralytics, FFmpeg) | **Décision proposée** D-14 | 9.8 |
| Droits LNB TV | **Partiellement répondu** : capture d'écran pour le développement, droits de récupération ou caméra fixe à terme ; conditions d'utilisation à lire | 5.5, R-08, Q-10b |
| RGPD | Ouvert : cadre d'éditeur proposé | 8.6 |
| Tablette au banc | Hypothèse H-07 | 9.9, Q-07 |
| Multi-utilisateurs | Hypothèse H-02 | 9.9, Q-06 |
| Benchmark des solutions du marché | **Sqvad étudié** sur son site (annexe D) ; essai réel et autres outils à faire | 5.6, annexe D, R-13 |

### 14.3 Questions à Clément

**Questions désormais bloquantes** :

| Réf. | Question | Pourquoi elle bloque |
|---|---|---|
| Q-14 | Valides-tu la **décision D-14** : pas de YOLO d'Ultralytics ni d'autre composant AGPL / GPL dans le produit, au profit d'une pile sous licence permissive (avec une comparaison interne à Ultralytics pour mesurer l'écart) ? | Conditionne le choix du détecteur du lot L1.4 |

**Questions importantes mais non bloquantes** (le document avance sous hypothèse) :

| Réf. | Question | Hypothèse retenue en attendant |
|---|---|---|
| Q-10b | As-tu pu lire les **conditions d'utilisation de LNB TV** sur l'enregistrement et l'usage ? | Section 5.5 : capture d'écran pour le développement, à ton arbitrage |
| Q-04 | As-tu vérifié la compatibilité avec ton **contrat de travail** (exclusivité, propriété des créations), et sous quelle **structure** comptes-tu vendre le produit ? | À trancher avant la présentation au club |
| Q-08 | Acceptes-tu d'engager dès la phase 1 les **coûts de signature** (programme développeur Apple, signature de code Windows) ? | Oui, prévu au lot L1.1 |
| Q-06 | « Duplicable sur plusieurs postes » : s'agit-il seulement d'installer le produit sur plusieurs postes, ou de **travailler à plusieurs sur la même bibliothèque** ? | H-02 : installation multi-postes, bibliothèque par poste |
| Q-15 | Valides-tu la **définition opérationnelle** de la fiche de possession et son critère de succès (5.3) ? | Retenue telle quelle |
| Q-16 | Valides-tu le jalon **J1b de présentation au club** après la phase 1 ? | Retenu |
| Q-07 | Un usage **au banc ou sur tablette** pendant les matchs est-il souhaité ? | H-07 : non en version 1 |
| Q-11 | Faut-il supporter les **Mac Intel** ? | Non (Apple Silicon uniquement) |
| Q-12 | Combien de **saisons d'historique** et quelle durée de conservation ? | 5 saisons de données |
| Q-13 | Le club dispose-t-il de la **feuille de match électronique** ou d'actions jeu par jeu officielles exploitables ? | À vérifier lors de la présentation |
| Q-17 | Quel est ton poste de développement (Mac ou PC, GPU) ? | Mesure de performance faite sur ce poste en L1.1 |

---

## 15. Méthode de développement assistée par les skills Claude

Clément souhaite que le développement s'appuie au maximum sur les **skills** disponibles dans Claude (D-18). Une skill est un ensemble d'instructions spécialisées que Claude charge pour une tâche donnée (revue de code, conception d'interface, stratégie de test, etc.). Le tableau ci-dessous associe chaque activité du projet aux skills disponibles à la date de rédaction ; la liste évolue et sera revue à chaque phase.

| Activité | Skills mobilisées | Usage dans le projet |
|---|---|---|
| Planification d'un lot | `claude-mem:make-plan`, `product-management:write-spec`, `product-management:sprint-planning` | Découper chaque lot en tâches, préciser les spécifications détaillées d'un écran ou d'une fonction |
| Décisions d'architecture | `engineering:architecture`, `engineering:system-design` | Registre des décisions (ADR) dans `docs/adr/` : choix du détecteur, format des données, mécanisme de mise à jour |
| Exécution d'un plan | `claude-mem:do` | Réalisation par étapes d'un plan validé |
| Interface et ergonomie | `frontend-design`, `anthropic-skills:frontend-design`, `design:ux-copy`, `design:design-critique`, `design:accessibility-review` | Écrans du lecteur, de la validation, des tableaux de bord ; textes de l'interface ; contrôle d'accessibilité |
| Maquettes à faire valider | `artifact-design` (artefacts) | Maquettes interactives des écrans avant développement, partageables avec le club |
| Visualisations | `dataviz`, `data:create-viz`, `data:build-dashboard` | Cartes de tirs, réseaux de passes, graphiques des tableaux de bord, palette cohérente en thème clair et sombre |
| Calculs statistiques | `data:statistical-analysis`, `data:sql-queries`, `data:validate-data` | Catalogue des indicateurs (annexe B) en SQL DuckDB, validation des résultats, analyse des mesures de qualité |
| Stratégie de test | `engineering:testing-strategy`, `webapp-testing`, `anthropic-skills:webapp-testing` | Plans de test par lot, tests de l'interface pilotée par navigateur |
| Revue et qualité du code | `code-review`, `simplify`, `engineering:code-review`, `engineering:tech-debt` | Revue systématique de chaque pull request avant fusion |
| Sécurité | `security-review` | Revue de sécurité du moteur local, du mode serveur, de la mise à jour |
| Débogage | `engineering:debug` | Défaillances de l'intégration continue, de la synchronisation, des modèles |
| Livraison | `engineering:deploy-checklist`, `claude-mem:babysit` | Liste de contrôle avant publication ; suivi des pull requests jusqu'à la fusion |
| Documentation | `engineering:documentation`, `anthropic-skills:docx`, `anthropic-skills:pdf` | Guide utilisateur, guide d'installation, documentation de conformité, rapports PDF |
| Conformité (sans valeur d'avis juridique) | `legal:compliance-check`, `legal:legal-risk-assessment`, `legal:review-contract` | Analyse des conditions d'utilisation du diffuseur, des licences, du RGPD, relecture du contrat de licence utilisateur |
| Préparation commerciale | `marketing:competitive-brief`, `product-management:competitive-brief`, `sales:create-an-asset`, `anthropic-skills:pptx` | Benchmark du marché, présentation au club (J1b), proposition de pilote |
| Suivi du projet | `operations:status-report`, `operations:risk-assessment` | Point d'avancement à chaque jalon, mise à jour du registre des risques |

**Limites à garder en tête** : les skills accélèrent la production et la revue, mais elles ne remplacent ni la **mesure sur des données réelles**, ni la **validation juridique** par un professionnel, ni le **retour du staff**. Les skills juridiques produisent une analyse de travail, pas un avis juridique.

---

## 16. Glossaire

| Terme | Définition |
|---|---|
| **Calque** | Dessin superposé à la vidéo (joueurs, trajectoires, zones), synchronisé à l'image près |
| **Caméra fixe** | Caméra immobile couvrant tout le terrain ; une seule calibration suffit par installation |
| **Calibration** | Établissement de la correspondance entre pixels et coordonnées réelles du terrain (homographie) |
| **Clip** | Extrait vidéo défini par une image de début et une image de fin, sans recopie |
| **Codage (tagging)** | Saisie manuelle des événements de jeu en regardant la vidéo |
| **Copie de travail** | Version de la vidéo réencodée pour être lisible et navigable sur tous les systèmes |
| **Diffusion** | Vidéo télévisée ou de streaming, avec mouvements de caméra, gros plans et ralentis |
| **Homographie** | Transformation mathématique projetant un plan (le sol) d'une image vers un autre plan (le terrain vu de dessus) |
| **HOTA, IDF1** | Métriques standard de qualité du suivi multi-objets |
| **ONNX / ONNX Runtime** | Format standard de modèle et moteur d'inférence multi-plateforme |
| **Piste** | Suite des détections d'un même individu au fil des images, avec un identifiant stable |
| **Possession** | Période pendant laquelle une équipe contrôle le ballon, jusqu'à un tir, une perte ou une faute |
| **Rejeu** | Animation d'une possession sur le terrain 2D à partir des positions |
| **Sidecar** | Exécutable auxiliaire embarqué et lancé par l'application (ici, le moteur Python) |
| **Validation assistée** | Confirmation ou correction humaine des propositions de la machine |
| **Vue tactique 2D** | Représentation du terrain vu de dessus avec les positions des joueurs |

---

## Annexe A — Ontologie des événements de jeu

Version 0.1, à compléter avec le vocabulaire du staff.

### A.1 Événements de la feuille de statistiques (comparables aux statistiques officielles)

| Type | Attributs obligatoires | Attributs facultatifs | Détection automatique visée |
|---|---|---|---|
| `tir` | équipe, tireur, position (x, y), valeur (2 ou 3), résultat (réussi, manqué, contré) | type (lay-up, dunk, tir en suspension, tir après dribble, catch and shoot, tir à mi-distance, tir dans la raquette), main, contesté, défenseur le plus proche, passeur décisif, deuxième chance, contre-attaque | Oui (phase 1 pour une possession, 2 pour un match), résultat validé par un humain |
| `lancer_franc` | équipe, tireur, résultat, numéro de la tentative (1/2, 2/2, 1/3…) | faute associée | Non (codage ; éventuellement par contexte) |
| `rebond` | équipe, joueur, nature (offensif, défensif) | position, rebond d'équipe | Assistée (phase 2) |
| `passe` | équipe, passeur, receveur, réussite | type (directe, à terre, lobée), distance, sous pression | Oui (phase 4) |
| `passe_decisive` | passeur, tir associé | — | Déduite (passe suivie d'un tir réussi dans un délai court) |
| `perte_balle` | équipe, joueur | type (mauvaise passe, marcher, reprise de dribble, sortie, 3 s, 8 s, 24 s, passage en zone arrière, passage en force) | Partielle (changement de possession sans tir) |
| `interception` | équipe, joueur, perte associée | position | Partielle |
| `contre` | équipe, joueur, tir associé | — | Assistée |
| `faute` | équipe, joueur, type (personnelle, technique, antisportive, disqualifiante, offensive), lancers accordés | joueur victime | Non (codage) |
| `faute_provoquee` | joueur | — | Non (codage) |
| `remplacement` | équipe, entrant, sortant | — | Non (codage) ; reconstitution des cinq en jeu |
| `temps_mort` | équipe | — | Non (codage) |
| `debut_periode`, `fin_periode` | numéro de période | — | Non (repère manuel) ; sert à l'alignement du temps de jeu |
| `entre_deux`, `possession_alternee` | équipe gagnante | — | Non |

### A.2 Séquences et événements tactiques

| Type | Attributs | Détection automatique visée |
|---|---|---|
| `possession` | équipe, début, fin, issue (panier, tir manqué, perte, faute subie, fin de période), type (attaque placée, transition, contre-attaque, remise en jeu, rebond offensif), système joué | Oui (phase 1) pour les bornes ; type et système assistés |
| `ecran` | poseur, bénéficiaire, position, type (porteur, non porteur) | Exploratoire (phase 3) |
| `pick_and_roll` | porteur, poseur, défenseurs, couverture défensive (passage devant, derrière, changement, prise à deux), issue | Exploratoire (phase 3) |
| `isolation`, `poste_bas`, `hand_off`, `coupe` | joueurs concernés, issue | Exploratoire |
| `systeme` | nom du système (référentiel du coach), issue | Codage, puis assistance par similarité |
| `defense` | type (individuelle, zone 2-3, zone 3-2, presse), changement | Exploratoire |
| `constat` | règle, valeurs mesurées, message | Oui (règles de coaching, phase 3) |

### A.3 Événements d'entraînement

| Type | Attributs |
|---|---|
| `exercice` | nom, groupes, début, fin |
| `repetition` | exercice, numéro, issue |
| `tir_exercice` | tireur, position, résultat (exercices de tir) |

---

## Annexe B — Catalogue des indicateurs statistiques

Les définitions reprennent la section 7 du cadrage, corrigée et portée en SQL. Abréviations : FGM / FGA = tirs réussis / tentés (hors lancers francs), 3PM / 3PA = tirs à 3 points, FTM / FTA = lancers francs, OREB / DREB = rebonds offensifs / défensifs, TOV = pertes de balle.

| Indicateur | Définition | Données requises |
|---|---|---|
| Pourcentage aux tirs (FG%) | FGM / FGA | Feuille de stats |
| Pourcentage à 3 points | 3PM / 3PA | Feuille de stats |
| Pourcentage effectif (eFG%) | (FGM + 0,5 × 3PM) / FGA | Feuille de stats |
| Pourcentage réel (TS%) | Points / (2 × (FGA + 0,44 × FTA)) | Feuille de stats |
| Possessions estimées | FGA + 0,44 × FTA − OREB + TOV | Feuille de stats |
| Possessions observées | Nombre de possessions segmentées | Vision ou codage |
| Rythme | Possessions par 40 minutes | Possessions + temps de jeu |
| Efficacité offensive (ORtg) | 100 × points marqués / possessions | Possessions |
| Efficacité défensive (DRtg) | 100 × points encaissés / possessions adverses | Possessions |
| Taux de pertes (TOV%) | TOV / possessions | Feuille de stats |
| Taux de rebond offensif (OREB%) | OREB / (OREB + DREB adverses) | Feuille de stats |
| Taux de lancers (FTr) | FTA / FGA | Feuille de stats |
| Différentiel par cinq en jeu (+/−) | Points marqués − encaissés pendant la présence d'un cinq | Remplacements codés |
| Efficacité par zone | Tirs réussis / tentés par zone, comparée à la moyenne | Positions de tir |
| Points par possession par type | Points / possessions, par type de possession ou système | Possessions typées |
| Espacement moyen | Surface moyenne de l'enveloppe convexe des 5 attaquants en attaque placée | Suivi |
| Distance parcourue, vitesse maximale, distance à haute intensité | Calculs sur trajectoires lissées, seuils paramétrables | Suivi |
| Réseau de passes | Fréquence et réussite des passes entre chaque paire de joueurs | Passes |
| Série de victoires | Nombre de victoires consécutives en cours et maximal | Résultats ordonnés |

---

## Annexe C — Traçabilité avec le document de cadrage

| Section du cadrage | Reprise dans ce document |
|---|---|
| 1. Contexte et objectif | 1, 2.2, 3 |
| 2. Contexte sportif et sources | 6.14 (M14), R-08 |
| 3. Stratégies d'acquisition | 5.2, 6.14, 6.7 (codage manuel = option B outillée), R-01 |
| 4. Pipeline de vision | 6.5 (M05), 9.5 |
| 5. Stack | 2.1 (D-04 à D-06), 9 |
| 6. Modèle de données | 7, 10 |
| 7. Mesures statistiques | Annexe B, 9.7 |
| 8. Pages de tableau de bord | 6.8 (M08) |
| 9. Rejeu | 6.9 (M09) |
| 10. Faisabilité | 3.3, 12, 13 |
| 11. Corrections | 8.2 (volumétrie), D-13, RG-07, 6.5 |
| 12. Volet 2 (application staff) | Ensemble du document ; 12.6 → section 6 ; 12.8 → 8.6 et 9.8 ; 12.11 → 1.4, 5.3, R-09, R-13 |
| 13. Plan initial | Remplacé par 11 |
| 14 et 12.12. Questions ouvertes | 14 |
| 15. Prochaines actions | 11.8, 14.3 |
| 16. Architecture desktop (référence) | 2.1, 8, 9, 11 |

---

## Annexe D — Comparaison fonctionnelle avec Sqvad

**Source** : site public sqvad.fr, pages lues le 12 décembre 2026 : accueil, `/tarifs`, `/produit/video`, `/privacy.html`, `/assistance` (questions seulement). Non lues : conditions d'utilisation, tutoriels, pages performance, club et santé. Les informations ci-dessous reflètent **ce que le site annonce**, pas un test du produit. Un essai gratuit de 30 jours étant proposé, un **test réel** est recommandé avant la présentation au club (J1b).

### D.1 Profil de Sqvad

| Élément | Ce que le site annonce |
|---|---|
| Nature | « Le logiciel de statistiques et d'analyse vidéo » pour le basket ; produit commercial français |
| Cibles | Clubs amateurs et semi-professionnels, coachs, staff, analystes, joueurs, familles ; références FFBB, FIBA |
| Plateformes | iPhone et iPad, Android, macOS (Intel et Apple Silicon), navigateur ; Windows « en préparation » |
| Hébergement | Cloud (Google Firebase, région Belgique) ; la vidéo est décrite comme restant sur la machine, sans que le stockage soit précisé |
| Tarifs | Essai 30 jours ; Coach 89 € par an (sans vidéo) ; Performance 199 € par an (vidéo, scouting) ; Club 399 € par an (3 équipes) |
| Clients cités | Aucun nommément |

### D.2 Comparaison fonction par fonction

Légende de la colonne « Décision » : **Reprendre** (fonction attendue, à proposer au moins au même niveau), **Dépasser** (fonction reprise et enrichie par la reconnaissance automatique), **Écarter** (hors cible ou contraire aux principes du produit), **Plus tard** (après la version 1).

| Domaine | Sqvad (selon son site) | Produit de Clément (cible) | Décision | Module |
|---|---|---|---|---|
| Saisie des statistiques sur vidéo | « Mode film » : un tag crée la statistique et la séquence | Codage manuel (M07) **et** propositions automatiques à valider (M05, M06) | **Dépasser** | M07, M06 |
| Saisie en direct pendant le match | Console de saisie en direct | Hors version 1 (H-07) | **Plus tard** | — |
| Calage de l'horloge | Ancres par période | Repères par période (RG-09) **et** lecture automatique du bandeau de score (EF-M04-07) | **Dépasser** | M04, M07 |
| Lien statistique → clips | Oui | Oui, pour tout indicateur (EF-M08-03) | **Reprendre** | M08 |
| Bibliothèque de séquences | Filtrable par joueur, action, période | Idem, plus filtres spatiaux (zone du terrain) et tactiques | **Dépasser** | M10 |
| Feuille de statistiques, play-by-play, temps de jeu, +/− | Oui | Oui | **Reprendre** | M08 |
| Évaluation FIBA, Four Factors, OER / DER / NET, possessions | Oui | Oui (annexe B, à compléter par l'évaluation FIBA) | **Reprendre** | M08 |
| Compositions et On/Off | Oui | Oui (cinq en jeu) | **Reprendre** | M08 |
| Connexions passeur-marqueur | Oui | Oui, et **réseau de passes complet** (toutes les passes, pas seulement les passes décisives) | **Dépasser** | M08, M09 |
| Carte de tirs | Oui (position saisie) | Position **mesurée** automatiquement, avec contexte (défenseur le plus proche, type de tir) | **Dépasser** | M05, M08 |
| Positions de tous les joueurs, rejeu 2D, espacement | Non mentionné | Oui (cœur de la différenciation) | **Différenciation** | M05, M09 |
| Reconnaissance automatique (joueurs, ballon, tirs, passes) | Non mentionnée | Oui, avec validation assistée | **Différenciation** | M05, M06 |
| Scouting adverse | Oui (formule Performance), stats adverses saisies en mode film, import des feuilles FFBB adverses | Analyse automatisée des vidéos adverses, profils d'équipe et de joueurs, face-à-face (M11) | **Dépasser** | M11 |
| Comparateur, face-à-face | Oui | Oui (EF-M11-06) | **Reprendre** | M11 |
| Éditeur de systèmes de jeu (playbook) | Oui | Référentiel des systèmes (EF-M02-08), à étendre en **éditeur graphique** relié aux systèmes détectés | **Reprendre**, priorité S | M02, M12 |
| Règles de coaching explicables | Non mentionné | Oui (M12) | **Différenciation** | M12 |
| Exports CSV, PDF, MP4, JSON | Oui | Oui (M13, M10) | **Reprendre** | M10, M13 |
| Partage aux joueurs | Séquences partagées | Exports de playlists, filigrane (EF-M10-07) | **Reprendre** | M10 |
| Lien public du score en direct pour les familles | Oui | Hors cible (staff professionnel, confidentialité) | **Écarter** | — |
| Synchronisation FFBB, import des feuilles de match FFBB | Oui | Import CSV et données publiques (M14) ; pour le niveau LNB, données de la ligue à étudier ; FFBB utile seulement si le produit vise un jour les clubs amateurs, hors cible actuelle (D-21) | **Plus tard** | M14 |
| Gestion de club : convocations, annonces, appel, calendrier | Oui | Hors cœur du produit ; outils dédiés existants | **Écarter** | — |
| Charge d'entraînement (sRPE, ACWR), bien-être | Oui | Charge mesurée par la vidéo en caméra fixe (phase 4) ; questionnaires de bien-être hors cible | **Plus tard** (physique mesurée) / **Écarter** (questionnaires) | M08 |
| Infirmerie | Oui | **Données de santé** : exclues (5.2) | **Écarter** | — |
| Applications mobiles (iOS, Android) | Oui | Desktop macOS et Windows ; tablette via mode serveur local (option phase 5) | **Plus tard** | 9.9 |
| Hébergement cloud et synchronisation | Firebase (UE) | **Local d'abord** (D-07), synchronisation optionnelle | **Écarter** par défaut | 9.9 |
| Multi-équipes et multi-administrateurs | Formule Club (3 équipes) | Toutes les équipes de la compétition (D-19) ; profils locaux | **Dépasser** | M11, M15 |
| Essai gratuit, formules annuelles | Oui | Pas de modèle de prix à ce stade (D-21) | **Plus tard** | 5.4 |

### D.3 Enseignements

1. **Le socle attendu est connu** : un staff habitué à un outil comme Sqvad s'attend au minimum au codage sur vidéo avec lien clip, aux indicateurs avancés, aux compositions, au scouting et aux exports. Ces fonctions sont prévues aux phases 2 et 3 ; elles doivent atteindre le même niveau d'ergonomie (saisie rapide au clavier ou au toucher).
2. **La différenciation est réelle mais concentrée sur la vision** : données spatiales, rejeu 2D, automatisation de la saisie et de l'analyse des adversaires. Le jalon J1 mesure précisément si cette différenciation est atteignable.
3. **Le prix de référence est bas** (89 à 399 € par an). Un produit plus cher doit le justifier par un **gain de temps mesuré** et par des analyses impossibles à saisir à la main. Le niveau professionnel (LNB) est plus tolérant au prix que le niveau amateur, mais exige plus de qualité.
4. **Ce qu'il ne faut pas copier** : la gestion de club, les données de santé, le cloud par défaut et le lien public, qui éloigneraient le produit de son cœur et de ses principes de confidentialité.
5. **À vérifier par un essai** : la qualité réelle du mode film, la gestion des fichiers vidéo, le scouting, et la manière dont Sqvad traite les vidéos de diffusion.
