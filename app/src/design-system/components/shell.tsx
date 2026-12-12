/**
 * Coque d'application : bandeau de marque, barre supérieure, navigation latérale.
 */
import type { ReactNode } from "react";
import { cx } from "./cx";

export function AppShell({
  brand,
  topbar,
  nav,
  children,
  collapsed,
}: {
  brand: ReactNode;
  topbar: ReactNode;
  nav: ReactNode;
  children: ReactNode;
  collapsed?: boolean;
}) {
  return (
    <div className={cx("ds-shell", collapsed && "ds-shell--collapsed")}>
      <div className="ds-shell__brand">{brand}</div>
      <header className="ds-shell__topbar">{topbar}</header>
      <nav className="ds-shell__nav" aria-label="Navigation principale">
        {nav}
      </nav>
      <main className="ds-shell__main">{children}</main>
    </div>
  );
}

/**
 * Logotype texte du produit. N'utilise PAS le blason du club : celui-ci
 * appartient à l'Orléans Loiret Basket et se branche via `mark` si le club
 * l'autorise (voir docs/DESIGN_SYSTEM.md, « Propriété de l'identité »).
 */
export function Wordmark({ name, tagline, mark }: { name: string; tagline?: string; mark?: ReactNode }) {
  return (
    <>
      {mark}
      <span className="ds-shell__wordmark">
        {name}
        {tagline && <small>{tagline}</small>}
      </span>
    </>
  );
}

export function NavGroup({ label }: { label: string }) {
  return <div className="ds-nav-group ds-overline">{label}</div>;
}

export function NavItem({
  icon,
  children,
  active,
  count,
  onClick,
}: {
  icon?: ReactNode;
  children: ReactNode;
  active?: boolean;
  count?: number;
  onClick?: () => void;
}) {
  return (
    <button type="button" className="ds-nav-item" aria-current={active ? "page" : undefined} onClick={onClick}>
      {icon}
      <span>{children}</span>
      {count !== undefined && <span className="ds-nav-item__count">{count}</span>}
    </button>
  );
}
