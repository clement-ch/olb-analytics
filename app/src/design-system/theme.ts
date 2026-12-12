/**
 * Pilotage du thème, de l'identité et de la densité depuis React.
 * Les préférences sont posées en attributs sur <html> pour que tout le CSS
 * (y compris hors de l'arbre React) en profite.
 */
import { useCallback, useEffect, useState } from "react";
import { resolveTheme, type BrandName, type ThemeName } from "./tokens/tokens";

export type Density = "comfortable" | "compact";

export interface Appearance {
  theme: ThemeName;
  brand: BrandName;
  density: Density;
}

const KEY = "ds.appearance";
const DEFAULT: Appearance = { theme: "dark", brand: "olb", density: "comfortable" };

function read(): Appearance {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...DEFAULT, ...JSON.parse(raw) } : DEFAULT;
  } catch {
    return DEFAULT;
  }
}

export function applyAppearance(a: Appearance, root: HTMLElement = document.documentElement) {
  root.dataset.theme = a.theme;
  root.dataset.brand = a.brand;
  root.dataset.density = a.density;
}

/** État d'apparence persistant (stockage local du poste). */
export function useAppearance() {
  const [appearance, setAppearance] = useState<Appearance>(read);
  useEffect(() => {
    applyAppearance(appearance);
    try {
      localStorage.setItem(KEY, JSON.stringify(appearance));
    } catch {
      /* stockage indisponible : on garde l'état en mémoire */
    }
  }, [appearance]);
  const update = useCallback((patch: Partial<Appearance>) => setAppearance((a) => ({ ...a, ...patch })), []);
  return { ...appearance, update, colors: resolveTheme(appearance.theme, appearance.brand) };
}
