/**
 * Jetons de design — SOURCE UNIQUE DE VÉRITÉ.
 *
 * Trois couches :
 *  1. `primitives` : les valeurs brutes (gammes de couleurs, tailles). Jamais
 *     utilisées directement dans un composant.
 *  2. `themes.dark` / `themes.light` : les rôles sémantiques (fond, texte,
 *     action, statut, données). Ce sont eux que les composants consomment.
 *  3. `brands` : les surcharges propres à une identité (préréglage `olb`,
 *     préréglage `neutre` pour une version vendue à d'autres clubs).
 *
 * `npm run tokens` génère `tokens.css` (propriétés personnalisées CSS) à partir
 * de ce fichier et vérifie les contrastes. Ne pas éditer `tokens.css` à la main.
 *
 * Le TypeScript sert aussi à l'exécution : ECharts et PixiJS ne savent pas lire
 * des variables CSS, ils reçoivent les valeurs résolues via `resolveTheme()`.
 *
 * Origine des valeurs de marque : relevé du site orleansloiretbasket.fr le
 * 12/12/2026 (variables `--wp--preset--color--primary` = #6A192D,
 * `--secondary` = #E8AD00, `--dark` = #151210). Voir docs/DESIGN_SYSTEM.md.
 */

// ---------------------------------------------------------------------------
// 1. Primitives
// ---------------------------------------------------------------------------

export const primitives = {
  /** Bordeaux du club. 700 = valeur exacte du site (#6A192D). */
  bordeaux: {
    50: "#FBEFF2",
    100: "#F4D5DD",
    200: "#E7A9B8",
    300: "#D98097",
    400: "#C15672",
    500: "#9E3550",
    600: "#83243C",
    700: "#6A192D",
    800: "#521222",
    900: "#3A0C18",
    950: "#24070F",
  },
  /** Or / jaune du club. 500 = valeur exacte du site (#E8AD00). */
  or: {
    50: "#FFF8E1",
    100: "#FFEDB3",
    200: "#FFDF7A",
    300: "#FFCF3D",
    400: "#F5BC12",
    500: "#E8AD00",
    600: "#C28F00",
    700: "#9A7100",
    800: "#735400",
    900: "#4D3800",
  },
  /**
   * Neutres chauds, dérivés du « dark » du site (#151210, noir légèrement brun).
   * Ordonnés du plus clair au plus sombre.
   */
  encre: {
    0: "#FFFFFF",
    25: "#FAF9F8",
    50: "#F4F2F0",
    100: "#E9E6E3",
    200: "#D6D1CD",
    300: "#B9B2AD",
    400: "#958D88",
    500: "#736C67",
    600: "#57514D",
    700: "#3D3835",
    800: "#2A2624",
    850: "#221F1D",
    900: "#1A1715",
    950: "#151210",
    975: "#0E0C0B",
    1000: "#080707",
  },
  /** Noir neutre (non teinté) réservé au pourtour de la vidéo. */
  video: {
    surround: "#0A0A0A",
    letterbox: "#000000",
  },
  vert: { light: "#18794E", dark: "#3DD68C" },
  rouge: { light: "#CE2C31", dark: "#FF6369" },
  orange: { light: "#B54708", dark: "#FF9F45" },
  bleu: { light: "#0D6EC2", dark: "#70B8FF" },
} as const;

const p = primitives;

// ---------------------------------------------------------------------------
// 2. Échelles non colorées (identiques dans les deux thèmes)
// ---------------------------------------------------------------------------

export const fontFamily = {
  /** Titres larges et capitales : remplace Cofo Peshka / Owners Wide du site. */
  display: "'Archivo Variable', 'Archivo', 'Fira Sans', system-ui, sans-serif",
  /** Texte courant : Fira Sans, police de texte du site (licence OFL). */
  text: "'Fira Sans', system-ui, -apple-system, 'Segoe UI', sans-serif",
  /** Horodatages, identifiants, valeurs techniques. */
  mono: "'Fira Mono', ui-monospace, 'SF Mono', Menlo, Consolas, monospace",
} as const;

/** Chasse de l'axe `wdth` d'Archivo (62 % à 125 %). */
export const fontStretch = {
  condensed: "72%", // scores et grands chiffres (rôle d'Owners Narrow)
  normal: "100%",
  wide: "125%", // titres de section (rôle de Cofo Peshka wdth 134)
} as const;

export const fontWeight = {
  regular: 400,
  medium: 500,
  semibold: 600,
  bold: 700,
  heavy: 800,
  black: 900,
} as const;

/**
 * Échelle typographique d'outil dense : base 13 px (le site est en 17 px).
 * Les tailles 32 et 44 sont réservées aux chiffres (scores, indicateurs).
 */
