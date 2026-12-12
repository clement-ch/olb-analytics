# Spécification fonctionnelle et technique générale

**Application d'analyse vidéo et statistique du jeu — Orléans Loiret Basket (OLB)**

| Élément | Valeur |
|---|---|
| Version | 0.1 — brouillon soumis à revue |
| Date | 12 décembre 2026 |
| Auteur | Claude, pour Clément (porteur du projet) |
| Statut | À relire et valider par Clément ; les hypothèses marquées **H-xx** et les questions **Q-xx** attendent une confirmation |
| Documents de référence | Document de cadrage `OLB_Projet_Dashboard_Analytics_Basket.md` (16 sections, la section 16 faisant référence) ; note de synthèse du spike `docs/NOTE_SYNTHESE.md` ; procédure de test `docs/PROCEDURE_TEST.md` |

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
15. [Glossaire](#15-glossaire)
- [Annexe A — Ontologie des événements de jeu](#annexe-a--ontologie-des-événements-de-jeu)
- [Annexe B — Catalogue des indicateurs statistiques](#annexe-b--catalogue-des-indicateurs-statistiques)
- [Annexe C — Traçabilité avec le document de cadrage](#annexe-c--traçabilité-avec-le-document-de-cadrage)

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

Une **application unique, installée sur les postes du staff (macOS et Windows), qui transforme une vidéo filmée en caméra fixe en données de jeu fiables** (positions, possessions, tirs, passes), **validées rapidement par un humain**, et qui les restitue **sous forme de statistiques, de vues tactiques, de rejeux et de clips toujours reliés à l'image vidéo correspondante**.

### 1.2 La chaîne de valeur

```
 Captation          Ingestion        Reconnaissance        Validation         Données de jeu        Restitution
 (caméra fixe,  ->  (bibliothèque, -> (calibration,     ->  (humain dans   ->  (possessions,     ->  (tableaux de bord,
  diffusion)         copie de          détection, suivi,     la boucle,          tirs, passes,         rejeu 2D, clips,
                     travail H.264)    équipes, ballon,      corrections         positions, stats)     scouting, rapports)
                                       événements)           tracées)
                                                                 |
                                                                 +--> données étiquetées --> amélioration des modèles
```

Le point clé, déjà identifié dans le cadrage (section 10) : **la question n'est pas « la machine sait-elle tout reconnaître ? » mais « combien de temps humain faut-il pour obtenir des données exploitables ? »**. L'application est donc conçue autour de la **validation assistée** : la machine propose, l'humain confirme ou corrige en quelques secondes, et chaque correction améliore les modèles.

### 1.3 Ce que le staff peut faire à l'issue de chaque phase

| Phase | Ce qui est livré | Ce que le staff peut faire concrètement |
|---|---|---|
| **0 — Spike** (livré) | Socle Tauri + moteur Python + lecteur avec calque synchronisé | Rien encore : c'est une preuve technique (installation sans Python, calque exact image par image sur macOS et Windows) |
| **1 — POC vision** | Import d'une vidéo, calibration du terrain, suivi des joueurs, équipes, vue tactique 2D, vidéo annotée | Voir un exercice d'entraînement ou une séquence de match **avec les joueurs suivis et placés sur un terrain 2D** ; obtenir des distances parcourues et des cartes d'occupation |
| **2 — Statistiques et bibliothèque** | Référentiels (saisons, effectif, matchs), import des données publiques, tableaux de bord, **codage manuel des événements** (proposé, voir 1.4) | Consulter les **indicateurs de match, de joueur et de saison** dans l'application ; coder les faits de jeu à la main en regardant la vidéo ; cliquer sur un indicateur pour voir les actions correspondantes |
| **3 — Ballon, possessions, tirs** | Détection du ballon, segmentation en possessions, position et résultat des tirs, validation assistée | Obtenir **la carte de tirs d'un match avec chaque tir relié à son clip**, après une validation de l'ordre de quelques dizaines de minutes (cible à mesurer) |
| **4 — Passes, schémas, rejeu** | Passes, réseaux de passes, détection de schémas simples, règles de coaching, rejeu animé, rapports | **Rejouer une possession** sur le terrain 2D, voir les réseaux de passes, recevoir des constats automatiques fondés sur les règles du coach, produire un rapport post-match |
| **5 — Scouting et industrialisation** | Vidéos adverses, calibration par image, installateurs signés, mises à jour, rôles, conformité | **Préparer un adversaire** à partir de ses vidéos ; utiliser l'application au quotidien sur plusieurs postes, avec mises à jour automatiques |

### 1.4 Trois propositions structurantes de ce document

Ces propositions découlent de l'analyse et **ne sont pas encore validées** ; elles sont signalées pour être challengées.

1. **Introduire le codage manuel des événements dès la phase 2** (module M07). C'est la pratique de référence des analystes vidéo (outils du marché de type « tagging ») et c'est un **filet de sécurité** : l'application apporte de la valeur au staff même si la détection automatique du ballon et des tirs reste imparfaite. Le même modèle d'événements sert au codage manuel et à la reconnaissance automatique ; les événements codés à la main deviennent en outre des **données d'entraînement et de mesure** pour les phases 3 et 4.
2. **Séparer strictement les résultats de la machine et les corrections humaines** (couches « analyse » et « validation », section 7.4). Relancer une analyse avec un meilleur modèle ne doit jamais effacer les corrections déjà faites.
3. **Privilégier des modèles et des bibliothèques sous licence permissive** (Apache-2.0, MIT, BSD) pour tout ce qui est distribué dans l'installateur, et réserver les composants AGPL (YOLO d'Ultralytics notamment) à l'expérimentation non distribuée, tant que la question de la licence n'est pas tranchée (section 9.8).

---

## 2. Miroir de compréhension

Cette section répond directement à la question « as-tu tous les éléments de compréhension du projet ? ». Elle distingue quatre niveaux de certitude.

### 2.1 Ce qui est décidé (et ne sera pas rouvert sans raison forte)

| Réf. | Décision | Source |
|---|---|---|
| D-01 | Application **unique** : lecture vidéo, reconnaissance, validation, statistiques, scouting et rapports dans le même outil | Cadrage 12.1 et 16.1 |
| D-02 | **Installable sur macOS et Windows**, sans prérequis technique (ni Python ni ligne de commande) | Cadrage 16.1 |
| D-03 | **Power BI abandonné** ; Supabase seulement en option de synchronisation | Cadrage 16.1, 16.4 |
| D-04 | Socle **Tauri 2** (Electron en repli), interface **React 19 + TypeScript + Vite**, graphiques **ECharts / D3**, calque et rejeu **PixiJS / Canvas** | Cadrage 16.3, spike |
| D-05 | Moteur **Python** (FastAPI, ONNX Runtime) empaqueté en **sidecar PyInstaller**, à l'écoute sur 127.0.0.1 avec jeton de session | Cadrage 16.4, spike |
| D-06 | **SQLite** pour les données transactionnelles, **Parquet + DuckDB** pour l'analytique (positions, événements) | Cadrage 16.5 |
| D-07 | **Local d'abord** : aucune donnée ne quitte le poste par défaut | Cadrage 16.4, 16.9 |
| D-08 | Priorité à la **caméra fixe** : entraînements, puis matchs à domicile ; le scouting sur vidéos de diffusion vient en dernier | Cadrage 12.5 |
| D-09 | NitoMatch (AGPL-3.0) est une **référence d'architecture uniquement** : aucun code n'est repris | Cadrage 12.3, 12.8 |
| D-10 | Synchronisation du calque par `requestVideoFrameCallback`, image *n* = `floor(mediaTime × fps + 0,01)`, positionnement à `(n + 0,5) / fps` ; exactitude mesurée à 100 % sur macOS (WebKit) et Windows (WebView2) | Spike, note de synthèse 4.4 |
| D-11 | **Tauri retenu** à l'issue du spike (règle de décision atteinte) | Spike |
| D-12 | Intégration continue GitHub Actions en matrice **macOS arm64 + Windows x64**, avec contrôle des licences (`pip-licenses --fail-on`) | Spike |
| D-13 | Terrain de référence **FIBA 28 × 15 m** | Cadrage 11.4 |

### 2.2 Ce qui est compris (interprétation du besoin, sans ambiguïté majeure)

- Le projet est **personnel** à ce stade, porté par Clément, distinct de la plateforme bénévoles de l'OLB ; il vise à terme un usage **par le staff sportif** de l'OLB (LNB Élite 2, salle CO'Met Arena).
- La finalité est l'**aide à la décision sportive** : améliorer le jeu de l'équipe, suivre la progression individuelle, préparer les adversaires. La communication publique n'est pas l'objectif premier.
- L'**avantage concurrentiel** ne vient pas des modèles (accessibles à tous) mais de la captation systématique, de l'intégration au travail du staff, de la boucle de validation et de la rapidité de restitution (cadrage 12.11).
- Le **lien systématique entre une donnée et son image vidéo** est la valeur différenciante par rapport à un tableau de bord classique : tout chiffre doit pouvoir être « ouvert » en clips.
- Le principe directeur est « **mesurer avant d'investir** » : chaque phase se termine par une mesure de qualité qui conditionne la suivante.

### 2.3 Ce qui est supposé (hypothèses de rédaction)

Les hypothèses ci-dessous permettent de rédiger sans attendre. Chacune est reprise en section 14 avec son impact si elle se révèle fausse.

| Réf. | Hypothèse |
|---|---|
| H-01 | Le premier utilisateur réel est **un analyste vidéo ou un entraîneur adjoint** sur un seul poste ; les autres membres du staff consultent ensuite |
| H-02 | La version 1 est **mono-poste** (une bibliothèque locale par poste) ; le partage entre postes passe par export / import, puis par une synchronisation optionnelle en phase 5 |
| H-03 | L'interface est **en français uniquement** en version 1, mais les textes sont externalisés pour permettre l'anglais (joueurs et entraîneurs étrangers) |
| H-04 | Le **fonctionnement hors ligne est obligatoire** pour tout le cœur de l'application ; seuls l'import de données publiques, la mise à jour et le téléchargement des modèles nécessitent Internet |
| H-05 | La vidéo de caméra fixe est en **1080p, H.264, 25 ou 50 images/s**, une seule caméra couvrant tout le terrain ; la configuration à deux caméras (une par demi-terrain) est traitée plus tard |
| H-06 | Le traitement lourd s'exécute sur **un poste Windows équipé d'un GPU NVIDIA** ; les Mac (Apple Silicon) servent à la consultation et à la validation, et peuvent traiter plus lentement (CoreML) |
| H-07 | Il n'y a **pas d'usage au banc pendant les matchs** en version 1 ; le mode serveur local pour tablette est une option de phase 5 |
| H-08 | Les **joueurs mineurs** peuvent apparaître (centre de formation, entraînements communs) ; le dispositif RGPD doit le prévoir dès la phase 1 |
| H-09 | La saison régulière d'Élite 2 compte de l'ordre de **34 journées, soit environ 17 matchs à domicile**, auxquels s'ajoutent d'éventuels matchs de phase finale ou de coupe (à vérifier) |
| H-10 | Le **chronomètre officiel** et le score ne sont pas lisibles de façon fiable sur une vidéo de caméra fixe ; l'alignement sur le temps de jeu se fait par repères manuels (début et fin de période) ou par import d'une feuille de match |

### 2.4 Ce qui est inconnu (zones d'ombre franches)

Ces points ne peuvent pas être comblés par une hypothèse raisonnable : ils dépendent du club ou de choix personnels de Clément. Ils sont détaillés en section 14.3.

1. **L'accès au club** : le staff est-il informé du projet, intéressé, et qui serait le sponsor et le premier utilisateur ?
2. **L'existence d'une captation** : une caméra fixe est-elle installée à la CO'Met Arena ou au gymnase d'entraînement ? Sinon, qui filme, avec quel matériel ? **Sans vidéo réelle en caméra fixe, la phase 1 ne peut pas mesurer son critère de sortie.**
3. **Le matériel disponible** : postes du staff (macOS, Windows), GPU, capacité de stockage.
4. **Le cadre du projet** : démonstrateur personnel ou outil destiné au club, et sous quel cadre contractuel. Ce choix conditionne les licences acceptables, la signature des installateurs et les obligations RGPD.
5. **Le premier cas d'usage** à fort impact pour le coach, que le cadrage recommande de choisir avant de s'éparpiller.
6. **Le budget** acceptable pour les coûts récurrents (compte développeur Apple, certificat de signature Windows, éventuelle licence commerciale de modèle, stockage).
7. **Les droits sur les vidéos adverses** (LNB TV, échanges entre clubs) pour le scouting.
8. La **philosophie de jeu du coach** (vocabulaire des systèmes, règles tactiques), indispensable aux règles de coaching et à la nomenclature des schémas.

---

## 3. Vision, objectifs et indicateurs de succès

### 3.1 Énoncé de vision

> Pour le staff sportif de l'Orléans Loiret Basket, qui doit analyser ses matchs, ses entraînements et ses adversaires avec des moyens humains limités, l'application OLB Analytics est un **outil d'analyse vidéo et statistique local et unique** qui **transforme la vidéo en données de jeu fiables et reliées à l'image**. Contrairement aux statistiques publiques (agrégées, sans lien vidéo) et aux outils de codage manuel (chronophages), elle **automatise l'essentiel de la reconnaissance**, laisse l'humain **valider en quelques secondes**, et restitue l'information dans le **vocabulaire et selon les règles du coach**.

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
| Temps de validation d'un match à domicile (tirs et possessions) | Chronomètre sur 3 matchs | ≤ 45 min pour un match de 40 min de jeu effectif |
| Placement des joueurs (caméra fixe) | Proportion de joueurs placés à moins de 1 m de leur position réelle, sur un échantillon étiqueté | ≥ 90 % |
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

| Réf. | Cas d'usage | Acteur | Phase | Priorité |
|---|---|---|---|---|
| UC-01 | Importer une vidéo d'entraînement ou de match et la rattacher à une séance ou à un match | Analyste | 1 | M |
| UC-02 | Calibrer le terrain (4 coins ou plus) et vérifier la projection sur la vue 2D | Analyste | 1 | M |
| UC-03 | Lancer l'analyse automatique et suivre sa progression | Analyste | 1 | M |
| UC-04 | Visualiser la vidéo avec le calque des joueurs et la vue tactique 2D synchronisée | Tous | 1 | M |
| UC-05 | Corriger une identité de joueur sur une piste entière en une action | Analyste | 1 | M |
| UC-06 | Consulter les distances parcourues et l'occupation du terrain par joueur pour une séance | Préparateur physique | 1–2 | S |
| UC-07 | Consulter le tableau de bord d'un match et cliquer sur un indicateur pour voir les clips correspondants | Coach, adjoints | 2 | M |
| UC-08 | Coder à la main les faits de jeu d'un match avec un panneau de boutons et des raccourcis | Analyste | 2 | M |
| UC-09 | Importer les statistiques publiques d'un match et les rapprocher des données vidéo | Analyste | 2 | S |
| UC-10 | Valider la liste des tirs détectés (position, résultat, tireur) en file d'attente | Analyste | 3 | M |
| UC-11 | Afficher la carte de tirs d'un joueur sur une saison avec filtres | Coach | 3 | M |
| UC-12 | Rejouer une possession sur le terrain 2D avec passes et tir | Coach, joueurs | 4 | M |
| UC-13 | Définir une règle de coaching (par exemple « espacement insuffisant ») et consulter ses occurrences | Coach, adjoints | 4 | S |
| UC-14 | Produire un rapport post-match PDF avec clips liés | Adjoints | 4 | M |
| UC-15 | Importer une vidéo de diffusion d'un adversaire et coder ses systèmes avec assistance | Adjoints | 5 | M |
| UC-16 | Produire un rapport adverse type | Adjoints | 5 | M |
| UC-17 | Créer une playlist de clips pour un joueur et l'exporter en vidéo | Adjoints | 2 | M |
| UC-18 | Sauvegarder et restaurer la bibliothèque | Administrateur | 2 | M |
| UC-19 | Mettre à jour l'application sans perte de données | Administrateur | 5 | M |

---

## 5. Périmètre et hors-périmètre

### 5.1 Dans le périmètre de la version 1 (fin de phase 5)

- Application desktop macOS (Apple Silicon ; Intel à confirmer, Q-11) et Windows 10/11 x64.
- Vidéos de **caméra fixe** (entraînements et matchs à domicile), puis vidéos de **diffusion** (adversaires) avec assistance humaine renforcée.
- Reconnaissance : terrain, joueurs, arbitres, équipes, numéros (assistés), ballon, possessions, tirs, passes, pertes de balle, rebonds (assistés), schémas simples.
- Codage manuel des événements, validation assistée, clips, playlists, rejeu 2D, tableaux de bord, scouting, règles de coaching, rapports, exports.
- Import de données publiques (statistiques de match), sous réserve des conditions d'utilisation des sites.
- Gestion locale des profils, journal des actions, sauvegarde, conservation des données, mises à jour.

### 5.2 Hors périmètre de la version 1

| Élément exclu | Raison | Évolution possible |
|---|---|---|
| Analyse **en direct** pendant le match | Contraintes de latence, de matériel et d'ergonomie au banc | Codage manuel en direct sur tablette en mode serveur local (après la version 1) |
| **Captation et enregistrement** vidéo par l'application | Le matériel de captation est hors du logiciel ; l'application importe des fichiers | Pilotage d'une caméra IP (après la version 1) |
| **Enregistrement automatisé des flux LNB TV** | Risque juridique et technique (DRM, conditions d'utilisation) | Import de fichiers obtenus légalement uniquement |
| Application **web ou mobile** grand public | Pas de besoin identifié ; contraire au principe local d'abord | Mode serveur local pour tablette (phase 5, option) |
| **Multi-utilisateurs en temps réel** sur une base partagée | Complexité de synchronisation | Synchronisation optionnelle (phase 5) |
| Données **médicales** ou de blessures | Données de santé (régime renforcé du RGPD) ; non demandé | À n'envisager qu'avec un cadre juridique dédié |
| Capteurs portés (GPS, cardiofréquencemètres) | Non demandé | Import de fichiers capteurs (après la version 1) |
| Pose 3D, biomécanique fine du tir | Coût élevé, intérêt à confirmer | Analyse de la gestuelle de tir (après la version 1) |
| Langues autres que le français | H-03 | Anglais à faible coût si les textes sont externalisés |

### 5.3 Règle de cadrage du MVP

Conformément au cadrage (12.11 et 16.11), la version utile minimale doit se concentrer sur **un cas d'usage à fort impact pour le coach**. Ce document propose, sous réserve de la réponse à Q-05 :

> **MVP proposé** : la **carte de tirs et le découpage en possessions d'un match à domicile en caméra fixe**, validés en moins d'une heure, avec chaque tir et chaque possession reliés à leur clip, et un rapport post-match d'une page. Alternative si l'accès aux matchs est impossible au départ : **l'analyse d'un exercice d'entraînement** (occupation, espacement, distances) filmé en caméra fixe avec chasubles.

---

## 6. Spécification fonctionnelle par module

### 6.0 Carte des modules

| Module | Nom | Phase de première livraison | Dépendances |
|---|---|---|---|
| M01 | Bibliothèque et ingestion vidéo | 1 | — |
| M02 | Référentiels (saisons, compétitions, équipes, effectifs, séances) | 1 (minimal), 2 (complet) | — |
| M03 | Lecteur vidéo analytique et calques | 0 (socle), 1 | M01 |
| M04 | Calibration du terrain | 1 | M01, M03 |
| M05 | Reconnaissance automatique (moteur de vision) | 1 à 5 | M01, M04 |
| M06 | Validation assistée | 1 (identités), 3 (événements) | M03, M05 |
| M07 | Codage manuel des événements | 2 | M02, M03 |
| M08 | Statistiques et tableaux de bord | 2 | M02, M06 ou M07 |
| M09 | Vue tactique 2D et rejeu des possessions | 1 (vue 2D), 4 (rejeu) | M04, M05 |
| M10 | Clips, playlists et présentation | 2 | M03 |
| M11 | Scouting adverse | 5 | M05, M07, M10 |
| M12 | Règles de coaching | 4 | M05, M08 |
| M13 | Rapports et exports | 2 (exports), 4 (rapports) | M08, M10 |
| M14 | Import de données publiques | 2 | M02 |
| M15 | Administration, sécurité et paramètres | 1 (minimal), 5 (complet) | — |
| M16 | Gestion des modèles et amélioration continue | 3 | M05, M06 |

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
| EF-M02-08 | Gérer un **référentiel de systèmes de jeu** du coach (nom, description, schéma) utilisé par le codage et les règles | S | 4 |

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

### 6.4 M04 — Calibration du terrain

**Objectif** : établir la correspondance entre les pixels de l'image et les coordonnées réelles du terrain (mètres, repère FIBA 28 × 15 m), condition de toutes les mesures spatiales.

**Parcours principal (UC-02)**

1. L'utilisateur ouvre une image représentative de la vidéo.
2. Il place au moins **4 points de référence** (par défaut les 4 coins du terrain ; à défaut, d'autres points remarquables : intersections ligne de fond / raquette, centre, cercles), éventuellement plus pour améliorer la précision.
3. Le moteur calcule l'homographie et superpose immédiatement les **lignes théoriques du terrain** sur l'image ; l'utilisateur ajuste visuellement les points.
4. Un indicateur d'erreur de reprojection (en centimètres) est affiché ; au-delà d'un seuil, l'application signale une calibration douteuse.
5. La calibration est enregistrée pour la vidéo, et peut être **réutilisée** pour toutes les vidéos d'une même installation de caméra (même salle, même position).

**Exigences**

| Réf. | Exigence | Prio. | Phase |
|---|---|---|---|
| EF-M04-01 | Calibration manuelle par 4 points minimum, avec superposition des lignes théoriques et ajustement interactif | M | 1 |
| EF-M04-02 | Modèle de terrain FIBA paramétrable (dimensions, ligne à 3 points à 6,75 m, raquette, zone de non-charge) ; les lignes au sol réelles d'un gymnase d'entraînement peuvent différer (multisports) | M | 1 |
| EF-M04-03 | Calcul et affichage de l'erreur de reprojection | M | 1 |
| EF-M04-04 | **Profils de caméra** réutilisables par salle et position, avec détection d'un déplacement de caméra (comparaison des lignes détectées) | S | 2 |
| EF-M04-05 | Correction de la **distorsion optique** pour les objectifs grand angle (paramètres de lentille estimés à partir des lignes droites du terrain) | S | 1 (si nécessaire, selon la caméra réelle) |
| EF-M04-06 | Calibration **automatique** par détection des points-clés du terrain (modèle dédié), proposée puis validée par l'utilisateur | S | 3 (caméra fixe), 5 (diffusion) |
| EF-M04-07 | Calibration **par image** pour les vidéos de diffusion (caméra mobile), avec détection des changements de plan et exclusion des plans non exploitables (gros plans, ralentis, publicités) | M | 5 |
| EF-M04-08 | Gestion de **deux caméras** couvrant chacune un demi-terrain, fusionnées dans le même repère | C | après v1 |

**Règle de gestion** : **RG-07** : le repère du terrain a pour origine le centre du terrain, l'axe x dans la longueur (de −14 à +14 m), l'axe y dans la largeur (de −7,5 à +7,5 m) ; le sens d'attaque de chaque équipe par période est enregistré pour normaliser les analyses (toutes les attaques ramenées vers le même panier).

### 6.5 M05 — Reconnaissance automatique (moteur de vision)

**Objectif** : produire automatiquement, à partir d'une vidéo calibrée, les données de jeu brutes : positions et identités des joueurs, équipes, ballon, possessions, événements. Le moteur est **modulaire** : chaque étape est un module remplaçable avec une interface stable (section 9.5).

**Étapes du pipeline**

| Étape | Entrée | Sortie | Approche envisagée (à valider en POC) | Phase |
|---|---|---|---|---|
| 1. Échantillonnage | Vidéo | Images à analyser | Décodage de toutes les images, analyse à une cadence paramétrable (par exemple 10 ou 25 img/s), interpolation pour l'affichage | 1 |
| 2. Détection des personnes | Image | Boîtes (joueurs, arbitres, autres) | Détecteur sous licence permissive (RF-DETR, D-FINE, RT-DETR ou YOLOX, section 9.8), fine-tuné sur des images de basket | 1 |
| 3. Filtrage | Boîtes + calibration | Personnes sur le terrain | Position au sol projetée dans le terrain (avec marge) ; exclusion du banc et du public | 1 |
| 4. Suivi multi-objets | Boîtes successives | Pistes (identifiants stables) | ByteTrack ou BoT-SORT (bibliothèque `supervision`), avec ré-identification par apparence | 1 |
| 5. Affectation des équipes | Pistes + images | Équipe par piste (A, B, arbitre) | Couleur dominante du maillot ou plongements visuels (SigLIP ou équivalent) + regroupement ; chasubles à l'entraînement | 1 |
| 6. Projection au sol | Pistes + homographie | Positions en mètres | Point bas-centre de la boîte (ou des pieds via la pose) projeté par l'homographie ; lissage (filtre de Kalman) | 1 |
| 7. Identification des joueurs | Pistes + effectif | Joueur par piste | Lecture assistée des numéros (OCR fine-tuné sur des crops), fusion avec l'effectif du jour et **attribution humaine une fois par piste** | 1 (manuel), 3 (assisté) |
| 8. Détection du ballon | Images | Position du ballon (image, puis terrain) | Détecteur fine-tuné + modèle de trajectoire (de type TrackNet) + filtre de Kalman ; estimation de la hauteur pour les tirs | 3 |
| 9. Possession | Ballon + joueurs | Porteur du ballon, équipe en possession, segments de possession | Proximité ballon / joueur avec hystérésis ; règles de changement de possession | 3 |
| 10. Tirs | Ballon + porteur + panier | Tir (position, tireur, instant, résultat proposé) | Trajectoire vers le panier ; résultat proposé par détection du ballon dans le cercle, toujours soumis à validation | 3 |
| 11. Passes et pertes | Séquence de possession | Passes (passeur, receveur, distance), pertes, interceptions | Changement de porteur au sein d'une même équipe (passe) ou entre équipes (perte / interception) | 4 |
| 12. Rebonds, fautes, autres | Séquence + contexte | Événements proposés | Rebond : premier contrôle après un tir manqué ; fautes et violations : **codage manuel** (non détectables de façon fiable) | 3 (rebonds assistés) |
| 13. Schémas | Positions + événements | Schémas proposés (pick and roll, isolation, transition…) | Règles sur trajectoires (distances, vitesses, positions relatives), puis apprentissage sur les codages validés | 4 |
| 14. Indicateurs physiques | Positions lissées | Distances, vitesses, accélérations, temps à haute intensité | Calcul sur trajectoires lissées ; seuils paramétrables | 1 |

**Exigences**

| Réf. | Exigence | Prio. | Phase |
|---|---|---|---|
| EF-M05-01 | Lancer l'analyse sur une vidéo ou un segment, en arrière-plan, avec progression, durée estimée restante et possibilité d'annuler ou de mettre en pause | M | 1 |
| EF-M05-02 | Choisir le **profil d'analyse** (rapide pour un aperçu, complet pour l'exploitation) et les étapes à exécuter | S | 1 |
| EF-M05-03 | **Reprise** après interruption (fermeture de l'application, mise en veille) à partir du dernier lot traité | M | 1 |
| EF-M05-04 | Chaque résultat porte la **version du pipeline et des modèles** ayant servi à le produire, et un **score de confiance** | M | 1 |
| EF-M05-05 | Produire une **vidéo annotée** (calques incrustés) exportable | S | 1 |
| EF-M05-06 | Signaler les zones de faible confiance (occlusions, pertes de piste) pour orienter la validation | M | 1 |
| EF-M05-07 | Relancer une étape avec une nouvelle version de modèle **sans perdre les corrections humaines** (section 7.4) | M | 3 |
| EF-M05-08 | Détecter le matériel (GPU, mémoire) au démarrage, choisir le fournisseur d'exécution ONNX adapté et **estimer la durée** de traitement d'un match | M | 1 |
| EF-M05-09 | Mettre plusieurs analyses en **file d'attente** (traitement de nuit) | S | 2 |
| EF-M05-10 | Analyse des vidéos de diffusion : détection des changements de plan, calibration par image, analyse limitée aux plans larges exploitables | M | 5 |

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
| EF-M06-04 | File de validation des **tirs** : tireur, position (glisser sur le terrain 2D), résultat (réussi / manqué / contré), valeur (2 ou 3 points), type de tir | M | 3 |
| EF-M06-05 | File de validation des **possessions** : début, fin, équipe, issue | M | 3 |
| EF-M06-06 | File de validation des **passes** et des **pertes de balle** | M | 4 |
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
| EF-M09-03 | **Rejeu autonome** d'une possession : lecture, pause, vitesses 0,25x à 2x, curseur, pas à pas, boucle | M | 4 |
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

### 6.11 M11 — Scouting adverse

**Objectif** : préparer un adversaire à partir de vidéos de diffusion ou d'échanges entre clubs, avec une assistance humaine renforcée tant que la calibration par image n'est pas fiable (cadrage 12.5).

**Exigences**

| Réf. | Exigence | Prio. | Phase |
|---|---|---|---|
| EF-M11-01 | Dossier **adversaire** regroupant ses vidéos, son effectif, ses statistiques publiques et les codages existants | M | 5 |
| EF-M11-02 | Analyse des vidéos de diffusion (EF-M05-10) avec exclusion des plans inutiles et **codage assisté** des systèmes (M07) | M | 5 |
| EF-M11-03 | Profil de l'adversaire : zones de tir préférées, rythme, répartition des tirs, joueurs clés, systèmes fréquents et leur efficacité, tendances en fin de match | M | 5 |
| EF-M11-04 | Fiches individuelles des joueurs adverses (main forte, zones, tendances) | S | 5 |
| EF-M11-05 | Rapport adverse type (M13), avec clips liés | M | 5 |
| EF-M11-06 | Codage manuel complet possible dès la phase 2 (sans reconnaissance automatique) | S | 2 |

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
| EF-M15-08 | Gestion des **mises à jour** (vérification, téléchargement, installation, notes de version) | M | 5 |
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

### 8.4 Installation, compatibilité et mises à jour

| Réf. | Exigence | Phase |
|---|---|---|
| ENF-14 | Systèmes supportés : macOS 13 ou ultérieur (Apple Silicon ; Intel à confirmer, Q-11), Windows 10 22H2 et Windows 11 x64 | 1 |
| ENF-15 | Installation sans prérequis (ni Python, ni FFmpeg, ni pilote spécifique hors pilote GPU) ; WebView2 installé si absent sous Windows | 0 (validé) |
| ENF-16 | Installateurs **signés** (Windows : certificat de signature de code ; macOS : Developer ID + notarisation) | 5 (en version de démonstration, non signés avec procédure de contournement documentée) |
| ENF-17 | **Mise à jour intégrée** (module de mise à jour Tauri, paquets signés), sans perte de données | 5 |
| ENF-18 | **Migrations de schéma** automatiques et réversibles de la base locale, avec sauvegarde préalable | 2 |
| ENF-19 | Taille de l'installateur hors modèles ≤ 300 Mo ; modèles téléchargeables séparément | 3 |
| ENF-20 | Configuration matérielle minimale : 16 Go de mémoire, 50 Go libres hors vidéos ; recommandée : GPU NVIDIA (8 Go) sous Windows ou Mac Apple Silicon (M1 Pro ou ultérieur) | 1 (à confirmer par mesure) |
| ENF-21 | Désinstallation propre, avec choix de conserver la bibliothèque | 5 |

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

### 9.8 Licences des composants

C'est un point structurant : l'application sera **distribuée sous forme de binaire** à des tiers (le club) et son code n'a pas vocation à être publié (avantage concurrentiel). Les licences « copyleft fort » (AGPL, GPL) imposent dans ce cas la publication des sources du tout ou d'une partie.

| Composant | Licence (à revérifier au moment du choix) | Conséquence | Recommandation |
|---|---|---|---|
| NitoMatch | AGPL-3.0 | Toute réutilisation de code imposerait l'ouverture | Référence d'architecture uniquement (D-09) |
| YOLO d'Ultralytics (code et poids, YOLOv8, YOLO11 et suivants) | AGPL-3.0, ou licence commerciale « Enterprise » payante | Embarquer le modèle ou la bibliothèque dans un binaire distribué impose l'AGPL au produit, sauf licence commerciale | **Ne pas embarquer** ; utilisable pour l'expérimentation interne. Préférer des détecteurs sous licence permissive |
| RF-DETR (Roboflow) | Apache-2.0 (à vérifier selon la taille du modèle) | Permissive | Candidat principal pour la détection |
| D-FINE, RT-DETR / RT-DETRv2, YOLOX | Apache-2.0 | Permissive | Candidats alternatifs |
| ByteTrack, BoT-SORT, bibliothèque `supervision` | MIT | Permissive | Retenus pour le suivi |
| SAM 2 (Meta) | Apache-2.0 | Permissive, mais modèle lourd et export ONNX délicat | Outil d'annotation et de correction plutôt qu'inférence systématique |
| SigLIP, modèles de plongements | Apache-2.0 | Permissive | Affectation des équipes |
| TrackNetV3 | MIT | Permissive | Piste pour le ballon |
| OCR de numéros (PARSeq, autres) | Variable | À vérifier modèle par modèle | Fine-tuning sur données propres |
| **FFmpeg** | LGPL-2.1 par défaut ; **GPL** si compilé avec x264, x265 ou d'autres composants GPL | En LGPL, utilisable comme exécutable ou bibliothèque dynamique séparée, avec mention et possibilité de remplacement | Embarquer un **build LGPL** en exécutable séparé ; encodage H.264 par encodeurs matériels ou OpenH264 |
| PyAV (si utilisé) | BSD pour PyAV ; les roues embarquent FFmpeg (licence de ce build à vérifier) | Dépend du build | Vérifier avant adoption ; sinon passer par l'exécutable FFmpeg |
| OpenCV | Apache-2.0 (version 4.5 et ultérieures) | Permissive | Retenu |
| ONNX Runtime | MIT | Permissive | Retenu |
| PyInstaller | GPL-2.0 avec exception pour les programmes empaquetés | L'exception autorise la distribution d'applications empaquetées sous une autre licence | Acceptable ; à confirmer par lecture de l'exception |
| Tauri, React, ECharts, D3, PixiJS | MIT ou Apache-2.0 | Permissive | Retenus |
| DuckDB, SQLite, Polars | MIT ou domaine public | Permissive | Retenus |

**Règle proposée (RG-11)** : aucun composant AGPL ou GPL (hors exceptions explicites comme PyInstaller) n'est embarqué dans l'installateur. Le contrôle de licences de l'intégration continue est étendu aux **poids des modèles** (fichier de manifeste avec licence de chaque modèle) et aux binaires tiers. Si une licence commerciale (Ultralytics par exemple) se révèle nécessaire, la décision est prise explicitement (Q-08).

### 9.9 Mode serveur local et synchronisation (phase 5, options)

| Option | Principe | Intérêt | Coût et risques |
|---|---|---|---|
| **Export / import de paquets** (version 1) | Un match exporté (données + vidéo de travail) est importé sur un autre poste | Simple, sans infrastructure | Pas de travail simultané ; doublons à gérer |
| **Mode serveur local** | Le moteur d'un poste écoute sur le réseau du club ; tablettes et autres postes y accèdent par navigateur | Consultation au banc ou en salle vidéo ; une seule bibliothèque | Sécurité (authentification, TLS), réseau du club, interface adaptée au tactile |
| **Synchronisation** (serveur du club ou Supabase en UE) | Réplication des métadonnées et événements ; vidéos sur NAS | Plusieurs analystes | Conflits d'édition, RGPD (hébergement), coût, complexité |

Recommandation : export / import en version 1 (H-02), décision sur les deux autres options après la réponse à Q-06 et Q-07.

### 9.10 Intégration continue et livraison

- Reprise de la matrice du spike (macOS arm64, Windows x64) : tests du moteur, contrôle des licences, construction du sidecar, de l'application et des installateurs, installation silencieuse et test automatique de bout en bout.
- Ajouts : tests de non-régression des modèles sur le jeu de référence (sur un poste équipé d'un GPU ou en mode processeur réduit), signature et notarisation (phase 5), publication des mises à jour signées.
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

### 11.1 Rattachement à la feuille de route 16.10

La feuille de route du cadrage est conservée. Ce document propose de la **découper en lots** livrables de 1 à 3 semaines (hypothèse d'effort à temps partiel, à recalibrer après le premier lot), chacun avec un critère de sortie vérifiable. **La seule modification proposée** est l'ajout du **codage manuel (M07) en phase 2**, et le rattachement explicite des chantiers transverses (sauvegarde, migrations, RGPD) à des lots précis plutôt qu'en fin de projet.

### 11.2 Phase 0 — Spike technique (livrée)

| Lot | Contenu | Statut |
|---|---|---|
| L0 | Coque Tauri + moteur sidecar + lecteur avec calque synchronisé + intégration continue macOS et Windows | **Livré** ; calque exact à 100 % sur les deux systèmes ; réserves : fluidité sans GPU non mesurée, H.265 non lisible sous Windows sans extension, installateurs non signés |

### 11.3 Phase 1 — POC vision en caméra fixe

**Prérequis bloquant** : disposer d'au moins **une vidéo réelle en caméra fixe** (5 à 10 minutes d'entraînement, idéalement avec chasubles ; puis un extrait de match) et de l'autorisation de l'utiliser (Q-02).

| Lot | Contenu | Critère de sortie |
|---|---|---|
| L1.1 — Socle applicatif | Base SQLite et migrations ; bibliothèque minimale (import, métadonnées, empreinte, copie de travail) ; FFmpeg LGPL embarqué ; gestionnaire de tâches avec progression et reprise ; écran diagnostic avec détection du matériel | Import d'une vidéo réelle sur macOS et Windows, copie de travail produite, tâche interrompue puis reprise |
| L1.2 — Calibration | Placement des points, homographie, superposition des lignes, erreur de reprojection, distorsion si nécessaire, profils de caméra | Erreur de reprojection ≤ 15 cm sur la vidéo réelle (cible à confirmer) |
| L1.3 — Détection et suivi | Détecteur sous licence permissive, filtrage sur le terrain, suivi ByteTrack ou BoT-SORT, export Parquet ; calque des pistes dans le lecteur | Pistes affichées en calque, exactes à l'image près |
| L1.4 — Équipes et identités | Affectation des équipes (chasubles ou maillots), distinction des arbitres ; attribution manuelle des joueurs par piste, fusion et coupure de pistes (M06 minimal) | Équipes correctes pour ≥ 95 % des pistes sur l'échantillon (cible) |
| L1.5 — Vue 2D, physique, vidéo annotée | Projection au sol, lissage, vue tactique 2D synchronisée, cartes de chaleur, distances et vitesses, export d'une vidéo annotée | Démonstration bout en bout sur la vidéo réelle |
| L1.6 — Mesure | Annotation manuelle d'un échantillon (positions et identités sur environ 300 images réparties), calcul des métriques (section 12.3), note de résultats et décision de poursuite | **Critère de sortie de phase** : taux de joueurs correctement placés et suivis mesuré ; décision explicite de passer à la phase 2 ou d'ajuster |

**Jalon J1** : « go / no-go vision caméra fixe », avec la note de mesure.

### 11.4 Phase 2 — Statistiques et bibliothèque

| Lot | Contenu | Critère de sortie |
|---|---|---|
| L2.1 — Référentiels complets | Saisons, compétitions, équipes, joueurs, appartenances, matchs, feuilles de match, séances, exercices ; import CSV | Saison en cours saisie ou importée |
| L2.2 — Import public | Connecteur vers une source publique autorisée, rapprochement des joueurs, traçabilité | Statistiques publiques des matchs de la saison importées (si les conditions d'utilisation le permettent) |
| L2.3 — Codage manuel | Panneaux de codage, panneau FIBA, positions de tir, périodes et remplacements, frise chronologique | Un match complet codé ; totaux identiques à la feuille de match officielle |
| L2.4 — Tableaux de bord v1 | Pages saison, match, joueur, séance ; filtres globaux et croisés ; lien vers les clips ; qualité des données affichée | Le staff consulte ses premiers indicateurs (critère 16.10) |
| L2.5 — Clips et playlists | Clips, playlists, présentation, export MP4 | Une playlist par joueur exportée après un match |
| L2.6 — Sauvegarde et paquets | Sauvegarde et restauration, export et import de paquets de match, journal des actions, profils simples | Restauration réussie sur un autre poste |

**Jalon J2** : première utilisation régulière par un membre du staff.

### 11.5 Phase 3 — Ballon, possessions, tirs

| Lot | Contenu | Critère de sortie |
|---|---|---|
| L3.1 — Jeu de données ballon | Constitution d'un jeu étiqueté (ballon, cercle) à partir des vidéos du club, aidé par les codages de la phase 2 | Jeu de référence figé et versionné |
| L3.2 — Détection et suivi du ballon | Détecteur fine-tuné, modèle de trajectoire, filtre de Kalman, porteur du ballon | Rappel du ballon mesuré sur le jeu de référence |
| L3.3 — Possessions et tirs | Segmentation en possessions, détection des tirs, position, résultat proposé | Rappel des tirs ≥ 90 % (cible) |
| L3.4 — Validation assistée des événements | Files de validation tirs et possessions, contrôle de cohérence avec la feuille de match, report des décisions entre analyses | Temps de validation d'un match mesuré |
| L3.5 — Cartes de tirs et gestion des modèles | Cartes de tirs, sélection par zone ; catalogue des modèles, export des données d'entraînement | Carte de tirs d'un match validée et reliée aux clips |

**Jalon J3** : « précision mesurée sur un échantillon étiqueté » (critère 16.10) et temps de validation par match connu.

### 11.6 Phase 4 — Passes, schémas, rejeu

| Lot | Contenu | Critère de sortie |
|---|---|---|
| L4.1 — Passes et pertes | Détection, validation, réseaux de passes | Précision des passes mesurée |
| L4.2 — Rejeu | Rejeu animé des possessions, superpositions, export vidéo | Démonstration au staff |
| L4.3 — Schémas et règles | Détection de schémas simples, référentiel des systèmes du coach, règles de coaching YAML, constats expliqués | Règles définies avec le coach et évaluées sur 3 matchs |
| L4.4 — Rapports | Rapport post-match, rapport individuel, charte OLB | Retour du staff sur l'utilité (critère 16.10) |

**Jalon J4** : rapport post-match produit en routine.

### 11.7 Phase 5 — Scouting et industrialisation

| Lot | Contenu | Critère de sortie |
|---|---|---|
| L5.1 — Vidéos de diffusion | Détection des changements de plan, calibration par image (points-clés du terrain), analyse limitée aux plans larges | Proportion de plans exploitables et précision mesurées sur 2 matchs adverses |
| L5.2 — Scouting | Dossier adversaire, codage assisté, profil adverse, rapport adverse | Temps de préparation d'un adversaire mesuré et réduit |
| L5.3 — Industrialisation | Installateurs signés et notarisés, mises à jour intégrées, rôles complets, conservation, droits RGPD, guide utilisateur | Installation et mise à jour par un membre du staff sans assistance |
| L5.4 — Options réseau | Selon décision : mode serveur local (tablette) et / ou synchronisation | Selon décision (Q-06, Q-07) |

**Jalon J5** : version 1.0, usage régulier par le staff (critère 16.10).

### 11.8 Chantiers transverses (tout au long du projet)

| Chantier | Démarrage | Contenu |
|---|---|---|
| Cadre avec le club et RGPD | **Avant la phase 1** (pour filmer et utiliser des vidéos réelles) | Information des joueurs, base légale, mineurs, conservation, cadre contractuel |
| Licences | Phase 1 (choix du détecteur) | Manifeste des licences des modèles et binaires, contrôle dans l'intégration continue |
| Co-conception avec le staff | Dès la phase 1 | Démonstration à chaque jalon, vocabulaire, règles de coaching |
| Benchmark des solutions du marché | Avant la phase 2 | Situer l'apport réel face aux outils commerciaux (cadrage 12.11) |
| Mesure | Chaque phase | Jeux de référence, métriques, notes de résultats |

### 11.9 Calendrier

Aucune durée n'est engagée à ce stade, conformément au cadrage (16.10 : « durées à estimer après le spike et le POC »). Proposition : estimer la phase 1 à l'issue du lot L1.1, puis réestimer à chaque jalon à partir de la vitesse réellement observée.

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

- **Jeu A — entraînement caméra fixe** : 5 à 10 minutes, positions et identités annotées sur un échantillon d'images (phase 1).
- **Jeu B — match à domicile caméra fixe** : un match complet codé manuellement (événements FIBA + positions de tir) et un échantillon d'images annoté (ballon, joueurs) (phases 2 et 3).
- **Jeu C — vidéos de diffusion** : extraits de 2 matchs adverses avec plans annotés (phase 5).

Les jeux sont **figés et versionnés** ; ils ne servent jamais à l'entraînement des modèles (séparation entraînement / évaluation).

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
| R-01 | **Pas d'accès à des vidéos réelles en caméra fixe** (pas de caméra installée, pas d'autorisation) | 2 | 3 | Contacter le club avant la phase 1 ; à défaut, filmer un entraînement avec une caméra grand angle en hauteur (trépied haut, tribune) avec accord ; utiliser temporairement des vidéos publiques de basket en plan fixe pour le développement, sans diffusion |
| R-02 | **Adhésion du staff** insuffisante (outil non utilisé) | 2 | 3 | Sponsor identifié, co-conception dès la phase 1, MVP centré sur un cas d'usage à fort impact, codage manuel utile même sans vision parfaite |
| R-03 | **Détection du ballon** insuffisante (occlusions, vitesse) | 3 | 2 | Fine-tuning sur données propres, modèle de trajectoire, validation assistée, repli sur le codage manuel pour les tirs |
| R-04 | **Identification des joueurs** (numéros) peu fiable | 3 | 2 | Attribution humaine une fois par piste, ré-identification, effectif du jour, OCR fine-tuné en phase 3 |
| R-05 | **Absence de GPU adapté** : traitement trop long | 2 | 2 | Mesure dès L1.1 ; profils d'analyse rapides ; traitement de nuit ; cadence d'analyse réduite ; poste dédié au club |
| R-06 | **Licences** incompatibles avec une distribution fermée (Ultralytics, FFmpeg GPL) | 2 | 3 | RG-11 ; manifeste des licences ; détecteurs Apache-2.0 ; build FFmpeg LGPL |
| R-07 | **RGPD et droit à l'image** non cadrés, notamment pour les mineurs | 2 | 3 | Cadre défini avec le club avant de filmer ; minimisation ; conservation ; information |
| R-08 | **Droits sur les vidéos adverses** (LNB TV, diffusions) | 2 | 2 | Scouting en dernière phase ; usage de fichiers obtenus légalement (échanges entre clubs) ; pas d'enregistrement automatisé des flux |
| R-09 | **Ampleur du projet** pour une personne à temps partiel ; dispersion | 3 | 3 | Lots courts, jalons de décision, MVP strict, mesure avant investissement, report assumé des fonctions secondaires |
| R-10 | **Maintenance sur deux systèmes** (vues web différentes, signatures, codecs) | 2 | 2 | Intégration continue en matrice dès le spike ; copie de travail H.264 ; tests bout en bout automatisés |
| R-11 | **Volumétrie vidéo** (plus de 1 To par saison avec les entraînements) | 3 | 2 | Stockage externe ou NAS, conservation, réencodage d'archivage |
| R-12 | **Fluidité de lecture** sur Mac réel non mesurée (runners sans GPU) | 1 | 2 | Test sur un Mac réel en début de phase 1 (procédure du spike) |
| R-13 | Existence d'**outils commerciaux** couvrant déjà le besoin | 2 | 2 | Benchmark avant la phase 2 ; positionnement sur la caméra fixe du club, l'intégration au staff et la confidentialité |
| R-14 | **Cadre contractuel** et propriété intellectuelle non clarifiés (contrat de travail de Clément, relation avec le club) | 2 | 3 | Clarifier avant de livrer l'outil au club |
| R-15 | **Faux positifs d'antivirus** sur le sidecar PyInstaller sous Windows | 2 | 1 | Signature de code, mode `--onedir` si nécessaire, déclaration auprès des éditeurs |
| R-16 | **Export ONNX** difficile pour certains modèles (suivi par segmentation, détecteurs récents) | 2 | 2 | Vérifier l'export dès le choix du modèle ; garder des alternatives |

---

## 14. Hypothèses, points ouverts et questions

### 14.1 Registre des hypothèses

| Réf. | Hypothèse | Impact si elle est fausse |
|---|---|---|
| H-01 | Premier utilisateur : un analyste ou un adjoint, sur un poste | Si c'est le coach directement : priorité aux vues de synthèse et aux rapports, ergonomie plus simple |
| H-02 | Version 1 mono-poste, partage par export / import | Si plusieurs analystes travaillent en parallèle : synchronisation à avancer, modèle de données à prévoir pour la fusion (identifiants globaux) dès la phase 2 |
| H-03 | Interface en français, textes externalisés | Si l'anglais est requis : coût faible, à planifier en phase 5 |
| H-04 | Hors ligne obligatoire | Si non requis : peu d'impact (le local d'abord reste un choix de confidentialité) |
| H-05 | 1080p, H.264, 25 ou 50 img/s, une caméra plein terrain | Si deux caméras : fusion multi-vues à avancer (EF-M04-08) ; si 4K : coût de traitement et de stockage plus élevé |
| H-06 | Traitement sur PC Windows avec GPU NVIDIA, Mac pour la consultation | Si uniquement des Mac : CoreML à prioriser, durées plus longues, modèles plus légers |
| H-07 | Pas d'usage au banc en version 1 | Si requis : mode serveur local et interface tactile à avancer, contraintes réseau en salle |
| H-08 | Des mineurs peuvent apparaître | Si non : dispositif RGPD allégé |
| H-09 | Environ 17 matchs à domicile par saison | Ajustement de la volumétrie uniquement |
| H-10 | Chronomètre non lisible sur caméra fixe ; repères manuels | Si une feuille de match électronique ou des actions jeu par jeu sont accessibles : alignement automatique et pré-remplissage des événements |

### 14.2 Points ouverts du cadrage, statut actuel

| Point ouvert (cadrage) | Statut | Où il est traité |
|---|---|---|
| Accès au staff et au club | Ouvert, bloquant pour la phase 1 | Q-01, R-01, R-02 |
| Caméra fixe existante | Ouvert, bloquant pour la phase 1 | Q-02 |
| GPU | Ouvert | Q-03, R-05, ENF-07 |
| Licences (AGPL NitoMatch, YOLO Ultralytics, FFmpeg) | Partiellement traité : règle proposée RG-11 | 9.8, Q-08 |
| RGPD | Ouvert : cadre proposé | 8.6, Q-04 |
| Droits LNB TV | Ouvert, non bloquant avant la phase 5 | R-08, Q-10 |
| Tablette au banc | Ouvert : hypothèse H-07 | 9.9, Q-07 |
| Multi-utilisateurs | Ouvert : hypothèse H-02 | 9.9, Q-06 |
| Interface en français uniquement | Hypothèse H-03 | — |
| Fonctionnement hors ligne | Hypothèse H-04 | 8.3 |
| Benchmark des solutions du marché | Non réalisé | 11.8, R-13 |

### 14.3 Questions à Clément

**Questions bloquantes** (elles conditionnent le démarrage de la phase 1 ou une orientation structurante) :

| Réf. | Question | Pourquoi elle bloque |
|---|---|---|
| Q-01 | Le staff de l'OLB est-il informé du projet ? Qui serait le **sponsor** et le **premier utilisateur** ? | Conditionne l'accès aux vidéos, le choix du MVP et la co-conception |
| Q-02 | Existe-t-il une **captation en caméra fixe** (CO'Met Arena, gymnase d'entraînement) ? Sinon, peux-tu filmer toi-même un entraînement (avec accord), et avec quel matériel ? | Sans vidéo réelle, la phase 1 ne peut pas mesurer son critère de sortie |
| Q-03 | De quels **postes** disposes-tu ou dispose le staff (Mac Apple Silicon, PC Windows, carte NVIDIA et sa mémoire) et de quelle **capacité de stockage** ? | Conditionne les modèles, les durées de traitement et la gestion des vidéos |
| Q-04 | Quel est le **cadre** du projet : démonstrateur personnel, outil proposé au club, prestation ? As-tu vérifié la compatibilité avec ton contrat de travail ? | Conditionne les licences acceptables, la signature, le RGPD et la propriété intellectuelle |
| Q-05 | Quel **premier cas d'usage** privilégier : carte de tirs et possessions d'un match à domicile (proposition de ce document), analyse d'un exercice d'entraînement, ou préparation d'un adversaire ? | Fixe le MVP et l'ordre des lots |

**Questions importantes mais non bloquantes** (le document avance sous hypothèse) :

| Réf. | Question | Hypothèse retenue en attendant |
|---|---|---|
| Q-06 | Plusieurs personnes doivent-elles travailler **en même temps** sur les mêmes matchs, sur des postes différents ? | H-02 : mono-poste, export / import |
| Q-07 | Un usage **au banc ou sur tablette** pendant les matchs est-il souhaité ? | H-07 : non en version 1 |
| Q-08 | Quel **budget** récurrent est acceptable (compte développeur Apple, certificat de signature Windows, éventuelle licence commerciale de modèle, disque ou NAS) ? | Aucun coût engagé avant la phase 5 ; composants sous licence permissive |
| Q-09 | Valides-tu l'ajout du **codage manuel des événements en phase 2** (proposition 1.4) ? | Oui, intégré au découpage |
| Q-10 | Comment le staff obtient-il aujourd'hui les **vidéos des adversaires** ? | Fichiers obtenus légalement, scouting en phase 5 |
| Q-11 | Faut-il supporter les **Mac Intel** ? | Non (Apple Silicon uniquement) |
| Q-12 | Combien de **saisons d'historique** et quelle durée de conservation pour les entraînements ? | 5 saisons de données, vidéos d'entraînement conservées une saison |
| Q-13 | Le club dispose-t-il de la **feuille de match électronique** ou d'actions jeu par jeu officielles exploitables ? | H-10 : repères manuels |

---

## 15. Glossaire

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
| `tir` | équipe, tireur, position (x, y), valeur (2 ou 3), résultat (réussi, manqué, contré) | type (lay-up, dunk, tir en suspension, tir après dribble, catch and shoot, tir à mi-distance, tir dans la raquette), main, contesté, défenseur le plus proche, passeur décisif, deuxième chance, contre-attaque | Oui (phase 3), résultat validé par un humain |
| `lancer_franc` | équipe, tireur, résultat, numéro de la tentative (1/2, 2/2, 1/3…) | faute associée | Non (codage ; éventuellement par contexte) |
| `rebond` | équipe, joueur, nature (offensif, défensif) | position, rebond d'équipe | Assistée (phase 3) |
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
| `possession` | équipe, début, fin, issue (panier, tir manqué, perte, faute subie, fin de période), type (attaque placée, transition, contre-attaque, remise en jeu, rebond offensif), système joué | Oui (phase 3) pour les bornes ; type et système assistés |
| `ecran` | poseur, bénéficiaire, position, type (porteur, non porteur) | Exploratoire (phase 4) |
| `pick_and_roll` | porteur, poseur, défenseurs, couverture défensive (passage devant, derrière, changement, prise à deux), issue | Exploratoire (phase 4) |
| `isolation`, `poste_bas`, `hand_off`, `coupe` | joueurs concernés, issue | Exploratoire |
| `systeme` | nom du système (référentiel du coach), issue | Codage, puis assistance par similarité |
| `defense` | type (individuelle, zone 2-3, zone 3-2, presse), changement | Exploratoire |
| `constat` | règle, valeurs mesurées, message | Oui (règles de coaching, phase 4) |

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
