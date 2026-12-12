# Design system de l'application

> Version 0.1 du 12 décembre 2026. Code : `app/src/design-system/`. Démonstration : `npm run dev` puis `http://127.0.0.1:1420/design-system.html`, ou la version autonome produite par `npm run build:demo` (`app/dist-demo/design-system.html`, un seul fichier, polices incluses).

## 1. Intention

Le front-end reprend l'identité du site de l'Orléans Loiret Basket (orleansloiretbasket.fr) **sans la copier telle quelle**. Le site est un site vitrine : il parle à des supporters, sur des photos plein cadre, avec des titres immenses et un contraste maximal. L'application est un **outil de travail** : le staff y passe des heures, souvent en salle peu éclairée, avec la vidéo au centre et des tableaux de chiffres autour. On garde donc les **signes** de l'identité (couleurs, pilules, capitales très larges, carte de match, classement) et on change les **dosages** (densité, taille du texte, place de la couleur, sobriété autour de la vidéo).

Principes retenus :

1. **La vidéo d'abord.** Le pourtour de la vidéo est un noir neutre non teinté (`#0A0A0A`), dans les deux thèmes, pour ne pas fausser la perception des couleurs de maillot. Aucune texture, aucun dégradé, aucune animation dans la zone de travail.
2. **Sombre par défaut, clair disponible** (ENF-38). Le thème sombre s'appuie sur des paliers de surface, pas sur des ombres.
3. **La couleur porte un sens.** L'or est l'action principale (sombre), le bordeaux la marque. Les statuts (succès, danger, alerte, information) ont des teintes distinctes de la marque : le rouge d'erreur n'est pas le bordeaux, l'alerte est orange et non or.
4. **Les chiffres sont rois.** Chiffres à chasse fixe partout (`tabular-nums`), grands chiffres en police étroite et grasse, comme les scores du site.
5. **Jamais la couleur seule** (ENF-38). Tir réussi = rond plein, tir manqué = croix ; équipe suivie = rond, adversaire = carré, arbitre = losange ; confiance = barres + pourcentage.
6. **Rien du club codé en dur.** L'identité est une couche (`data-brand`) : préréglage `olb` et préréglage `neutre`, pour la vente à d'autres clubs (décision de la spécification : produit propriétaire, OLB client pilote).

![Écran Lecteur et calques, thème sombre](design-system/img/lecteur-sombre.png)

![Écran Statistiques, thème sombre](design-system/img/statistiques-sombre.png)

![Écran Statistiques, thème clair](design-system/img/statistiques-clair.png)

## 2. Analyse du site (relevé du 12/12/2026)

Méthode : styles calculés relevés directement dans le navigateur (feuilles de style, variables CSS du thème WordPress, `getComputedStyle` sur chaque élément visible) et captures d'écran. Les valeurs ci-dessous sont **exactes**, pas estimées à l'œil. Le relevé complet, au format « Design DNA » (système, style, effets), est dans [`design-system/olb-site-dna.json`](design-system/olb-site-dna.json).

### 2.1 Couleurs

| Rôle sur le site | Valeur | Variable du thème |
|---|---|---|
| Primaire : bordeaux | `#6A192D` | `--wp--preset--color--primary` |
| Secondaire : or | `#E8AD00` | `--wp--preset--color--secondary` |
| Sombre : noir chaud | `#151210` | `--wp--preset--color--dark` |
| Texte courant | `#1A1A1A` | (calculé) |
| Fond | `#FFFFFF` | `--wp--preset--color--base` |
| Voiles | bordeaux 60 %, noir 50 % et 65 % | (calculé) |

### 2.2 Typographie

| Famille | Fournisseur, licence | Usage sur le site |
|---|---|---|
| **Fira Sans** | Google Fonts, SIL OFL 1.1 | Texte courant, 17 px / 1,75, environ 80 % des éléments |
| **Cofo Peshka Variable** | Adobe Fonts, commerciale | Titres de section (chasse 134 %, graisse 900, 38–40 px, capitales), boutons (chasse 85 %, 500) |
| **Owners** (Narrow, XWide…) | Adobe Fonts, commerciale | Scores et dates des cartes de match (Narrow 900, 32–38 px), rang du classement (XWide 700), #TOUSOLB |

### 2.3 Formes, espacements, ombres