export const fontSize = {
  "2xs": "10px",
  xs: "11px",
  sm: "12px",
  md: "13px",
  lg: "14px",
  xl: "16px",
  "2xl": "20px",
  "3xl": "24px",
  "4xl": "32px",
  "5xl": "44px",
} as const;

export const lineHeight = {
  none: "1",
  tight: "1.15",
  snug: "1.3",
  normal: "1.45",
} as const;

export const letterSpacing = {
  tight: "-0.01em",
  normal: "0",
  wide: "0.02em",
  caps: "0.06em",
} as const;

/** Grille de 4 px. */
export const space = {
  0: "0px",
  0.5: "2px",
  1: "4px",
  1.5: "6px",
  2: "8px",
  2.5: "10px",
  3: "12px",
  4: "16px",
  5: "20px",
  6: "24px",
  8: "32px",
  10: "40px",
  12: "48px",
  16: "64px",
} as const;

/**
 * Rayons. Le site utilise des pilules (90 px) pour les boutons et 15 px pour
 * les cartes ; on garde la pilule (signature) et on réduit les cartes à 10 px.
 */
export const radius = {
  none: "0px",
  xs: "3px",
  sm: "5px",
  md: "7px",
  lg: "10px",
  xl: "14px",
  pill: "999px",
  round: "50%",
} as const;

/** Hauteurs de contrôle selon la densité (attribut `data-density`). */
export const controlHeight = {
  compact: { sm: "22px", md: "26px", lg: "32px" },
  comfortable: { sm: "26px", md: "32px", lg: "40px" },
} as const;

export const motion = {
  duration: { instant: "0ms", fast: "100ms", base: "160ms", slow: "240ms" },
  easing: {
    standard: "cubic-bezier(0.2, 0, 0, 1)",
    emphasized: "cubic-bezier(0.3, 0, 0, 1)",
    exit: "cubic-bezier(0.4, 0, 1, 1)",
  },
} as const;

export const zIndex = {
  base: 0,
  sticky: 10,
  videoOverlay: 20,
  dropdown: 100,
  modal: 200,
  toast: 300,
  tooltip: 400,
} as const;

export const layout = {
  sidebar: "220px",
  sidebarCollapsed: "56px",
  topbar: "44px",
  inspector: "320px",
  timeline: "120px",
  minWidth: "1440px", // ENF-37
} as const;

// ---------------------------------------------------------------------------
// 3. Thèmes sémantiques
// ---------------------------------------------------------------------------

export type ThemeName = "dark" | "light";

/**
 * Rôles de couleur. Chaque clé devient `--ds-<clé>` en CSS.
 * Les deux thèmes doivent déclarer exactement les mêmes clés (vérifié au build).
 */
const dark = {
  // Fonds et surfaces (du plus profond au plus élevé)
  "bg-canvas": p.encre[975],
  "bg-video": p.video.surround,
  "text-on-video": p.encre[50],
  // Calque vidéo : identique dans les deux thèmes (la vidéo est toujours sombre)
  "video-team-us": p.or[500],
  "video-team-them": "#5AA9E6",
  "video-ref": p.encre[200],
  "video-ink": p.encre[950],
  "surface-1": p.encre[950],
  "surface-2": p.encre[900],
  "surface-3": p.encre[850],
  "surface-hover": "rgba(255, 255, 255, 0.05)",
  "surface-pressed": "rgba(255, 255, 255, 0.09)",
  "surface-inset": "#0B0A09",
  "surface-overlay": p.encre[900],
  "scrim": "rgba(8, 7, 7, 0.72)",
  // Bordures
  "border-subtle": p.encre[800],
  "border-default": p.encre[700],
  "border-strong": p.encre[500],
  // Texte
  "text-primary": p.encre[50],
  "text-secondary": p.encre[300],
  "text-tertiary": p.encre[400],
  "text-disabled": p.encre[600],
  "text-inverse": p.encre[950],
  "text-link": p.or[300],
  // Action principale : l'or sur fond sombre
  "accent": p.or[500],
  "accent-hover": p.or[400],
  "accent-pressed": p.or[600],
  "accent-subtle": "rgba(232, 173, 0, 0.14)",
  "accent-subtle-border": "rgba(232, 173, 0, 0.42)",
  "on-accent": p.bordeaux[800],
  "accent-text": p.or[300],
  // Surface de marque : le bordeaux
  "brand": p.bordeaux[700],
  "brand-hover": p.bordeaux[600],
  "on-brand": p.encre[0],
  "brand-subtle": "rgba(158, 53, 80, 0.22)",
  "brand-text": p.bordeaux[300],
  // Sélection, focus
  "selection": "rgba(158, 53, 80, 0.30)",
  "selection-border": p.encre[50],
  "focus-ring": p.or[300],
  // Statuts
  "success": p.vert.dark,
  "success-subtle": "rgba(61, 214, 140, 0.13)",
  "danger": p.rouge.dark,
  "danger-subtle": "rgba(255, 99, 105, 0.13)",
  "warning": p.orange.dark,
  "warning-subtle": "rgba(255, 159, 69, 0.14)",
  "info": p.bleu.dark,
  "info-subtle": "rgba(112, 184, 255, 0.13)",
  // Données : équipes (valeurs par défaut ; les couleurs réelles viennent de M02)
  "team-us": p.or[500],
  "team-them": "#5AA9E6",
  "team-neutral": p.encre[300],
  "on-team-us": p.encre[950],
  "on-team-them": p.encre[950],
  // Données : tirs, confiance, provenance
  "shot-made": p.vert.dark,
  "shot-missed": p.rouge.dark,
  "confidence-high": p.vert.dark,
  "confidence-mid": p.orange.dark,
  "confidence-low": p.rouge.dark,
  "source-machine": p.bleu.dark,
  "source-human": p.encre[50],
  // Graphiques
  "chart-grid": "rgba(244, 242, 240, 0.08)",
  "chart-axis": p.encre[400],
  "court-line": "rgba(244, 242, 240, 0.55)",
  "court-floor": "#1C1714",
} as const;

