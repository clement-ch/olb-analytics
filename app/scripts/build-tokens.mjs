#!/usr/bin/env node
/**
 * Génère src/design-system/tokens/tokens.css et docs/design-system/CONTRASTES.md
 * à partir de src/design-system/tokens/tokens.ts, puis vérifie les contrastes.
 *
 *   npm run tokens          → écrit les fichiers
 *   npm run tokens:check    → échoue si les fichiers ne sont pas à jour ou si
 *                             une paire de contraste est sous son seuil
 *
 * Node 22 exécute le TypeScript par effacement des types (--experimental-strip-types).
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const appDir = resolve(here, "..");
const t = await import(resolve(appDir, "src/design-system/tokens/tokens.ts"));
const c = await import(resolve(appDir, "src/design-system/tokens/contrast.ts"));

const check = process.argv.includes("--check");
const cssPath = resolve(appDir, "src/design-system/tokens/tokens.css");
const reportPath = resolve(appDir, "../docs/design-system/CONTRASTES.md");

const kebab = (k) => String(k).replace(/\./g, "_");
const block = (selector, entries, indent = "") =>
  `${indent}${selector} {\n${entries.map(([k, v]) => `${indent}  ${k}: ${v};`).join("\n")}\n${indent}}\n`;

// --- Cohérence des thèmes ----------------------------------------------------
const darkKeys = Object.keys(t.themes.dark).sort();
const lightKeys = Object.keys(t.themes.light).sort();
if (darkKeys.join() !== lightKeys.join()) {
  console.error("Les thèmes sombre et clair ne déclarent pas les mêmes clés.");
  process.exit(1);
}

// --- CSS ---------------------------------------------------------------------
const statics = [
  ...Object.entries(t.fontFamily).map(([k, v]) => [`--ds-font-${k}`, v]),
  ...Object.entries(t.fontStretch).map(([k, v]) => [`--ds-stretch-${k}`, v]),
  ...Object.entries(t.fontWeight).map(([k, v]) => [`--ds-weight-${k}`, v]),
  ...Object.entries(t.fontSize).map(([k, v]) => [`--ds-fs-${k}`, v]),
  ...Object.entries(t.lineHeight).map(([k, v]) => [`--ds-lh-${k}`, v]),
  ...Object.entries(t.letterSpacing).map(([k, v]) => [`--ds-ls-${k}`, v]),
  ...Object.entries(t.space).map(([k, v]) => [`--ds-space-${kebab(k)}`, v]),
  ...Object.entries(t.radius).map(([k, v]) => [`--ds-radius-${k}`, v]),
  ...Object.entries(t.motion.duration).map(([k, v]) => [`--ds-duration-${k}`, v]),
  ...Object.entries(t.motion.easing).map(([k, v]) => [`--ds-ease-${k}`, v]),
  ...Object.entries(t.zIndex).map(([k, v]) => [`--ds-z-${k.replace(/[A-Z]/g, (m) => "-" + m.toLowerCase())}`, v]),
  ...Object.entries(t.layout).map(([k, v]) => [`--ds-layout-${k.replace(/[A-Z]/g, (m) => "-" + m.toLowerCase())}`, v]),
  ...Object.entries(t.controlHeight.comfortable).map(([k, v]) => [`--ds-control-${k}`, v]),
  ...t.dataPalettes.sequential.map((v, i) => [`--ds-seq-${i + 1}`, v]),
  ...t.dataPalettes.diverging.map((v, i) => [`--ds-div-${i + 1}`, v]),
];
const compact = Object.entries(t.controlHeight.compact).map(([k, v]) => [`--ds-control-${k}`, v]);
const themeEntries = (name) => [
  ["color-scheme", name],
  ...Object.entries(t.themes[name]).map(([k, v]) => [`--ds-${k}`, v]),
  ...Object.entries(t.elevation[name]).map(([k, v]) => [`--ds-elevation-${k}`, v]),
  ...t.dataPalettes.categorical[name].map((v, i) => [`--ds-cat-${i + 1}`, v]),
];
const brandEntries = (brand, name) =>
  Object.entries(t.brands[brand][name] ?? {}).map(([k, v]) => [`--ds-${k}`, v]);

let css = `/* FICHIER GÉNÉRÉ par scripts/build-tokens.mjs à partir de tokens.ts — ne pas éditer. */\n\n`;
css += block(":root", statics);
css += "\n" + block(`[data-density="compact"]`, compact);
css += "\n/* Thème sombre : thème par défaut de l'application */\n";
css += block(`:root,\n[data-theme="dark"]`, themeEntries("dark"));
css += "\n" + block(`[data-theme="light"]`, themeEntries("light"));
for (const brand of Object.keys(t.brands)) {
  const d = brandEntries(brand, "dark");
  const l = brandEntries(brand, "light");
  if (d.length) css += `\n/* Identité « ${brand} » */\n` + block(`[data-brand="${brand}"]:not([data-theme="light"])`, d);
  if (l.length) css += "\n" + block(`[data-brand="${brand}"][data-theme="light"]`, l);
}

// --- Contrastes -----------------------------------------------------------------
const rows = [];
let failures = 0;
for (const brand of Object.keys(t.brands)) {
  for (const theme of ["dark", "light"]) {
    const resolved = t.resolveTheme(theme, brand);
    for (const [fg, bg, min, label] of t.contrastPairs) {
      // Les fonds semi-transparents sont d'abord composés sur la surface 1.
      const bgValue = resolved[bg].startsWith("rgba")
        ? (() => {
            const f = c.flatten(resolved[bg], resolved["surface-1"]);
            return `rgb(${f.r.toFixed(0)}, ${f.g.toFixed(0)}, ${f.b.toFixed(0)})`;
          })()
        : resolved[bg];
      const ratio = c.contrastRatio(resolved[fg], bgValue);
      const ok = ratio >= min;
      if (!ok) failures++;
      rows.push({ brand, theme, fg, bg, min, label, ratio, ok, fgv: resolved[fg], bgv: resolved[bg] });
    }
  }
}

const themeLabel = { dark: "Sombre", light: "Clair" };
let md = `# Rapport de contraste des jetons\n\n`;
md += `> Fichier généré par \`npm run tokens\` (app/scripts/build-tokens.mjs). Ne pas éditer à la main.\n\n`;
md += `Seuils WCAG 2.2 : 4,5:1 pour le texte courant, 3:1 pour le texte large et les éléments graphiques (1.4.11), 7:1 visé pour le texte principal (AAA). Les fonds semi-transparents sont composés sur \`surface-1\` avant le calcul.\n\n`;
md += `**Résultat : ${rows.length - failures} paires conformes sur ${rows.length}${failures ? ` — ${failures} ÉCHEC(S)` : ""}.**\n\n`;
for (const brand of Object.keys(t.brands)) {
  for (const theme of ["dark", "light"]) {
    md += `## Identité « ${brand} », thème ${themeLabel[theme].toLowerCase()}\n\n`;
    md += `| Usage | Premier plan | Fond | Ratio | Seuil | Niveau |\n|---|---|---|---:|---:|---|\n`;
    for (const r of rows.filter((x) => x.brand === brand && x.theme === theme)) {
      md += `| ${r.label} | \`${r.fg}\` ${r.fgv} | \`${r.bg}\` ${r.bgv} | ${r.ratio.toFixed(2)} | ${r.min} | ${r.ok ? c.wcagLevel(r.ratio) : "**ÉCHEC**"} |\n`;
    }
    md += "\n";
  }
}

// --- Écriture ou vérification -----------------------------------------------
if (check) {
  const stale = [
    [cssPath, css],
    [reportPath, md],
  ].filter(([path, content]) => !existsSync(path) || readFileSync(path, "utf8") !== content);
  for (const [path] of stale) console.error(`Fichier non à jour : ${path} (lancer npm run tokens)`);
  if (failures) for (const r of rows.filter((x) => !x.ok)) console.error(`Contraste insuffisant [${r.brand}/${r.theme}] ${r.label} : ${r.ratio.toFixed(2)} < ${r.min}`);
  if (stale.length || failures) process.exit(1);
  console.log(`Jetons à jour ; ${rows.length} paires de contraste conformes.`);
} else {
  writeFileSync(cssPath, css);
  writeFileSync(reportPath, md);
  console.log(`tokens.css et CONTRASTES.md écrits ; ${rows.length - failures}/${rows.length} paires conformes.`);
  for (const r of rows.filter((x) => !x.ok)) console.log(`  ÉCHEC [${r.brand}/${r.theme}] ${r.label} : ${r.fg} ${r.fgv} sur ${r.bg} ${r.bgv} = ${r.ratio.toFixed(2)} < ${r.min}`);
  if (failures) process.exit(1);
}