- Boutons en **pilule** (`border-radius: 90px`), fond blanc, texte et contour 2 px bordeaux.
- Cartes à **15 px** de rayon ; cartes de match à contour or 1 px.
- Espacements WordPress : 10, 20, 30 px puis valeurs fluides jusqu'à 140 px ; largeur maximale 1 600 px.
- Peu d'ombres (`0 2px 8px rgba(0,0,0,.2)` au plus) : la profondeur vient des photos et des voiles.

### 2.4 Composants récurrents

En-tête blanc avec blason ; héros photo plein écran avec titre XXL ; **carte de match** (date en grand, logos ronds, scores en police étroite, version « à venir » sur fond or avec coupe diagonale) ; **classement** (lignes sombres, rang en police très large, ligne du club cerclée de blanc) ; cartes d'actualité (photo carrée, titre en capitales) ; carrousels avec barre de progression or.

### 2.5 Ton

Énergique, fier, communautaire (« #TousOLB », « Tous en jaune ! »). L'application garde la fierté (bandeau bordeaux, titres en capitales larges) mais adopte un ton factuel : c'est un outil de staff.

## 3. Ce qui est repris, adapté ou écarté

| Élément du site | Décision | Dans l'application | Raison |
|---|---|---|---|
| Bordeaux `#6A192D` | **Repris** | Bandeau de marque ; action principale en thème clair (11,7:1 sur blanc) | Couleur identitaire, très bon contraste sur fond clair |
| Or `#E8AD00` | **Repris** | Action principale en thème sombre (texte bordeaux 7,1:1), ligne de lecture, équipe suivie | Lisible sur sombre ; c'est exactement la carte « prochain match » du site |
| Noir chaud `#151210` | **Adapté** | Base d'une gamme de 16 neutres chauds pour le thème sombre | Un noir légèrement brun s'accorde au bordeaux et fatigue moins qu'un bleu nuit |
| Fira Sans | **Repris** | Police de texte, embarquée localement | Licence libre, excellente lisibilité à petite taille, chiffres tabulaires |
| Cofo Peshka, Owners | **Adapté** | Remplacées par **Archivo** variable (OFL, axe de chasse 62–125 %) : 125 % pour les titres, 72 % pour les chiffres | Polices commerciales servies par Adobe Fonts : la licence web ne couvre pas une application de bureau hors ligne. Archivo reproduit le contraste « très large / très étroit » avec une seule famille |
| Boutons pilule | **Repris** | Pilule conservée, contour 1,5 px, hauteurs 22 à 40 px | Signature forte et peu coûteuse |
| Cartes 15 px | **Adapté** | Rayon 10 px pour les panneaux, 14 px pour les cartes de match | Un grand rayon gaspille de la place dans une interface dense |
| Carte de match | **Repris** | Composant `MatchCard` (dernier match, prochain adversaire) | Fort pouvoir de reconnaissance, utile au tableau de bord |
| Classement, ligne cerclée | **Repris** | Style de la ligne mise en avant du `DataTable` | Repère visuel efficace pour l'équipe suivie |
| Titres XXL en capitales | **Adapté** | `SectionTitle` (20 px) et titres de panneaux en petites capitales larges (11 px) | Garde le caractère, à une échelle d'outil |
| Corps 17 px | **Adapté** | Base 13 px, deux densités (confortable, compacte) | Outil utilisé des heures, beaucoup d'information à l'écran (ENF-37 : 1 440 × 900 minimum) |
| Photos plein cadre, grain, dégradés | **Écarté** des zones de travail | Seule la coupe diagonale est gardée (écran d'accueil, bandeaux) | Rien ne doit concurrencer la vidéo ni gêner en salle sombre |
| Blason, logos, photos | **Écarté** | Logotype texte et pastille générique ; emplacement `mark` prévu | Propriété du club (voir section 8) |

## 4. Architecture des jetons

```
tokens.ts  (source unique)          npm run tokens
   ├─ primitives   bordeaux, or, encre (neutres chauds), statuts
   ├─ thèmes       dark, light : rôles sémantiques (63 clés identiques)   ──►  tokens.css  (--ds-*)
   ├─ identités    olb (aucune surcharge), neutre                         ──►  CONTRASTES.md
   ├─ échelles     police, espacement, rayons, hauteurs, mouvement, z-index
   └─ contrastPairs (paires texte / fond à vérifier)
```

- **CSS** : `--ds-<rôle>` (ex. `--ds-surface-1`, `--ds-accent`, `--ds-team-us`). Les composants n'utilisent que des rôles, jamais des primitives.
- **TypeScript** : `resolveTheme(theme, brand)` renvoie les valeurs résolues pour ECharts, D3 et PixiJS, qui ne lisent pas les variables CSS. `cssVar("accent")` renvoie `var(--ds-accent)`.
- **Pilotage** : attributs sur `<html>` : `data-theme="dark|light"`, `data-brand="olb|neutre"`, `data-density="comfortable|compact"`. Le crochet `useAppearance()` les pose et les mémorise.
- **Couleurs saisies par l'utilisateur** (maillots, module M02) : `readableOn(couleur)` choisit l'encre lisible du numéro.

### 4.1 Rôles de couleur principaux

| Rôle | Sombre | Clair | Usage |
|---|---|---|---|
| `bg-canvas` | `#0E0C0B` | `#F4F2F0` | Fond de l'application |
| `surface-1` / `-2` / `-3` | `#151210` / `#1A1715` / `#221F1D` | `#FFFFFF` / `#FAF9F8` / `#E9E6E3` | Panneaux, tuiles, éléments survolés |
| `bg-video` | `#0A0A0A` | `#0A0A0A` | Pourtour vidéo, identique dans les deux thèmes |
| `text-primary` / `-secondary` / `-tertiary` | `#F4F2F0` / `#B9B2AD` / `#958D88` | `#151210` / `#57514D` / `#736C67` | Hiérarchie du texte |
| `accent` / `on-accent` | `#E8AD00` / `#521222` | `#6A192D` / `#FFFFFF` | Action principale |
| `brand` / `on-brand` | `#6A192D` / `#FFFFFF` | `#E8AD00` / `#521222` | Bandeau, surfaces de marque |
| `success` `danger` `warning` `info` | `#3DD68C` `#FF6369` `#FF9F45` `#70B8FF` | `#18794E` `#CE2C31` `#B54708` `#0D6EC2` | Statuts |
| `team-us` / `team-them` | `#E8AD00` / `#5AA9E6` | `#6A192D` / `#1F6FB2` | Équipes dans les graphiques (couple or / bleu : distinguable en cas de daltonisme) |
| `video-team-us` / `-them` | `#E8AD00` / `#5AA9E6` | idem | Calque vidéo, indépendant du thème |
| `shot-made` / `shot-missed` | vert / rouge | vert / rouge | Toujours doublés d'une forme |
| `confidence-high/mid/low` | vert / orange / rouge | idem | Confiance du moteur de vision |

Palettes de données : catégorielle à 8 teintes par thème ; séquentielle « parquet en feu » (bordeaux → or) pour les cartes de chaleur ; divergente bleu ↔ or autour d'un neutre pour les écarts à la moyenne.

### 4.2 Typographie de l'application

| Style | Police | Taille | Usage |
|---|---|---|---|
| `ds-display` | Archivo 125 %, 800, capitales | 16 à 32 px | Titres d'écran et de section |
| `ds-overline` / titre de panneau | Archivo 125 %, 700–800, capitales espacées | 10–11 px | Étiquettes de groupe, titres de panneaux |
| `ds-figure` | Archivo 72 %, 800, chiffres tabulaires | 20 à 44 px | Scores, indicateurs |
| `ds-body` | Fira Sans 400 | 13 px / 1,45 | Texte courant |
| `ds-caption` | Fira Sans 400 | 11 px | Légendes, qualité des données |
| `ds-mono` | Fira Mono | 12 px | Horodatages, identifiants |

Échelle : 10, 11, 12, 13, 14, 16, 20, 24, 32, 44 px. Espacement : grille de 4 px (2 à 64 px). Rayons : 3, 5, 7, 10, 14 px et pilule.

## 5. Composants

| Famille | Composants | Modules de la spécification servis |
|---|---|---|
| Base | `Button`, `IconButton` (avec raccourci dans l'infobulle), `Badge`, `Kbd`, `Chip`, `SegmentedControl`, `Tabs` | Tous ; ENF-36 (clavier) |
| Champs | `TextField`, `Select`, `Checkbox`, `Switch` | M02, M07, M15 |
| Mise en page | `AppShell`, `Wordmark`, `NavGroup`, `NavItem`, `Panel`, `SectionTitle` | Tous |
| Données | `StatTile` (+ `Sparkline`), `DataTable` (tri, sélection, ligne mise en avant), `CellBar`, `MatchCard`, `TeamMark`, `DataQuality` | M08, M11, M13 ; EF-M08-09 |
| Vision et validation | `Confidence`, `ValidationBadge`, `TaskProgress` (annulable) | M05, M06 ; ENF-40 |
| Retours | `Alert`, `Toast`, `EmptyState`, `Skeleton` | Tous |
| Basket | `VideoStage` (calque joueurs, ellipse au sol, HUD), `Transport`, `Timecode`, `PossessionTimeline` (frise possessions + tirs, tête de lecture), `HalfCourt` (demi-terrain FIBA à l'échelle, tirs, carte de chaleur, saisie d'une position au clic), `PlayerMarker` | M03, M06, M07, M08, M09 ; EF-M03-03, EF-M03-06, EF-M07-03, EF-M08-06/07 |

La page de démonstration présente cinq écrans : **Lecteur et calques** (vidéo simulée, calque, frise, inspecteur de possession), **Statistiques** (indicateurs, tableau triable, carte de tirs, cartes de match, classement), **Composants**, **Fondations** (couleurs, contrastes calculés en direct, typographie, échelles) et **Reprise du site**. La barre supérieure bascule thème, identité et densité.

## 6. Accessibilité et contrôle des contrastes

- `npm run tokens` calcule le ratio WCAG de **39 paires texte / fond** pour chaque thème et chaque identité (156 contrôles) et écrit [`design-system/CONTRASTES.md`](design-system/CONTRASTES.md). Résultat de cette version : **156 conformes sur 156**.
- Seuils : 4,5:1 pour le texte, 3:1 pour les éléments graphiques (WCAG 2.2, 1.4.11), 7:1 visé pour le texte principal.
- `npm run tokens:check` échoue si `tokens.css` n'est pas à jour ou si une paire passe sous son seuil ; l'intégration continue l'exécute.
- Focus visible partout (anneau or en sombre, bordeaux en clair) ; `prefers-reduced-motion` respecté ; rôles ARIA sur les onglets, segments, barres de progression, tri des colonnes.
- Vérification visuelle faite dans Chromium, à 1 440 × 900, sur les cinq écrans, en thème sombre et en thème clair.

## 7. Utilisation

```tsx
// main.tsx : une seule fois
import "./design-system/styles.css";

// dans un écran
import { Button, Panel, StatTile, useAppearance, resolveTheme } from "./design-system";

const { theme, brand, update, colors } = useAppearance();
// colors["team-us"] → valeur à passer à ECharts ou à PixiJS
```

Règles : ne jamais écrire une couleur en dur dans un composant ; toute nouvelle couleur passe par `tokens.ts`, avec une paire de contraste déclarée si elle porte du texte ; relancer `npm run tokens`.

L'application du spike (`src/App.tsx`, `src/styles.css`) n'est pas encore migrée : la bascule se fera écran par écran pendant la phase 1, pour ne pas mélanger ce changement avec les mesures de synchronisation du spike.

## 8. Propriété de l'identité

Les logos, le blason, les photos et les visuels de l'Orléans Loiret Basket **appartiennent au club**. Ils peuvent servir dans une maquette ou dans une version destinée au club, avec son accord, mais doivent être remplacés par une identité propre (préréglage `neutre` ou nouvelle identité) si le produit est proposé à d'autres clubs. Le design system ne contient aucun de ces éléments : seules les couleurs et le style sont repris, et le blason se branche, si le club l'autorise, par la propriété `mark` du `Wordmark`.

Les polices embarquées (Fira Sans, Fira Mono, Archivo) sont sous licence SIL Open Font License 1.1, compatible avec une distribution commerciale. Les polices commerciales du site (Cofo Peshka, Owners) ne sont pas utilisées.

## 9. Skills Claude utilisées

- `brightdata-plugin:design-mirror` : démarche « jetons d'abord » (capture, extraction, carte des jetons avant le code). Le service Bright Data n'étant pas configuré dans l'environnement, la capture a été faite dans le navigateur intégré avec lecture des styles calculés, plus précise qu'une extraction à partir d'une capture d'écran.
- `anthropic-skills:design-dna` : structure de l'analyse en trois dimensions (système, style, effets visuels), livrée dans `olb-site-dna.json`.
- `anthropic-skills:frontend-design` : direction esthétique assumée (titrage très large, chiffres étroits, coupe diagonale) plutôt qu'une interface générique.