type SemanticKey = keyof typeof dark;
type SemanticTheme = Record<SemanticKey, string>;

const light: SemanticTheme = {
  "bg-canvas": p.encre[50],
  "bg-video": p.video.surround, // la vidéo reste sur fond sombre en thème clair
  "text-on-video": p.encre[50],
  // Calque vidéo : identique dans les deux thèmes (la vidéo est toujours sombre)
  "video-team-us": p.or[500],
  "video-team-them": "#5AA9E6",
  "video-ref": p.encre[200],
  "video-ink": p.encre[950],
  "surface-1": p.encre[0],
  "surface-2": p.encre[25],
  "surface-3": p.encre[100],
  "surface-hover": "rgba(21, 18, 16, 0.04)",
  "surface-pressed": "rgba(21, 18, 16, 0.08)",
  "surface-inset": p.encre[50],
  "surface-overlay": p.encre[0],
  "scrim": "rgba(21, 18, 16, 0.45)",
  "border-subtle": p.encre[100],
  "border-default": p.encre[200],
  "border-strong": p.encre[400],
  "text-primary": p.encre[950],
  "text-secondary": p.encre[600],
  "text-tertiary": p.encre[500],
  "text-disabled": p.encre[300],
  "text-inverse": p.encre[0],
  "text-link": p.bordeaux[700],
  // Action principale : le bordeaux sur fond clair
  "accent": p.bordeaux[700],
  "accent-hover": p.bordeaux[600],
  "accent-pressed": p.bordeaux[800],
  "accent-subtle": "rgba(106, 25, 45, 0.08)",
  "accent-subtle-border": "rgba(106, 25, 45, 0.35)",
  "on-accent": p.encre[0],
  "accent-text": p.bordeaux[700],
  // Surface de marque : l'or, avec encre bordeaux (comme les cartes de match du site)
  "brand": p.or[500],
  "brand-hover": p.or[400],
  "on-brand": p.bordeaux[800],
  "brand-subtle": "rgba(232, 173, 0, 0.16)",
  "brand-text": p.or[800],
  "selection": "rgba(106, 25, 45, 0.10)",
  "selection-border": p.bordeaux[700],
  "focus-ring": p.bordeaux[500],
  "success": p.vert.light,
  "success-subtle": "rgba(24, 121, 78, 0.10)",
  "danger": p.rouge.light,
  "danger-subtle": "rgba(206, 44, 49, 0.09)",
  "warning": p.orange.light,
  "warning-subtle": "rgba(181, 71, 8, 0.10)",
  "info": p.bleu.light,
  "info-subtle": "rgba(13, 110, 194, 0.09)",
  "team-us": p.bordeaux[700],
  "team-them": "#1F6FB2",
  "team-neutral": p.encre[500],
  "on-team-us": p.encre[0],
  "on-team-them": p.encre[0],
  "shot-made": p.vert.light,
  "shot-missed": p.rouge.light,
  "confidence-high": p.vert.light,
  "confidence-mid": p.orange.light,
  "confidence-low": p.rouge.light,
  "source-machine": p.bleu.light,
  "source-human": p.encre[950],
  "chart-grid": "rgba(21, 18, 16, 0.08)",
  "chart-axis": p.encre[500],
  "court-line": "rgba(21, 18, 16, 0.55)",
  "court-floor": "#F3E7D3",
};

