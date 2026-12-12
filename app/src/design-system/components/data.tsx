/**
 * Composants de données et de retour : indicateurs, carte de match, tableau
 * dense, confiance du moteur, statut de validation, progression, alertes.
 */
import { useMemo, useState, type ReactNode } from "react";
import { AlertTriangle, ArrowDownRight, ArrowUpRight, CheckCircle2, Info, OctagonAlert, X } from "lucide-react";
import { Badge, Button } from "./core";
import { cx } from "./cx";
import { readableOn } from "../tokens/contrast";

// ---------------------------------------------------------------------------
// Mini-courbe
// ---------------------------------------------------------------------------

export function Sparkline({ values, color = "var(--ds-accent)", height = 28 }: { values: number[]; color?: string; height?: number }) {
  const w = 120;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const pts = values.map((v, i) => [(i / (values.length - 1)) * w, height - 2 - ((v - min) / span) * (height - 4)] as const);
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const last = pts[pts.length - 1];
  return (
    <svg className="ds-stat__spark" viewBox={`0 0 ${w} ${height}`} preserveAspectRatio="none" aria-hidden>
      <path d={`${d} L${w},${height} L0,${height} Z`} fill={color} opacity={0.12} />
      <path d={d} fill="none" stroke={color} strokeWidth={1.5} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
      <circle cx={last[0]} cy={last[1]} r={2.5} fill={color} />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Qualité des données (EF-M08-09)
// ---------------------------------------------------------------------------

export type DataSource = "public" | "manuel" | "vision-validee" | "vision-brute";

const sourceLabel: Record<DataSource, { label: string; tone: "neutral" | "info" | "success" | "warning" }> = {
  public: { label: "Données publiques", tone: "neutral" },
  manuel: { label: "Codage manuel", tone: "info" },
  "vision-validee": { label: "Vision validée", tone: "success" },
  "vision-brute": { label: "Vision non validée", tone: "warning" },
};

export function DataQuality({ source, sample }: { source: DataSource; sample?: number }) {
  const s = sourceLabel[source];
  return (
    <span style={{ display: "inline-flex", gap: 6, alignItems: "center" }}>
      <Badge tone={s.tone} dot>
        {s.label}
      </Badge>
      {sample !== undefined && <span className="ds-num">n = {sample}</span>}
    </span>
  );
}

// ---------------------------------------------------------------------------
// Tuile indicateur
// ---------------------------------------------------------------------------

export interface StatTileProps {
  label: ReactNode;
  value: ReactNode;
  unit?: ReactNode;
  /** Écart en points ou en %, signé. */
  delta?: number;
  deltaLabel?: ReactNode;
  /** Inverse la lecture du delta (ex. pertes de balle : une baisse est positive). */
  lowerIsBetter?: boolean;
  trend?: number[];
  footer?: ReactNode;
  highlight?: boolean;
  icon?: ReactNode;
}

export function StatTile({ label, value, unit, delta, deltaLabel, lowerIsBetter, trend, footer, highlight, icon }: StatTileProps) {
  const good = delta === undefined ? undefined : lowerIsBetter ? delta < 0 : delta > 0;
  return (
    <div className={cx("ds-stat", highlight && "ds-stat--highlight")}>
      <div className="ds-stat__label">
        {icon}
        {label}
      </div>
      <div className="ds-stat__value">
        <span className="ds-figure ds-figure--lg">{value}</span>
        {unit && <span className="ds-stat__unit">{unit}</span>}
      </div>
      {trend && <Sparkline values={trend} />}
      {(delta !== undefined || footer) && (
        <div className="ds-stat__foot">
          {delta !== undefined && (
            <span className={cx("ds-stat__delta", good ? "ds-stat__delta--up" : "ds-stat__delta--down")}>
              {delta > 0 ? <ArrowUpRight aria-hidden /> : <ArrowDownRight aria-hidden />}
              <span className="ds-num">
                {delta > 0 ? "+" : ""}
                {delta.toLocaleString("fr-FR")}
              </span>
            </span>
          )}
          {deltaLabel && <span>{deltaLabel}</span>}
          {footer}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Carte de match (reprise de « olb-match-card » du site)
// ---------------------------------------------------------------------------

export interface TeamLine {
  name: string;
  short: string;
  color: string;
  score?: number;
}

export function TeamMark({ short, color }: { short: string; color: string }) {
  return (
    <span className="ds-team-mark" style={{ background: color, color: readableOn(color) }} aria-hidden>
      {short}
    </span>
  );
}

export function MatchCard({
  day,
  month,
  home,
  away,
  meta,
  upcoming,
}: {
  day: string;
  month: string;
  home: TeamLine;
  away: TeamLine;
  meta?: ReactNode;
  upcoming?: boolean;
}) {
  const winner = home.score !== undefined && away.score !== undefined ? (home.score > away.score ? "home" : "away") : undefined;
  return (
    <article className={cx("ds-match", upcoming && "ds-match--upcoming")}>
      <div className="ds-match__date">
        <span className="ds-match__day">{day}</span>
        <span className="ds-match__month">{month}</span>
      </div>
      <div className="ds-match__teams">
        {[
          ["home", home],
          ["away", away],
        ].map(([key, t]) => {
          const team = t as TeamLine;
          return (
            <div key={key as string} className={cx("ds-match__team", winner === key && "is-winner")}>
              <TeamMark short={team.short} color={team.color} />
              <span className="ds-match__name">{team.name}</span>
              {team.score !== undefined && <span className="ds-match__score">{team.score}</span>}
            </div>
          );
        })}
      </div>
      {meta && <div className="ds-match__meta">{meta}</div>}
    </article>
  );
}

// ---------------------------------------------------------------------------
// Tableau dense, triable
// ---------------------------------------------------------------------------

export interface Column<Row> {
  key: string;
  header: ReactNode;
  /** Valeur utilisée pour le tri. */
  value?: (row: Row) => number | string;
  render?: (row: Row) => ReactNode;
  numeric?: boolean;
  width?: number | string;
}

export function DataTable<Row>({
  columns,
  rows,
  rowKey,
  highlight,
  selected,
  onSelect,
  initialSort,
  caption,
}: {
  columns: Column<Row>[];
  rows: Row[];
  rowKey: (row: Row) => string;
  /** Ligne(s) mise(s) en avant par un contour (l'équipe suivie, par exemple). */
  highlight?: (row: Row) => boolean;
  selected?: string;
  onSelect?: (key: string) => void;
  initialSort?: { key: string; dir: "asc" | "desc" };
  caption?: string;
}) {
  const [sort, setSort] = useState(initialSort);
  const sorted = useMemo(() => {
    if (!sort) return rows;
    const col = columns.find((c) => c.key === sort.key);
    if (!col?.value) return rows;
    const get = col.value;
    return [...rows].sort((a, b) => {
      const va = get(a);
      const vb = get(b);
      const r = typeof va === "number" && typeof vb === "number" ? va - vb : String(va).localeCompare(String(vb), "fr");
      return sort.dir === "asc" ? r : -r;
    });
  }, [rows, columns, sort]);

  return (
    <div className="ds-table-wrap">
      <table className="ds-table">
        {caption && <caption className="ds-visually-hidden">{caption}</caption>}
        <thead>
          <tr>
            {columns.map((c) => {
              const active = sort?.key === c.key;
              const ariaSort = c.value ? (active ? (sort!.dir === "asc" ? "ascending" : "descending") : "none") : undefined;
              return (
                <th
                  key={c.key}
                  className={c.numeric ? "is-num" : undefined}
                  style={{ width: c.width }}
                  aria-sort={ariaSort}
                  tabIndex={c.value ? 0 : undefined}
                  onClick={
                    c.value
                      ? () => setSort((s) => ({ key: c.key, dir: s?.key === c.key && s.dir === "desc" ? "asc" : "desc" }))
                      : undefined
                  }
                  onKeyDown={(e) => {
                    if (c.value && (e.key === "Enter" || e.key === " ")) {
                      e.preventDefault();
                      setSort((s) => ({ key: c.key, dir: s?.key === c.key && s.dir === "desc" ? "asc" : "desc" }));
                    }
                  }}
                >
                  {c.header}
                  {c.value && <span className="ds-table__sort" aria-hidden>{active ? (sort!.dir === "asc" ? "▲" : "▼") : ""}</span>}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {sorted.map((r) => {
            const k = rowKey(r);
            return (
              <tr
                key={k}
                className={highlight?.(r) ? "is-highlight" : undefined}
                aria-selected={selected === k ? true : undefined}
                onClick={onSelect ? () => onSelect(k) : undefined}
                style={onSelect ? { cursor: "pointer" } : undefined}
              >
                {columns.map((c) => (
                  <td key={c.key} className={c.numeric ? "is-num" : undefined}>
                    {c.render ? c.render(r) : c.value ? c.value(r) : null}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/** Petite barre de proportion à placer dans une cellule. */
export function CellBar({ ratio }: { ratio: number }) {
  return (
    <span className="ds-table__bar" aria-hidden>
      <i style={{ width: `${Math.max(0, Math.min(1, ratio)) * 100}%` }} />
    </span>
  );
}

// ---------------------------------------------------------------------------
// Confiance et validation (moteur de vision, M05 / M06)
// ---------------------------------------------------------------------------

export function Confidence({ value, showValue = true }: { value: number; showValue?: boolean }) {
  const level = value >= 0.8 ? 3 : value >= 0.5 ? 2 : 1;
  const color = level === 3 ? "var(--ds-confidence-high)" : level === 2 ? "var(--ds-confidence-mid)" : "var(--ds-confidence-low)";
  const label = level === 3 ? "élevée" : level === 2 ? "moyenne" : "faible";
  return (
    <span className="ds-confidence" style={{ color }} title={`Confiance ${label}`}>
      <span className="ds-confidence__bars" aria-hidden>
        {[1, 2, 3].map((i) => (
          <span key={i} className={cx("ds-confidence__bar", i <= level && "is-on")} />
        ))}
      </span>
      {showValue && <span className="ds-num">{Math.round(value * 100)} %</span>}
      <span className="ds-visually-hidden">Confiance {label}</span>
    </span>
  );
}

export type ValidationState = "a-valider" | "partiel" | "valide" | "rejete";

export function ValidationBadge({ state }: { state: ValidationState }) {
  const map = {
    "a-valider": { tone: "neutral" as const, label: "À valider", outline: true },
    partiel: { tone: "warning" as const, label: "Partiellement validé", outline: false },
    valide: { tone: "success" as const, label: "Validé", outline: false },
    rejete: { tone: "danger" as const, label: "Rejeté", outline: false },
  }[state];
  return (
    <Badge tone={map.tone} outline={map.outline} dot>
      {map.label}
    </Badge>
  );
}

// ---------------------------------------------------------------------------
// Progression d'une tâche longue (ENF-40 : visible et annulable)
// ---------------------------------------------------------------------------

export function TaskProgress({
  label,
  value,
  detail,
  onCancel,
}: {
  label: ReactNode;
  /** 0 à 1 ; `undefined` = indéterminé. */
  value?: number;
  detail?: ReactNode;
  onCancel?: () => void;
}) {
  return (
    <div className={cx("ds-progress", value === undefined && "ds-progress--indeterminate")}>
      <div className="ds-progress__row">
        <span className="ds-progress__label">{label}</span>
        {value !== undefined && <span className="ds-num ds-muted">{Math.round(value * 100)} %</span>}
        {onCancel && (
          <Button size="sm" variant="ghost" onClick={onCancel}>
            Annuler
          </Button>
        )}
      </div>
      <div
        className="ds-progress__track"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={value === undefined ? undefined : Math.round(value * 100)}
      >
        <div className="ds-progress__fill" style={{ width: `${(value ?? 0) * 100}%` }} />
      </div>
      {detail && <span className="ds-caption">{detail}</span>}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Alertes, notifications, états vides, squelettes
// ---------------------------------------------------------------------------

const alertIcon = { info: Info, success: CheckCircle2, warning: AlertTriangle, danger: OctagonAlert };

export function Alert({
  tone = "info",
  title,
  children,
  action,
}: {
  tone?: "info" | "success" | "warning" | "danger";
  title?: ReactNode;
  children?: ReactNode;
  action?: ReactNode;
}) {
  const Icon = alertIcon[tone];
  return (
    <div className={`ds-alert ds-alert--${tone}`} role={tone === "danger" ? "alert" : "status"}>
      <Icon aria-hidden />
      <div>
        {title && <div className="ds-alert__title">{title}</div>}
        {children && <div className="ds-alert__text">{children}</div>}
      </div>
      {action}
    </div>
  );
}

export function Toast({ children, onClose, action }: { children: ReactNode; onClose?: () => void; action?: ReactNode }) {
  return (
    <div className="ds-toast" role="status">
      <CheckCircle2 aria-hidden />
      <span className="ds-toast__text">{children}</span>
      {action}
      {onClose && (
        <Button size="sm" variant="ghost" className="ds-btn--icon" aria-label="Fermer" onClick={onClose}>
          <X />
        </Button>
      )}
    </div>
  );
}

export function EmptyState({ icon, title, children, action }: { icon?: ReactNode; title: ReactNode; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="ds-empty">
      {icon}
      <div className="ds-empty__title">{title}</div>
      {children && <div className="ds-caption">{children}</div>}
      {action}
    </div>
  );
}

export function Skeleton({ width = "100%", height = 12 }: { width?: number | string; height?: number | string }) {
  return <div className="ds-skeleton" style={{ width, height }} aria-hidden />;
}
