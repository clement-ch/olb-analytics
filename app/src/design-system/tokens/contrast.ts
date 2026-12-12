/**
 * Calculs de contraste WCAG 2.x, sans dépendance.
 *
 * Utilisés à deux endroits :
 *  - au moment de la génération des jetons (scripts/build-tokens.mjs), pour
 *    vérifier chaque paire texte / fond déclarée dans `contrastPairs` ;
 *  - à l'exécution, pour les couleurs saisies par l'utilisateur (couleurs de
 *    maillot des équipes, module M02) : `readableOn()` choisit l'encre lisible
 *    sur une couleur arbitraire.
 */

export type Rgb = { r: number; g: number; b: number; a: number };

export function parseColor(input: string): Rgb {
  const s = input.trim().toLowerCase();
  if (s.startsWith("#")) {
    let h = s.slice(1);
    if (h.length === 3 || h.length === 4) h = [...h].map((c) => c + c).join("");
    const n = parseInt(h.slice(0, 6), 16);
    const a = h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1;
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255, a };
  }
  const m = s.match(/^rgba?\(([^)]+)\)$/);
  if (m) {
    const parts = m[1].split(/[\s,/]+/).filter(Boolean).map(Number);
    return { r: parts[0], g: parts[1], b: parts[2], a: parts[3] ?? 1 };
  }
  throw new Error(`Couleur non reconnue : ${input}`);
}

/** Compose une couleur semi-transparente sur un fond opaque. */
export function flatten(fg: string, bg: string): Rgb {
  const f = parseColor(fg);
  const b = parseColor(bg);
  return {
    r: f.r * f.a + b.r * (1 - f.a),
    g: f.g * f.a + b.g * (1 - f.a),
    b: f.b * f.a + b.b * (1 - f.a),
    a: 1,
  };
}

function channel(v: number): number {
  const c = v / 255;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

export function luminance(c: Rgb): number {
  return 0.2126 * channel(c.r) + 0.7152 * channel(c.g) + 0.0722 * channel(c.b);
}

/** Ratio de contraste WCAG entre un premier plan (éventuellement transparent) et un fond. */
export function contrastRatio(fg: string, bg: string): number {
  const l1 = luminance(flatten(fg, bg));
  const l2 = luminance(parseColor(bg));
  const [hi, lo] = l1 > l2 ? [l1, l2] : [l2, l1];
  return (hi + 0.05) / (lo + 0.05);
}

/**
 * Renvoie l'encre (claire ou sombre) la plus lisible sur `bg`.
 * Sert pour les numéros des joueurs sur la couleur de maillot de leur équipe.
 */
export function readableOn(bg: string, light = "#FFFFFF", dark = "#151210"): string {
  return contrastRatio(light, bg) >= contrastRatio(dark, bg) ? light : dark;
}

export function wcagLevel(ratio: number): "AAA" | "AA" | "AA large" | "échec" {
  if (ratio >= 7) return "AAA";
  if (ratio >= 4.5) return "AA";
  if (ratio >= 3) return "AA large";
  return "échec";
}