export const themes: Record<ThemeName, SemanticTheme> = { dark, light };

/**
 * Palettes de données (graphiques). Pensées pour rester distinguables avec un
 * trouble de la vision des couleurs lorsqu'elles sont complétées par une forme
 * ou un numéro (ENF-38).
 */
export const dataPalettes = {
  /** Catégorielle : joueurs, systèmes de jeu, séries. 8 teintes. */
  categorical: {
    dark: ["#E8AD00", "#5AA9E6", "#F07A6A", "#4CC9A6", "#B392F0", "#F2A65A", "#F27FB2", "#A3AEB9"],
    light: ["#9A7100", "#1F6FB2", "#C4453A", "#16856A", "#7356C9", "#B5630F", "#B83F7A", "#5D6873"],
  },
  /** Séquentielle « parquet en feu » : bordeaux → or. Cartes de chaleur. */
  sequential: ["#24070F", "#521222", "#83243C", "#B4413B", "#D9722A", "#E8AD00", "#FFDF7A"],
  /** Divergente : sous la moyenne (bleu) / moyenne (neutre) / au-dessus (or). */
  diverging: ["#1F6FB2", "#5AA9E6", "#A9CDEB", "#736C67", "#F5D77A", "#E8AD00", "#9A7100"],
} as const;

// ---------------------------------------------------------------------------
// 4. Préréglages d'identité
// ---------------------------------------------------------------------------

export type BrandName = "olb" | "neutre";

/**
 * Surcharges par identité. `olb` = valeurs des thèmes ci-dessus (aucune
 * surcharge). `neutre` = identité propre au produit, sans couleurs du club,
 * pour une démonstration ou une vente à un autre club.
 */
export const brands: Record<BrandName, Partial<Record<ThemeName, Partial<SemanticTheme>>>> = {
  olb: {},
  neutre: {
    dark: {
      "accent": "#3FA7F5",
      "accent-hover": "#66B9F7",
      "accent-pressed": "#1E8FE0",
      "accent-subtle": "rgba(63, 167, 245, 0.14)",
      "accent-subtle-border": "rgba(63, 167, 245, 0.42)",
      "on-accent": "#06243A",
      "accent-text": "#7CC4FA",
      "text-link": "#7CC4FA",
      "brand": "#1D3B53",
      "brand-hover": "#244A68",
      "on-brand": "#FFFFFF",
      "brand-subtle": "rgba(63, 167, 245, 0.16)",
      "brand-text": "#9CD2FB",
      "selection": "rgba(63, 167, 245, 0.20)",
      "focus-ring": "#7CC4FA",
      "team-us": "#3FA7F5",
      "team-them": "#F2A65A",
      "video-team-us": "#3FA7F5",
      "video-team-them": "#F2A65A",
    },
    light: {
      "accent": "#0B5FA5",
      "accent-hover": "#0A6CBD",
      "accent-pressed": "#084A80",
      "accent-subtle": "rgba(11, 95, 165, 0.08)",
      "accent-subtle-border": "rgba(11, 95, 165, 0.35)",
      "on-accent": "#FFFFFF",
      "accent-text": "#0B5FA5",
      "text-link": "#0B5FA5",
      "brand": "#1D3B53",
      "brand-hover": "#244A68",
      "on-brand": "#FFFFFF",
      "brand-subtle": "rgba(11, 95, 165, 0.10)",
      "brand-text": "#0B5FA5",
      "selection": "rgba(11, 95, 165, 0.10)",
      "selection-border": "#0B5FA5",
      "focus-ring": "#0B5FA5",
      "team-us": "#0B5FA5",
      "team-them": "#A3560A",
      "on-team-us": "#FFFFFF",
      "on-team-them": "#FFFFFF",
      "video-team-us": "#3FA7F5",
      "video-team-them": "#F2A65A",
    },
  },
};

/** Ombres : le thème sombre s'appuie sur les paliers de surface, pas sur l'ombre. */
export const elevation: Record<ThemeName, Record<"0" | "1" | "2" | "3", string>> = {
  dark: {
    "0": "none",
    "1": "0 1px 0 rgba(0, 0, 0, 0.45)",
    "2": "0 6px 18px rgba(0, 0, 0, 0.45), 0 0 0 1px rgba(255, 255, 255, 0.04)",
    "3": "0 16px 48px rgba(0, 0, 0, 0.6), 0 0 0 1px rgba(255, 255, 255, 0.06)",
  },
  light: {
    "0": "none",
    "1": "0 1px 2px rgba(21, 18, 16, 0.08)",
    "2": "0 2px 8px rgba(21, 18, 16, 0.12)", // reprend l'ombre des cartes du site
    "3": "0 12px 40px rgba(21, 18, 16, 0.18)",
  },
};

