/**
 * Design system de l'application d'analyse.
 *
 * Usage :
 *   import "./design-system/styles.css";        // une fois, au point d'entrée
 *   import { Button, Panel, useTheme } from "./design-system";
 *
 * Thème et identité se pilotent par attributs sur <html> :
 *   data-theme="dark" | "light"     (sombre par défaut)
 *   data-brand="olb" | "neutre"     (olb par défaut)
 *   data-density="comfortable" | "compact"
 */
export * from "./components/core";
export * from "./components/data";
export * from "./components/basketball";
export * from "./components/shell";
export { cx } from "./components/cx";
export * from "./theme";
export * as tokens from "./tokens/tokens";
export { contrastRatio, readableOn, wcagLevel } from "./tokens/contrast";
