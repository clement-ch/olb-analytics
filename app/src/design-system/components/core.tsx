/**
 * Composants de base : bouton, badges, puces, contrôle segmenté, onglets,
 * champs, panneaux, titres de section.
 */
import {
  forwardRef,
  useId,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
} from "react";
import { cx } from "./cx";

// ---------------------------------------------------------------------------
// Bouton
// ---------------------------------------------------------------------------

export type ButtonVariant = "primary" | "secondary" | "ghost" | "brand" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Icône placée avant le libellé. */
  icon?: ReactNode;
  /** Icône placée après le libellé. */
  iconEnd?: ReactNode;
  block?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "secondary", size = "md", icon, iconEnd, block, className, children, type = "button", ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={cx("ds-btn", `ds-btn--${variant}`, size !== "md" && `ds-btn--${size}`, block && "ds-btn--block", className)}
      {...rest}
    >
      {icon}
      {children}
      {iconEnd}
    </button>
  );
});

export interface IconButtonProps extends Omit<ButtonProps, "icon" | "iconEnd" | "children"> {
  /** Libellé accessible, obligatoire : le bouton n'a pas de texte visible. */
  label: string;
  children: ReactNode;
  /** Raccourci clavier affiché dans l'infobulle. */
  shortcut?: string;
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { label, shortcut, variant = "ghost", className, children, ...rest },
  ref,
) {
  return (
    <span className="ds-tip" data-tip={shortcut ? `${label} (${shortcut})` : label}>
      <Button ref={ref} variant={variant} aria-label={label} className={cx("ds-btn--icon", className)} {...rest}>
        {children}
      </Button>
    </span>
  );
});

// ---------------------------------------------------------------------------
// Badges et raccourcis
// ---------------------------------------------------------------------------

export type Tone = "neutral" | "accent" | "brand" | "success" | "danger" | "warning" | "info";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: Tone;
  outline?: boolean;
  square?: boolean;
  icon?: ReactNode;
  /** Affiche une pastille de la couleur du ton avant le libellé. */
  dot?: boolean;
}

export function Badge({ tone = "neutral", outline, square, icon, dot, className, children, ...rest }: BadgeProps) {
  return (
    <span
      className={cx(
        "ds-badge",
        tone !== "neutral" && `ds-badge--${tone}`,
        outline && "ds-badge--outline",
        square && "ds-badge--square",
        className,
      )}
      {...rest}
    >
      {dot && <span className="ds-dot" aria-hidden />}
      {icon}
      {children}
    </span>
  );
}

export function Kbd({ children }: { children: ReactNode }) {
  return <kbd className="ds-kbd">{children}</kbd>;
}

// ---------------------------------------------------------------------------
// Puces de filtre, contrôle segmenté, onglets
// ---------------------------------------------------------------------------

export interface ChipProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onChange"> {
  selected?: boolean;
  onChange?: (selected: boolean) => void;
  icon?: ReactNode;
}

export function Chip({ selected = false, onChange, icon, className, children, ...rest }: ChipProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={cx("ds-chip", className)}
      onClick={() => onChange?.(!selected)}
      {...rest}
    >
      {icon}
      {children}
    </button>
  );
}

