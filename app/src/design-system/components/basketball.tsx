/**
 * Composants propres au métier : marqueur de joueur, terrain 2D (normes FIBA),
 * frise des possessions, scène vidéo avec calque, barre de transport.
 */
import { useRef, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import { cx } from "./cx";
import { readableOn } from "../tokens/contrast";
import { dataPalettes } from "../tokens/tokens";

// ---------------------------------------------------------------------------
// Marqueur de joueur
// ---------------------------------------------------------------------------

export type MarkerShape = "round" | "square" | "diamond";

export interface PlayerMarkerProps {
  number: number | string;
  /** Couleur de l'équipe : valeur (couleur de maillot saisie dans M02) ou variable CSS (`var(--ds-team-us)`). */
  color: string;
  /**
   * Encre du numéro. Calculée automatiquement pour une couleur littérale ;
   * à fournir avec une variable CSS (`var(--ds-on-team-us)`).
   */
  ink?: string;
  /**
   * Forme : complète la couleur pour les personnes ayant un trouble de la
   * vision des couleurs (ENF-38). Convention : équipe suivie = rond,
   * adversaire = carré, arbitre = losange.
   */
  shape?: MarkerShape;
  size?: number;
  selected?: boolean;
  title?: string;
}

export function PlayerMarker({ number, color, ink, shape = "round", size = 26, selected, title }: PlayerMarkerProps) {
  const textColor = ink ?? (color.startsWith("var(") ? "var(--ds-text-inverse)" : readableOn(color));
  return (
    <span
      className={cx("ds-player", shape !== "round" && `ds-player--${shape}`, selected && "is-selected")}
      style={{ "--_size": `${size}px`, background: color, color: textColor } as CSSProperties}
      title={title}
      aria-label={title ?? `Joueur ${number}`}
    >
      <span>{number}</span>
    </span>
  );
}

// ---------------------------------------------------------------------------
// Demi-terrain FIBA (cotes en mètres, panier en haut)
// ---------------------------------------------------------------------------

export interface Shot {
  /** Position en mètres : x de 0 à 15 (largeur), y de 0 à 14 (depuis la ligne de fond). */
  x: number;
  y: number;
  made: boolean;
  id?: string;
}

const W = 15;
const H = 14;
const RIM_Y = 1.575;
const THREE_R = 6.75;
const CORNER_X = 0.9;
const CORNER_Y = RIM_Y + Math.sqrt(THREE_R ** 2 - (W / 2 - CORNER_X) ** 2);

export function HalfCourt({
  shots = [],
  heat,
  selectedShot,
  onShotClick,
  onCourtClick,
  label = "Demi-terrain",
}: {
  shots?: Shot[];
  /** Grille de densité (lignes × colonnes, valeurs 0 à 1) affichée en carte de chaleur. */
  heat?: number[][];
  selectedShot?: string;
  onShotClick?: (shot: Shot) => void;
  /** Clic sur le terrain, en mètres (saisie d'une position de tir, EF-M07-03). */
  onCourtClick?: (pos: { x: number; y: number }) => void;
  label?: string;
}) {
  const ref = useRef<SVGSVGElement>(null);
  const pad = 0.6;
  const seq = dataPalettes.sequential;

  function handleClick(e: MouseEvent<SVGSVGElement>) {
    if (!onCourtClick || !ref.current) return;
    const pt = ref.current.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const m = ref.current.getScreenCTM();
    if (!m) return;
    const p = pt.matrixTransform(m.inverse());
    onCourtClick({ x: Math.round(p.x * 10) / 10, y: Math.round(p.y * 10) / 10 });
  }

  const line = { fill: "none", stroke: "var(--ds-court-line)", strokeWidth: 0.05 } as const;

  return (
    <svg
      ref={ref}
      className="ds-court"
      viewBox={`${-pad} ${-pad} ${W + pad * 2} ${H + pad * 2}`}
      role="img"
      aria-label={label}
      onClick={handleClick}
      style={{ cursor: onCourtClick ? "crosshair" : undefined }}
    >
      <rect x={-pad} y={-pad} width={W + pad * 2} height={H + pad * 2} rx={0.3} fill="var(--ds-court-floor)" />
      {heat &&
        heat.map((row, r) =>
          row.map((v, c) => {
            if (v <= 0.02) return null;
            const cw = W / row.length;
            const ch = H / heat.length;
            const idx = Math.min(seq.length - 1, Math.round(v * (seq.length - 1)));
            return <rect key={`${r}-${c}`} x={c * cw} y={r * ch} width={cw} height={ch} fill={seq[idx]} opacity={0.25 + v * 0.6} />;
          }),
        )}
      {/* Limites */}
      <rect x={0} y={0} width={W} height={H} {...line} />
      {/* Raquette, lancer franc */}
      <rect x={W / 2 - 2.45} y={0} width={4.9} height={5.8} {...line} />
      <circle cx={W / 2} cy={5.8} r={1.8} {...line} />
      {/* Ligne à 3 points */}
      <path
        d={`M${CORNER_X},0 L${CORNER_X},${CORNER_Y.toFixed(3)} A${THREE_R},${THREE_R} 0 0 0 ${W - CORNER_X},${CORNER_Y.toFixed(3)} L${W - CORNER_X},0`}
        {...line}
      />
      {/* Zone de non-charge, planche, cercle */}
      <path d={`M${W / 2 - 1.25},${RIM_Y} A1.25,1.25 0 0 0 ${W / 2 + 1.25},${RIM_Y}`} {...line} />
      <line x1={W / 2 - 0.9} y1={1.2} x2={W / 2 + 0.9} y2={1.2} stroke="var(--ds-court-line)" strokeWidth={0.08} />
      <circle cx={W / 2} cy={RIM_Y} r={0.225} fill="none" stroke="var(--ds-accent)" strokeWidth={0.06} />
      {/* Ligne médiane et rond central */}
      <path d={`M${W / 2 - 1.8},${H} A1.8,1.8 0 0 1 ${W / 2 + 1.8},${H}`} {...line} />
      {/* Tirs : rond plein = réussi, croix = manqué (forme + couleur) */}
      {shots.map((s, i) => {
        const key = s.id ?? String(i);
        const sel = selectedShot !== undefined && selectedShot === s.id;
        const common = {
          style: { cursor: onShotClick ? "pointer" : undefined },
          onClick: (e: MouseEvent) => {
            e.stopPropagation();
            onShotClick?.(s);
          },
        };
        return s.made ? (
          <g key={key} {...common}>
            {sel && <circle cx={s.x} cy={s.y} r={0.42} fill="none" stroke="var(--ds-focus-ring)" strokeWidth={0.07} />}
            <circle cx={s.x} cy={s.y} r={0.24} fill="var(--ds-shot-made)" stroke="var(--ds-court-floor)" strokeWidth={0.05} />
          </g>
        ) : (
          <g key={key} {...common} stroke="var(--ds-shot-missed)" strokeWidth={0.09} strokeLinecap="round">
            {sel && <circle cx={s.x} cy={s.y} r={0.42} fill="none" stroke="var(--ds-focus-ring)" strokeWidth={0.07} />}
            <line x1={s.x - 0.18} y1={s.y - 0.18} x2={s.x + 0.18} y2={s.y + 0.18} />
            <line x1={s.x - 0.18} y1={s.y + 0.18} x2={s.x + 0.18} y2={s.y - 0.18} />
          </g>
        );
      })}
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Frise des possessions (EF-M03-06)
// ---------------------------------------------------------------------------

export interface Possession {
  id: string;
  start: number;
  end: number;
  team: "us" | "them";
}

export interface TimelineEvent {
  t: number;
  kind: "made" | "missed";
  label?: string;
}

function fmt(t: number) {
  const m = Math.floor(t / 60);
  const s = Math.floor(t % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function PossessionTimeline({
  start,
  end,
  possessions,
  events = [],
  current,
  activeId,
  onSeek,
  onSelect,
  labels = { us: "Nous", them: "Adversaire" },
}: {
  start: number;
  end: number;
  possessions: Possession[];
  events?: TimelineEvent[];
  current: number;
  activeId?: string;
  onSeek?: (t: number) => void;
  onSelect?: (p: Possession) => void;
  labels?: { us: string; them: string };
}) {
  const span = end - start;
  const pct = (t: number) => `${((t - start) / span) * 100}%`;
  const step = span > 600 ? 120 : span > 240 ? 60 : 30;
  const ticks: number[] = [];
  for (let t = Math.ceil(start / step) * step; t <= end; t += step) ticks.push(t);

  function seek(e: MouseEvent<HTMLDivElement>) {
    if (!onSeek) return;
    const r = e.currentTarget.getBoundingClientRect();
    onSeek(start + ((e.clientX - r.left) / r.width) * span);
  }

  const lane = (team: "us" | "them") => (
    <div className="ds-timeline__lane">
      <span className="ds-timeline__lane-label">{labels[team]}</span>
      <div className="ds-timeline__track" onClick={seek}>
        {possessions
          .filter((p) => p.team === team)
          .map((p) => (
            <span
              key={p.id}
              className={cx("ds-timeline__seg", activeId === p.id && "is-active")}
              style={{
                left: pct(p.start),
                width: `calc(${pct(p.end)} - ${pct(p.start)})`,
                background: team === "us" ? "var(--ds-team-us)" : "var(--ds-team-them)",
              }}
              title={`${labels[team]} · ${fmt(p.start)} → ${fmt(p.end)}`}
              onClick={(e) => {
                e.stopPropagation();
                onSelect?.(p);
              }}
            />
          ))}
        <span className="ds-timeline__playhead" style={{ left: pct(current) }} />
      </div>
    </div>
  );

  return (
    <div className="ds-timeline">
      <div className="ds-timeline__lane">
        <span />
        <div className="ds-timeline__ruler">
          {ticks.map((t) => (
            <span key={t} className="ds-timeline__tick" style={{ left: pct(t) }}>
              {fmt(t)}
            </span>
          ))}
        </div>
      </div>
      {lane("us")}
      {lane("them")}
      <div className="ds-timeline__lane">
        <span className="ds-timeline__lane-label">Tirs</span>
        <div className="ds-timeline__track" onClick={seek}>
          {events.map((ev, i) => (
            <span
              key={i}
              className={cx("ds-timeline__event", `ds-timeline__event--${ev.kind}`)}
              style={{ left: pct(ev.t) }}
              title={ev.label ?? (ev.kind === "made" ? "Tir réussi" : "Tir manqué")}
            />
          ))}
          <span className="ds-timeline__playhead" style={{ left: pct(current) }} />
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Scène vidéo et barre de transport
// ---------------------------------------------------------------------------

export interface OverlayPlayer {
  id: string;
  /** Position en % de l'image. */
  x: number;
  y: number;
  number: number | string;
  team: "us" | "them" | "ref";
  confidence?: number;
}

export function VideoStage({
  children,
  players = [],
  showOverlay = true,
  selectedId,
  hud,
  style,
  className,
}: {
  /** L'élément média (<video>, <canvas>, image). */
  children?: ReactNode;
  players?: OverlayPlayer[];
  showOverlay?: boolean;
  selectedId?: string;
  hud?: { tl?: ReactNode; tr?: ReactNode; bl?: ReactNode; br?: ReactNode };
  style?: CSSProperties;
  className?: string;
}) {
  const color = { us: "var(--ds-video-team-us)", them: "var(--ds-video-team-them)", ref: "var(--ds-video-ref)" };
  const shape: Record<OverlayPlayer["team"], MarkerShape> = { us: "round", them: "square", ref: "diamond" };
  return (
    <div className={cx("ds-stage", className)} style={style}>
      {children}
      {showOverlay && (
        <div className="ds-stage__overlay" aria-hidden>
          {players.map((p) => (
            <div
              key={p.id}
              style={{ position: "absolute", left: `${p.x}%`, top: `${p.y}%`, transform: "translate(-50%, -100%)", display: "grid", justifyItems: "center", gap: 3 }}
            >
              <ResolvedMarker number={p.number} cssColor={color[p.team]} shape={shape[p.team]} selected={selectedId === p.id} />
              {/* Ellipse au sol (EF-M03-03) */}
              <span
                style={{
                  width: 34,
                  height: 10,
                  borderRadius: "50%",
                  border: `2px solid ${color[p.team]}`,
                  opacity: p.confidence !== undefined && p.confidence < 0.5 ? 0.45 : 0.95,
                  borderStyle: p.confidence !== undefined && p.confidence < 0.5 ? "dashed" : "solid",
                }}
              />
            </div>
          ))}
        </div>
      )}
      {hud?.tl && <div className="ds-stage__hud ds-stage__hud--tl">{hud.tl}</div>}
      {hud?.tr && <div className="ds-stage__hud ds-stage__hud--tr">{hud.tr}</div>}
      {hud?.bl && <div className="ds-stage__hud ds-stage__hud--bl">{hud.bl}</div>}
      {hud?.br && <div className="ds-stage__hud ds-stage__hud--br">{hud.br}</div>}
    </div>
  );
}

/** Variante du marqueur qui accepte une variable CSS (couleur non connue en JS). */
function ResolvedMarker({ number, cssColor, shape, selected }: { number: number | string; cssColor: string; shape: MarkerShape; selected?: boolean }) {
  return (
    <span
      className={cx("ds-player", shape !== "round" && `ds-player--${shape}`, selected && "is-selected")}
      style={{ "--_size": "22px", background: cssColor, color: "var(--ds-video-ink)" } as CSSProperties}
    >
      <span>{number}</span>
    </span>
  );
}

export function Transport({ children }: { children: ReactNode }) {
  return <div className="ds-transport">{children}</div>;
}

export function Timecode({ current, total, frame }: { current: number; total: number; frame?: number }) {
  const f = (t: number) => {
    const h = Math.floor(t / 3600);
    const m = Math.floor((t % 3600) / 60);
    const s = Math.floor(t % 60);
    return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };
  return (
    <span className="ds-transport__time">
      <b>{f(current)}</b>
      {frame !== undefined && <span>.{String(frame).padStart(2, "0")}</span>} / {f(total)}
    </span>
  );
}