// ---------------------------------------------------------------------------
// 5. Contrôles de contraste (exécutés par `npm run tokens`)
// ---------------------------------------------------------------------------

/** [premier plan, fond, ratio minimal, usage]. 4.5 = texte ; 3 = texte large / élément graphique. */
export const contrastPairs: ReadonlyArray<readonly [SemanticKey, SemanticKey, number, string]> = [
  ["text-primary", "bg-canvas", 7, "Texte principal sur le fond"],
  ["text-primary", "surface-1", 7, "Texte principal sur un panneau"],
  ["text-primary", "surface-3", 7, "Texte principal sur une surface élevée"],
  ["text-secondary", "surface-1", 4.5, "Texte secondaire"],
  ["text-secondary", "surface-3", 4.5, "Texte secondaire sur surface élevée"],
  ["text-tertiary", "surface-1", 4.5, "Légendes, en-têtes de colonnes"],
  ["text-tertiary", "surface-2", 4.5, "Légendes sur surface 2"],
  ["text-link", "surface-1", 4.5, "Liens"],
  ["on-accent", "accent", 4.5, "Libellé de bouton principal"],
  ["on-accent", "accent-hover", 4.5, "Bouton principal survolé"],
  ["accent-text", "surface-1", 4.5, "Texte d'accent"],
  ["accent", "surface-1", 3, "Accent comme élément graphique"],
  ["on-brand", "brand", 4.5, "Texte sur bandeau de marque"],
  ["brand-text", "surface-1", 4.5, "Texte de marque"],
  ["success", "surface-1", 4.5, "Statut succès (texte)"],
  ["danger", "surface-1", 4.5, "Statut danger (texte)"],
  ["warning", "surface-1", 4.5, "Statut alerte (texte)"],
  ["info", "surface-1", 4.5, "Statut information (texte)"],
  ["success", "success-subtle", 4.5, "Badge succès"],
  ["danger", "danger-subtle", 4.5, "Badge danger"],
  ["warning", "warning-subtle", 4.5, "Badge alerte"],
  ["info", "info-subtle", 4.5, "Badge information"],
  ["accent-text", "accent-subtle", 4.5, "Badge d'accent"],
  ["text-primary", "selection", 7, "Ligne sélectionnée"],
  ["focus-ring", "surface-1", 3, "Anneau de focus"],
  ["border-strong", "surface-1", 3, "Bordure de champ (élément d'interface)"],
  ["team-us", "surface-1", 3, "Couleur d'équipe « nous » (graphique)"],
  ["team-them", "surface-1", 3, "Couleur d'équipe adverse (graphique)"],
  ["on-team-us", "team-us", 4.5, "Numéro sur marqueur, équipe suivie"],
  ["on-team-them", "team-them", 4.5, "Numéro sur marqueur, adversaire"],
  ["shot-made", "court-floor", 3, "Tir réussi sur le terrain 2D"],
  ["shot-missed", "court-floor", 3, "Tir manqué sur le terrain 2D"],
  ["court-line", "court-floor", 3, "Lignes du terrain 2D"],
  ["text-on-video", "bg-video", 7, "Texte sur le pourtour vidéo"],
  ["video-ink", "video-team-us", 4.5, "Numéro sur marqueur vidéo, équipe suivie"],
  ["video-ink", "video-team-them", 4.5, "Numéro sur marqueur vidéo, adversaire"],
  ["video-ink", "video-ref", 4.5, "Numéro sur marqueur vidéo, arbitre"],
  ["video-team-us", "bg-video", 3, "Marqueur équipe suivie sur la vidéo"],
  ["video-team-them", "bg-video", 3, "Marqueur adversaire sur la vidéo"],
];

// ---------------------------------------------------------------------------
// 6. Accès depuis le code
// ---------------------------------------------------------------------------

export type ColorToken = SemanticKey;

/** `var(--ds-<clé>)` : à utiliser dans les styles React en ligne. */
export function cssVar(key: ColorToken): string {
  return `var(--ds-${key})`;
}

/** Valeurs résolues pour un thème et une identité (pour ECharts, PixiJS, canvas). */
export function resolveTheme(theme: ThemeName, brand: BrandName = "olb"): SemanticTheme {
  return { ...themes[theme], ...(brands[brand][theme] ?? {}) };
}