export interface SegmentedOption<T extends string> {
  value: T;
  label: ReactNode;
  icon?: ReactNode;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  /** Libellé accessible du groupe. */
  label: string;
}) {
  return (
    <div className="ds-segmented" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={o.value === value}
          className="ds-segmented__item"
          onClick={() => onChange(o.value)}
        >
          {o.icon}
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Tabs<T extends string>({
  tabs,
  value,
  onChange,
  label,
}: {
  tabs: { value: T; label: ReactNode }[];
  value: T;
  onChange: (value: T) => void;
  label: string;
}) {
  return (
    <div className="ds-tabs" role="tablist" aria-label={label}>
      {tabs.map((t) => (
        <button
          key={t.value}
          type="button"
          role="tab"
          aria-selected={t.value === value}
          tabIndex={t.value === value ? 0 : -1}
          className="ds-tabs__tab"
          onClick={() => onChange(t.value)}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Champs
// ---------------------------------------------------------------------------

interface FieldShellProps {
  label?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
}

export interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement>, FieldShellProps {
  icon?: ReactNode;
}

export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(function TextField(
  { label, hint, error, icon, id, className, ...rest },
  ref,
) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const input = (
    <input
      ref={ref}
      id={inputId}
      className={cx("ds-input", className)}
      aria-invalid={error ? true : undefined}
      aria-describedby={hint || error ? `${inputId}-desc` : undefined}
      {...rest}
    />
  );
  return (
    <div className="ds-field">
      {label && (
        <label className="ds-field__label" htmlFor={inputId}>
          {label}
        </label>
      )}
      {icon ? (
        <div className="ds-input-wrap">
          {icon}
          {input}
        </div>
      ) : (
        input
      )}
      {(error || hint) && (
        <span id={`${inputId}-desc`} className={error ? "ds-field__error" : "ds-field__hint"}>
          {error ?? hint}
        </span>
      )}
    </div>
  );
});

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement>, FieldShellProps {}

export function Select({ label, hint, error, id, className, children, ...rest }: SelectProps) {
  const autoId = useId();
  const selectId = id ?? autoId;
  return (
    <div className="ds-field">
      {label && (
        <label className="ds-field__label" htmlFor={selectId}>
          {label}
        </label>
      )}
      <select id={selectId} className={cx("ds-select", className)} {...rest}>
        {children}
      </select>
      {(error || hint) && <span className={error ? "ds-field__error" : "ds-field__hint"}>{error ?? hint}</span>}
    </div>
  );
}

export function Checkbox({ label, ...rest }: InputHTMLAttributes<HTMLInputElement> & { label: ReactNode }) {
  return (
    <label className="ds-check">
      <input type="checkbox" {...rest} />
      {label}
    </label>
  );
}

export function Switch({ label, ...rest }: InputHTMLAttributes<HTMLInputElement> & { label: ReactNode }) {
  return (
    <label className="ds-switch">
      <input type="checkbox" role="switch" {...rest} />
      {label}
    </label>
  );
}

// ---------------------------------------------------------------------------
// Panneaux et titres
// ---------------------------------------------------------------------------

export interface PanelProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  title?: ReactNode;
  icon?: ReactNode;
  actions?: ReactNode;
  footer?: ReactNode;
  variant?: "default" | "raised" | "brand";
  /** Corps sans marge intérieure (tableaux, vidéo). */
  flush?: boolean;
}

export function Panel({ title, icon, actions, footer, variant = "default", flush, className, children, ...rest }: PanelProps) {
  return (
    <section className={cx("ds-panel", variant !== "default" && `ds-panel--${variant}`, className)} {...rest}>
      {(title || actions) && (
        <header className="ds-panel__header">
          {icon}
          <h3 className="ds-panel__title">{title}</h3>
          {actions && <div className="ds-panel__actions">{actions}</div>}
        </header>
      )}
      <div className={cx("ds-panel__body", flush && "ds-panel__body--flush")}>{children}</div>
      {footer && <footer className="ds-panel__footer">{footer}</footer>}
    </section>
  );
}

/**
 * Titre de section façon site du club : capitales très larges ; le mot entre
 * `<em>` prend la couleur d'accent (« ACTUS À LA <em>UNE</em> »).
 */
export function SectionTitle({ children, meta, as: Tag = "h2" }: { children: ReactNode; meta?: ReactNode; as?: "h1" | "h2" | "h3" }) {
  return (
    <div className="ds-section-title">
      <Tag className="ds-section-title__text">{children}</Tag>
      {meta && <span className="ds-section-title__meta">{meta}</span>}
    </div>
  );
}
