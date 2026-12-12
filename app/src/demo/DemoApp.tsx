/**
 * Page de démonstration du design system.
 * Lancement : `npm run dev` puis http://127.0.0.1:1420/design-system.html
 * Version autonome (un seul fichier HTML) : `npm run build:demo`.
 */
import { useState, type ReactNode } from "react";
import {
  BarChart3,
  Brush,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Download,
  Eye,
  FileText,
  Film,
  Filter,
  FolderOpen,
  Layers,
  ListChecks,
  Moon,
  Pause,
  Play,
  Plus,
  Repeat,
  Rows3,
  Rows4,
  Search,
  Settings,
  SkipBack,
  SkipForward,
  Sun,
  Target,
  Users,
  Video,
} from "lucide-react";
import {
  Alert,
  AppShell,
  Badge,
  Button,
  CellBar,
  Checkbox,
  Chip,
  Confidence,
  DataQuality,
  DataTable,
  EmptyState,
  HalfCourt,
  IconButton,
  Kbd,
  MatchCard,
  NavGroup,
  NavItem,
  Panel,
  PlayerMarker,
  PossessionTimeline,
  SectionTitle,
  SegmentedControl,
  Select,
  Skeleton,
  StatTile,
  Switch,
  Tabs,
  TaskProgress,
  TeamMark,
  TextField,
  Timecode,
  Toast,
  Transport,
  ValidationBadge,
  VideoStage,
  Wordmark,
  contrastRatio,
  tokens,
  useAppearance,
  wcagLevel,
  type Column,
  type Shot,
} from "../design-system";
import { heat, overlayPlayers, players, possessions, shots, standings, timelineEvents, type PlayerRow, type StandingRow } from "./data";

type Screen = "lecteur" | "stats" | "composants" | "fondations" | "reprise";

export function DemoApp() {
  const ap = useAppearance();
  const [screen, setScreen] = useState<Screen>("lecteur");

  return (
    <AppShell
      brand={<Wordmark name="OLB Analytics" tagline="Analyse vidéo" mark={<BrandMark />} />}
      topbar={
        <>
          <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
            <span className="ds-overline">Match</span>
            <span className="ds-body-strong" style={{ whiteSpace: "nowrap" }}>
              J14 · Équipe suivie – Adversaire C
            </span>
            <DataQuality source="vision-brute" sample={142} />
          </div>
          <div style={{ flex: 1 }} />
          <div style={{ width: 240 }}>
            <TextField aria-label="Rechercher" placeholder="Rechercher un joueur, un match…" icon={<Search />} />
          </div>
          <SegmentedControl
            label="Thème"
            value={ap.theme}
            onChange={(theme) => ap.update({ theme })}
            options={[
              { value: "dark", label: "Sombre", icon: <Moon /> },
              { value: "light", label: "Clair", icon: <Sun /> },
            ]}
          />
          <SegmentedControl
            label="Identité"
            value={ap.brand}
            onChange={(brand) => ap.update({ brand })}
            options={[
              { value: "olb", label: "Club" },
              { value: "neutre", label: "Neutre" },
            ]}
          />
          <SegmentedControl
            label="Densité"
            value={ap.density}
            onChange={(density) => ap.update({ density })}
            options={[
              { value: "comfortable", label: "", icon: <Rows3 aria-label="Confortable" /> },
              { value: "compact", label: "", icon: <Rows4 aria-label="Compacte" /> },
            ]}
          />
        </>
      }
      nav={
        <>
          <NavGroup label="Analyse" />
          <NavItem icon={<Video />} active={screen === "lecteur"} onClick={() => setScreen("lecteur")}>
            Lecteur et calques
          </NavItem>
          <NavItem icon={<BarChart3 />} active={screen === "stats"} onClick={() => setScreen("stats")}>
            Statistiques
          </NavItem>
          <NavItem icon={<ListChecks />} count={23}>
            Validation
          </NavItem>
          <NavItem icon={<Target />}>Scouting</NavItem>
          <NavItem icon={<Film />}>Clips et playlists</NavItem>
          <NavItem icon={<FileText />}>Rapports</NavItem>
          <NavGroup label="Données" />
          <NavItem icon={<FolderOpen />} count={38}>
            Bibliothèque
          </NavItem>
          <NavItem icon={<Users />}>Équipes et effectifs</NavItem>
          <NavGroup label="Design system" />
          <NavItem icon={<Layers />} active={screen === "composants"} onClick={() => setScreen("composants")}>
            Composants
          </NavItem>
          <NavItem icon={<Brush />} active={screen === "fondations"} onClick={() => setScreen("fondations")}>
            Fondations
          </NavItem>
          <NavItem icon={<Eye />} active={screen === "reprise"} onClick={() => setScreen("reprise")}>
            Reprise du site
          </NavItem>
          <div style={{ flex: 1 }} />
          <NavItem icon={<Settings />}>Paramètres</NavItem>
        </>
      }
    >
      {screen === "lecteur" && <PlayerScreen />}
      {screen === "stats" && <StatsScreen />}
      {screen === "composants" && <ComponentsScreen />}
      {screen === "fondations" && <FoundationsScreen colors={ap.colors} />}
      {screen === "reprise" && <ReuseScreen />}
    </AppShell>
  );
}

/** Pastille générique du produit (le blason du club n'est pas reproduit). */
function BrandMark() {
  return (
    <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden>
      <circle cx="13" cy="13" r="12" fill="var(--ds-accent)" />
      <path d="M1 13h24M13 1v24M4.5 4.5c4 4 4 13 0 17M21.5 4.5c-4 4-4 13 0 17" stroke="var(--ds-brand)" strokeWidth="1.6" fill="none" />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Écran « Lecteur et calques »
// ---------------------------------------------------------------------------

function BroadcastFrame() {
  // Image de diffusion simulée : parquet en perspective (aucune image réelle).
  return (
    <svg className="ds-stage__media" viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <linearGradient id="crowd" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#141414" />
          <stop offset="1" stopColor="#2a2420" />
        </linearGradient>
        <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8a6440" />
          <stop offset="1" stopColor="#c08d5a" />
        </linearGradient>
      </defs>
      <rect width="160" height="90" fill="url(#crowd)" />
      <polygon points="18,30 142,30 172,92 -12,92" fill="url(#floor)" />
      <g fill="none" stroke="rgba(255,255,255,.75)" strokeWidth=".35">
        <polygon points="22,33 138,33 162,88 -2,88" />
        <line x1="80" y1="33" x2="80" y2="88" />
        <ellipse cx="80" cy="56" rx="9" ry="4.5" />
        <path d="M22,40 Q40,52 30,74" />
        <polygon points="22,46 36,46 34,64 13,64" fill="rgba(106,25,45,.35)" />
      </g>
      <rect x="126" y="6" width="28" height="9" rx="1.5" fill="rgba(0,0,0,.6)" />
      <text x="140" y="12.3" textAnchor="middle" fontSize="4.2" fill="#fff" fontFamily="Fira Mono">
        Q2 06:41
      </text>
    </svg>
  );
}

function PlayerScreen() {
  const [t, setT] = useState(118);
  const [playing, setPlaying] = useState(false);
  const [overlay, setOverlay] = useState(true);
  const [active, setActive] = useState("p6");
  const [selected, setSelected] = useState<string | undefined>("u15");

  return (
    <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) var(--ds-layout-inspector)", gap: 12, padding: 12, height: "100%" }}>
      <div style={{ display: "flex", flexDirection: "column", minHeight: 0, gap: 0, alignSelf: "start" }} className="ds-panel">
        <VideoStage
          players={overlayPlayers}
          showOverlay={overlay}
          selectedId={selected}
          style={{ width: "100%", aspectRatio: "16 / 9", flex: "none", borderRadius: "var(--ds-radius-lg) var(--ds-radius-lg) 0 0" }}
          hud={{
            tl: (
              <>
                <Badge tone="warning" dot>
                  Plan large · calibration 0,82
                </Badge>
              </>
            ),
            br: (
              <span className="ds-mono" style={{ opacity: 0.85 }}>
                image 12 488 · 25 i/s
              </span>
            ),
          }}
        >
          <BroadcastFrame />
        </VideoStage>
        <Transport>
          <IconButton label="Image précédente" shortcut="←" size="sm">
            <ChevronLeft />
          </IconButton>
          <IconButton label="Reculer de 5 s" shortcut="J" size="sm">
            <SkipBack />
          </IconButton>
          <IconButton label={playing ? "Pause" : "Lecture"} shortcut="Espace" variant="primary" onClick={() => setPlaying((p) => !p)}>
            {playing ? <Pause /> : <Play />}
          </IconButton>
          <IconButton label="Avancer de 5 s" shortcut="L" size="sm">
            <SkipForward />
          </IconButton>
          <IconButton label="Image suivante" shortcut="→" size="sm">
            <ChevronRight />
          </IconButton>
          <Timecode current={1800 + t} total={7240} frame={12} />
          <Select aria-label="Vitesse" defaultValue="1" style={{ width: 72, height: "var(--ds-control-sm)" }}>
            {["0.25", "0.5", "1", "2"].map((v) => (
              <option key={v} value={v}>
                {v.replace(".", ",")}×
              </option>
            ))}
          </Select>
          <span className="ds-transport__spacer" />
          <Chip selected={overlay} onChange={setOverlay} icon={<Layers />}>
            Calque joueurs
          </Chip>
          <Chip icon={<Repeat />}>Boucle</Chip>
          <Button size="sm" variant="secondary" icon={<Plus />}>
            Clip
          </Button>
        </Transport>
        <div style={{ borderTop: "1px solid var(--ds-border-subtle)" }}>
          <PossessionTimeline
            start={0}
            end={240}
            current={t}
            possessions={possessions}
            events={timelineEvents}
            activeId={active}
            onSeek={setT}
            onSelect={(p) => {
              setActive(p.id);
              setT(p.start);
            }}
            labels={{ us: "Nous", them: "Adv. C" }}
          />
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 12, minHeight: 0, overflow: "auto" }}>
        <Panel
          title="Possession 6"
          actions={<ValidationBadge state="partiel" />}
          footer={
            <span>
              Pipeline v0.4.2 · modèle détection rfdetr-s · <Kbd>V</Kbd> valider · <Kbd>R</Kbd> rejeter
            </span>
          }
        >
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 12 }}>
            <MiniFact label="Début" value="1:37" />
            <MiniFact label="Durée" value="24 s" />
            <MiniFact label="Issue" value="Tir à 3 pts manqué" />
            <MiniFact label="Passes" value="4" />
          </div>
          <div className="ds-overline" style={{ marginBottom: 6 }}>
            Joueurs détectés
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
            {overlayPlayers
              .filter((p) => p.team !== "ref")
              .slice(0, 6)
              .map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className="ds-nav-item"
                  aria-current={selected === p.id ? "page" : undefined}
                  onClick={() => setSelected(p.id)}
                  style={{ height: 30 }}
                >
                  <PlayerMarker
                    number={p.number}
                    color={p.team === "us" ? "var(--ds-team-us)" : "var(--ds-team-them)"}
                    ink={p.team === "us" ? "var(--ds-on-team-us)" : "var(--ds-on-team-them)"}
                    shape={p.team === "us" ? "round" : "square"}
                    size={20}
                  />
                  <span>{p.team === "us" ? "Nous" : "Adv. C"} · piste {p.id.toUpperCase()}</span>
                  <span style={{ marginLeft: "auto" }}>
                    <Confidence value={p.confidence ?? 1} />
                  </span>
                </button>
              ))}
          </div>
          <div style={{ display: "flex", gap: 6, marginTop: 12 }}>
            <Button variant="primary" size="sm" icon={<ClipboardCheck />}>
              Valider la possession
            </Button>
            <Button variant="ghost" size="sm">
              Corriger
            </Button>
          </div>
        </Panel>

        <Panel title="Tir de la possession" icon={<Target size={14} />}>
          <HalfCourt shots={shots.slice(6, 12)} selectedShot="s9" label="Position du tir sur le demi-terrain" />
          <div style={{ display: "flex", gap: 12, marginTop: 8, flexWrap: "wrap" }} className="ds-caption">
            <span style={{ display: "inline-flex", gap: 4, alignItems: "center" }}>
              <span className="ds-dot" style={{ color: "var(--ds-shot-made)" }} /> Réussi
            </span>
            <span style={{ display: "inline-flex", gap: 4, alignItems: "center" }}>
              <span style={{ color: "var(--ds-shot-missed)", fontWeight: 700 }}>✕</span> Manqué
            </span>
            <span>Clic sur le terrain pour corriger la position</span>
          </div>
        </Panel>

        <Panel title="Tâches en cours">
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <TaskProgress label="Analyse vision · 2e mi-temps" value={0.64} detail="Environ 6 min restantes · GPU" onCancel={() => {}} />
            <TaskProgress label="Copie de travail H.264" detail="Préparation…" onCancel={() => {}} />
          </div>
        </Panel>
      </div>
    </div>
  );
}

function MiniFact({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div style={{ padding: "6px 8px", borderRadius: "var(--ds-radius-md)", background: "var(--ds-surface-2)" }}>
      <div className="ds-caption">{label}</div>
      <div className="ds-body-strong ds-num">{value}</div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Écran « Statistiques »
// ---------------------------------------------------------------------------

function StatsScreen() {
  const [filters, setFilters] = useState({ domicile: true, exterieur: true, q4: false, serre: false });
  const [selected, setSelected] = useState<string | undefined>("b");
  const [shot, setShot] = useState<Shot | undefined>();
  const [tab, setTab] = useState<"joueurs" | "cinq" | "systemes">("joueurs");

  const cols: Column<PlayerRow>[] = [
    { key: "num", header: "N°", width: 44, value: (r) => r.num, render: (r) => <PlayerMarker number={r.num} color="var(--ds-team-us)" ink="var(--ds-on-team-us)" size={22} /> },
    { key: "name", header: "Joueur", value: (r) => r.name, render: (r) => <span className="ds-body-strong">{r.name}</span> },
    { key: "pos", header: "Poste", render: (r) => <span className="ds-muted">{r.pos}</span> },
    { key: "min", header: "Min", numeric: true, value: (r) => r.min, render: (r) => r.min.toLocaleString("fr-FR") },
    { key: "pts", header: "Pts", numeric: true, value: (r) => r.pts, render: (r) => <b>{r.pts.toLocaleString("fr-FR")}</b> },
    {
      key: "fg",
      header: "Tirs %",
      numeric: true,
      value: (r) => r.fg[0] / r.fg[1],
      render: (r) => (
        <>
          {((r.fg[0] / r.fg[1]) * 100).toFixed(1).replace(".", ",")}
          <CellBar ratio={r.fg[0] / r.fg[1]} />
        </>
      ),
    },
    { key: "three", header: "3 pts %", numeric: true, value: (r) => (r.three[1] ? r.three[0] / r.three[1] : 0), render: (r) => (r.three[1] >= 1 ? ((r.three[0] / r.three[1]) * 100).toFixed(1).replace(".", ",") : "—") },
    { key: "reb", header: "Reb", numeric: true, value: (r) => r.reb, render: (r) => r.reb.toLocaleString("fr-FR") },
    { key: "ast", header: "Pd", numeric: true, value: (r) => r.ast, render: (r) => r.ast.toLocaleString("fr-FR") },
    { key: "tov", header: "Bp", numeric: true, value: (r) => r.tov, render: (r) => r.tov.toLocaleString("fr-FR") },
    {
      key: "pm",
      header: "+/−",
      numeric: true,
      value: (r) => r.pm,
      render: (r) => <span style={{ color: r.pm >= 0 ? "var(--ds-success)" : "var(--ds-danger)" }}>{(r.pm > 0 ? "+" : "") + r.pm.toLocaleString("fr-FR")}</span>,
    },
    { key: "conf", header: "Fiabilité", value: (r) => r.conf, render: (r) => <Confidence value={r.conf} /> },
  ];

  const standingCols: Column<StandingRow>[] = [
    { key: "rank", header: "Pos.", width: 48, render: (r) => <span className="ds-table__rank">{r.rank}</span> },
    {
      key: "team",
      header: "Équipe",
      render: (r) => (
        <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
          <TeamMark short={r.short} color={r.color} />
          <b>{r.team}</b>
        </span>
      ),
    },
    { key: "w", header: "V", numeric: true, render: (r) => <b>{r.w}</b> },
    { key: "l", header: "D", numeric: true, render: (r) => r.l },
    { key: "net", header: "Net", numeric: true, render: (r) => (r.ortg - r.drtg > 0 ? "+" : "") + (r.ortg - r.drtg).toFixed(1).replace(".", ",") },
  ];

  return (
    <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <SectionTitle meta="Saison 2026-2027 · Élite 2 · 14 matchs">
          Tableau de <em>bord</em>
        </SectionTitle>
        <div style={{ flex: 1 }} />
        <Filter size={14} className="ds-faint" />
        <Chip selected={filters.domicile} onChange={(v) => setFilters((f) => ({ ...f, domicile: v }))}>
          Domicile
        </Chip>
        <Chip selected={filters.exterieur} onChange={(v) => setFilters((f) => ({ ...f, exterieur: v }))}>
          Extérieur
        </Chip>
        <Chip selected={filters.q4} onChange={(v) => setFilters((f) => ({ ...f, q4: v }))}>
          4e quart-temps
        </Chip>
        <Chip selected={filters.serre} onChange={(v) => setFilters((f) => ({ ...f, serre: v }))}>
          Écart ≤ 5 pts
        </Chip>
        <Button size="sm" variant="ghost" icon={<Download />}>
          Exporter
        </Button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(5, minmax(0,1fr))", gap: 12 }}>
        <StatTile label="Note offensive" value="112,4" unit="pts/100" delta={3.1} deltaLabel="vs moyenne Élite 2" trend={[104, 106, 103, 108, 110, 109, 112, 112.4]} highlight />
        <StatTile label="Note défensive" value="101,8" unit="pts/100" delta={-2.4} lowerIsBetter deltaLabel="vs moyenne" trend={[106, 105, 104, 103, 104, 102, 101.5, 101.8]} />
        <StatTile label="Rythme" value="71,6" unit="poss." delta={0.8} deltaLabel="par match" trend={[70, 71, 72, 70.5, 71, 72, 71.2, 71.6]} />
        <StatTile label="eFG %" value="54,9" unit="%" delta={1.7} trend={[51, 52, 53, 52.5, 54, 55, 54.6, 54.9]} />
        <StatTile label="Pertes de balle" value="12,8" unit="%" delta={0.6} lowerIsBetter deltaLabel="à surveiller" trend={[12, 12.2, 11.8, 12.1, 12.5, 12.9, 13, 12.8]} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) 340px", gap: 12 }}>
        <Panel
          title="Effectif · moyennes par match"
          flush
          actions={
            <Tabs
              label="Vue"
              value={tab}
              onChange={setTab}
              tabs={[
                { value: "joueurs", label: "Joueurs" },
                { value: "cinq", label: "Cinq majeurs" },
                { value: "systemes", label: "Systèmes" },
              ]}
            />
          }
          footer={
            <span style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <DataQuality source="vision-validee" sample={14} /> Cliquer un en-tête pour trier ; cliquer une ligne ouvre les clips.
            </span>
          }
        >
          {tab === "joueurs" ? (
            <DataTable columns={cols} rows={players} rowKey={(r) => r.id} selected={selected} onSelect={setSelected} initialSort={{ key: "pts", dir: "desc" }} caption="Statistiques des joueurs" />
          ) : (
            <EmptyState icon={<BarChart3 />} title="Aucune donnée pour cette vue" action={<Button size="sm" variant="secondary">Lancer le codage manuel</Button>}>
              Les cinq majeurs et les systèmes apparaissent après la validation des remplacements (phase 2).
            </EmptyState>
          )}
        </Panel>

        <Panel title="Carte de tirs · K. Traoré" footer={shot ? `Tir sélectionné : x ${shot.x} m, y ${shot.y} m · ${shot.made ? "réussi" : "manqué"}` : "Sélectionner un tir pour ouvrir le clip"}>
          <HalfCourt shots={shots} heat={heat} selectedShot={shot?.id} onShotClick={setShot} label="Carte de tirs" />
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 8 }} className="ds-caption">
            Densité
            <span style={{ flex: 1, height: 6, borderRadius: 3, background: `linear-gradient(90deg, ${tokens.dataPalettes.sequential.join(",")})` }} />
            élevée
          </div>
        </Panel>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) minmax(0,1fr) minmax(0,1.3fr)", gap: 12 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <span className="ds-overline">Dernier match</span>
          <MatchCard
            day="11"
            month="déc"
            home={{ name: "Adversaire B", short: "ADB", color: "#1F3A68", score: 84 }}
            away={{ name: "Équipe suivie", short: "NOUS", color: "#E8AD00", score: 92 }}
            meta={
              <>
                <ValidationBadge state="valide" /> 182 événements
              </>
            }
          />
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <span className="ds-overline">Prochain adversaire</span>
          <MatchCard day="18" month="déc" upcoming home={{ name: "Équipe suivie", short: "NOUS", color: "#FFFFFF" }} away={{ name: "Adversaire C", short: "ADC", color: "#5AA9E6" }} meta={<>Vendredi 20 h 00 · Rapport de scouting prêt</>} />
        </div>
        <Panel title="Classement" flush>
          <DataTable columns={standingCols} rows={standings} rowKey={(r) => r.team} highlight={(r) => !!r.us} />
        </Panel>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Écran « Composants »
// ---------------------------------------------------------------------------

function Showcase({ title, children, note }: { title: string; children: ReactNode; note?: ReactNode }) {
  return (
    <Panel title={title} footer={note}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}>{children}</div>
    </Panel>
  );
}

function ComponentsScreen() {
  const [seg, setSeg] = useState("possession");
  const [toast, setToast] = useState(true);
  return (
    <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 16 }}>
      <SectionTitle meta="Bibliothèque React · préfixe ds-">
        Les <em>composants</em>
      </SectionTitle>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0,1fr))", gap: 12 }}>
        <Showcase title="Boutons" note="Pilule reprise du site. Principal = or sur sombre, bordeaux sur clair.">
          <Button variant="primary" icon={<Play />}>Lancer l'analyse</Button>
          <Button variant="secondary">Classement complet</Button>
          <Button variant="ghost">Annuler</Button>
          <Button variant="brand">Bandeau club</Button>
          <Button variant="danger">Supprimer la piste</Button>
          <Button variant="primary" size="sm">Petit</Button>
          <Button variant="primary" size="lg">Grand</Button>
          <Button variant="primary" disabled>Inactif</Button>
          <IconButton label="Exporter" shortcut="Ctrl E" variant="secondary">
            <Download />
          </IconButton>
        </Showcase>
        <Showcase title="Badges et statuts">
          <Badge>Neutre</Badge>
          <Badge tone="accent">Accent</Badge>
          <Badge tone="brand">Club</Badge>
          <Badge tone="success" dot>Réussi</Badge>
          <Badge tone="danger" dot>Manqué</Badge>
          <Badge tone="warning" dot>À vérifier</Badge>
          <Badge tone="info" dot>Machine</Badge>
          <ValidationBadge state="a-valider" />
          <ValidationBadge state="partiel" />
          <ValidationBadge state="valide" />
          <ValidationBadge state="rejete" />
          <DataQuality source="public" />
          <DataQuality source="manuel" sample={58} />
        </Showcase>
        <Showcase title="Filtres, segments, onglets">
          <Chip selected>Domicile</Chip>
          <Chip>Extérieur</Chip>
          <Chip icon={<Filter />}>Plus de filtres</Chip>
          <SegmentedControl
            label="Granularité"
            value={seg}
            onChange={setSeg}
            options={[
              { value: "match", label: "Match" },
              { value: "possession", label: "Possession" },
              { value: "evenement", label: "Événement" },
            ]}
          />
          <div style={{ width: "100%" }}>
            <Tabs label="Démo" value="a" onChange={() => {}} tabs={[{ value: "a", label: "Attaque" }, { value: "b", label: "Défense" }, { value: "c", label: "Transition" }]} />
          </div>
        </Showcase>
        <Showcase title="Champs">
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, width: "100%" }}>
            <TextField label="Nom du clip" placeholder="Pick and roll côté gauche" hint="Visible dans la playlist" />
            <Select label="Joueur" defaultValue="8">
              <option value="4">4 · J. Meunier</option>
              <option value="8">8 · K. Traoré</option>
            </Select>
            <TextField label="Numéro de maillot" defaultValue="115" error="Le numéro doit être compris entre 0 et 99" />
            <div style={{ display: "flex", flexDirection: "column", gap: 8, justifyContent: "center" }}>
              <Checkbox label="Inclure les ralentis" defaultChecked />
              <Switch label="Normaliser le sens d'attaque" defaultChecked />
            </div>
          </div>
        </Showcase>
        <Showcase title="Marqueurs joueurs" note="La forme double la couleur (ENF-38) : rond = équipe suivie, carré = adversaire, losange = arbitre. L'encre du numéro est choisie automatiquement.">
          {[
            ["#E8AD00", 4],
            ["#6A192D", 8],
            ["#FFFFFF", 11],
            ["#1F3A68", 15],
            ["#2E7D4F", 23],
          ].map(([c, n]) => (
            <PlayerMarker key={String(n)} number={n} color={String(c)} size={30} />
          ))}
          <PlayerMarker number={7} color="#5AA9E6" shape="square" size={30} />
          <PlayerMarker number={12} color="#C4453A" shape="square" size={30} selected />
          <PlayerMarker number="A" color="#D6D1CD" shape="diamond" size={30} />
          <Confidence value={0.93} />
          <Confidence value={0.62} />
          <Confidence value={0.31} />
        </Showcase>
        <Showcase title="Retours">
          <div style={{ display: "flex", flexDirection: "column", gap: 8, width: "100%" }}>
            <Alert tone="info" title="Calibration incertaine sur 3 plans">Les mesures spatiales de ces plans sont exclues.</Alert>
            <Alert tone="warning" title="Feuille de match : 2 écarts" action={<Button size="sm" variant="ghost">Voir</Button>}>
              Points de K. Traoré : 18 (vision) contre 16 (officiel).
            </Alert>
            <Alert tone="danger" title="Fichier introuvable">Le disque externe « Matchs 2026 » n'est pas connecté.</Alert>
            {toast && <Toast onClose={() => setToast(false)} action={<Button size="sm" variant="ghost">Annuler</Button>}>Possession 6 validée</Toast>}
          </div>
        </Showcase>
        <Showcase title="Progression et chargement">
          <div style={{ display: "flex", flexDirection: "column", gap: 12, width: "100%" }}>
            <TaskProgress label="Analyse vision" value={0.38} detail="Lot 41/108" onCancel={() => {}} />
            <TaskProgress label="Import de la saison" detail="Lecture des métadonnées…" />
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <Skeleton width="60%" />
              <Skeleton width="90%" />
              <Skeleton width="40%" />
            </div>
          </div>
        </Showcase>
        <Showcase title="Raccourcis clavier" note="Usage intensif au clavier (ENF-36) : chaque commande fréquente affiche son raccourci.">
          {[
            ["Espace", "Lecture / pause"],
            ["← →", "Image par image"],
            ["Maj ←", "10 images"],
            ["J L", "± 5 s"],
            ["V", "Valider"],
            ["C", "Créer un clip"],
          ].map(([k, l]) => (
            <span key={k} style={{ display: "inline-flex", gap: 6, alignItems: "center" }}>
              {k.split(" ").map((x) => (
                <Kbd key={x}>{x}</Kbd>
              ))}
              <span className="ds-caption">{l}</span>
            </span>
          ))}
        </Showcase>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Écran « Fondations »
// ---------------------------------------------------------------------------

function Swatch({ name, value, on }: { name: string; value: string; on?: string }) {
  const ratio = on ? contrastRatio(on, value) : undefined;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 0 }}>
      <div
        style={{
          height: 48,
          borderRadius: "var(--ds-radius-md)",
          background: value,
          boxShadow: "inset 0 0 0 1px var(--ds-border-subtle)",
          display: "grid",
          placeItems: "center",
          color: on,
          fontWeight: 700,
          fontSize: 12,
        }}
      >
        {on && ratio && `${ratio.toFixed(1).replace(".", ",")}:1`}
      </div>
      <span className="ds-caption" style={{ color: "var(--ds-text-primary)", fontWeight: 600 }}>
        {name}
      </span>
      <span className="ds-mono ds-faint" style={{ fontSize: 11 }}>
        {value}
      </span>
    </div>
  );
}

function FoundationsScreen({ colors }: { colors: Record<string, string> }) {
  const p = tokens.primitives;
  const semantic: Array<[string, string?]> = [
    ["bg-canvas"],
    ["surface-1"],
    ["surface-2"],
    ["surface-3"],
    ["bg-video"],
    ["accent", "on-accent"],
    ["brand", "on-brand"],
    ["success"],
    ["danger"],
    ["warning"],
    ["info"],
    ["team-us"],
    ["team-them"],
  ];
  const pairs: Array<[string, string]> = [
    ["text-primary", "surface-1"],
    ["text-secondary", "surface-1"],
    ["text-tertiary", "surface-1"],
    ["accent-text", "surface-1"],
    ["on-accent", "accent"],
    ["on-brand", "brand"],
  ];
  return (
    <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 16 }}>
      <SectionTitle meta="Valeurs générées depuis tokens.ts">
        Les <em>fondations</em>
      </SectionTitle>

      <Panel title="Couleurs de marque relevées sur le site">
        <div style={{ display: "grid", gridTemplateColumns: "repeat(11, minmax(0,1fr))", gap: 8 }}>
          {Object.entries(p.bordeaux).map(([k, v]) => (
            <Swatch key={k} name={`bordeaux ${k}`} value={v} />
          ))}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(11, minmax(0,1fr))", gap: 8, marginTop: 12 }}>
          {Object.entries(p.or).map(([k, v]) => (
            <Swatch key={k} name={`or ${k}`} value={v} />
          ))}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(16, minmax(0,1fr))", gap: 6, marginTop: 12 }}>
          {Object.entries(p.encre).map(([k, v]) => (
            <Swatch key={k} name={`${k}`} value={v} />
          ))}
        </div>
      </Panel>

      <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1.4fr) minmax(0,1fr)", gap: 12 }}>
        <Panel title="Rôles sémantiques (thème actif)">
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7, minmax(0,1fr))", gap: 8 }}>
            {semantic.map(([k, on]) => (
              <Swatch key={k} name={k} value={colors[k]} on={on ? colors[on] : undefined} />
            ))}
          </div>
        </Panel>
        <Panel title="Contrastes du texte (thème actif)">
          <table className="ds-table">
            <thead>
              <tr>
                <th>Texte</th>
                <th>Fond</th>
                <th className="is-num">Ratio</th>
                <th>WCAG</th>
              </tr>
            </thead>
            <tbody>
              {pairs.map(([fg, bg]) => {
                const r = contrastRatio(colors[fg], colors[bg]);
                return (
                  <tr key={fg + bg}>
                    <td>
                      <span style={{ color: `var(--ds-${fg})`, background: `var(--ds-${bg})`, padding: "2px 6px", borderRadius: 4, fontWeight: 600 }}>{fg}</span>
                    </td>
                    <td className="ds-mono ds-faint">{bg}</td>
                    <td className="is-num">{r.toFixed(2).replace(".", ",")}</td>
                    <td>
                      <Badge tone={r >= 7 ? "success" : r >= 4.5 ? "info" : "warning"}>{wcagLevel(r)}</Badge>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Panel>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1.4fr) minmax(0,1fr)", gap: 12 }}>
        <Panel title="Typographie">
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div>
              <div className="ds-overline">Display · Archivo 125 % · 800 · capitales</div>
              <div className="ds-display ds-display--xl">Actus à la une</div>
            </div>
            <div>
              <div className="ds-overline">Chiffres · Archivo 72 % · 800</div>
              <div style={{ display: "flex", gap: 24, alignItems: "baseline" }}>
                <span className="ds-figure ds-figure--xl">92–84</span>
                <span className="ds-figure ds-figure--lg">54,9 %</span>
                <span className="ds-figure ds-figure--md">112,4</span>
              </div>
            </div>
            <div>
              <div className="ds-overline">Texte · Fira Sans 13 px</div>
              <p className="ds-body" style={{ maxWidth: 560 }}>
                Le pick and roll côté gauche génère 1,12 point par possession sur les cinq derniers matchs, contre 0,94 pour l'ensemble des
                systèmes. <b>Fira Sans</b> est la police de texte du site du club.
              </p>
            </div>
            <div style={{ display: "flex", gap: 24 }}>
              <div>
                <div className="ds-overline">Libellé</div>
                <div className="ds-body-strong">Pourcentage à 3 points</div>
              </div>
              <div>
                <div className="ds-overline">Légende</div>
                <div className="ds-caption">n = 142 tirs · vision non validée</div>
              </div>
              <div>
                <div className="ds-overline">Horodatage · Fira Mono</div>
                <div className="ds-mono">0:32:18.12</div>
              </div>
            </div>
          </div>
        </Panel>
        <Panel title="Échelles">
          <div className="ds-overline" style={{ marginBottom: 6 }}>Tailles de police (px)</div>
          <div style={{ display: "flex", gap: 10, alignItems: "baseline", flexWrap: "wrap", marginBottom: 14 }}>
            {Object.entries(tokens.fontSize).map(([k, v]) => (
              <span key={k} style={{ fontSize: v }} title={k}>
                {parseInt(v)}
              </span>
            ))}
          </div>
          <div className="ds-overline" style={{ marginBottom: 6 }}>Espacements (grille de 4 px)</div>
          <div style={{ display: "flex", gap: 6, alignItems: "flex-end", marginBottom: 14 }}>
            {Object.entries(tokens.space)
              .filter(([k]) => k !== "0")
              .map(([k, v]) => (
                <span key={k} title={`space-${k} = ${v}`} style={{ width: v, height: v, background: "var(--ds-accent)", borderRadius: 2, opacity: 0.85 }} />
              ))}
          </div>
          <div className="ds-overline" style={{ marginBottom: 6 }}>Rayons</div>
          <div style={{ display: "flex", gap: 10, marginBottom: 14 }}>
            {(["xs", "sm", "md", "lg", "xl", "pill"] as const).map((k) => (
              <div key={k} style={{ textAlign: "center" }}>
                <div style={{ width: 44, height: 32, border: "2px solid var(--ds-accent)", borderRadius: tokens.radius[k] }} />
                <span className="ds-caption">{k}</span>
              </div>
            ))}
          </div>
          <div className="ds-overline" style={{ marginBottom: 6 }}>Palettes de données</div>
          {(["sequential", "diverging"] as const).map((k) => (
            <div key={k} style={{ display: "flex", height: 14, borderRadius: 3, overflow: "hidden", marginBottom: 6 }}>
              {tokens.dataPalettes[k].map((c) => (
                <span key={c} style={{ flex: 1, background: c }} />
              ))}
            </div>
          ))}
          <div style={{ display: "flex", gap: 4 }}>
            {Array.from({ length: 8 }, (_, i) => (
              <span key={i} style={{ flex: 1, height: 14, borderRadius: 3, background: `var(--ds-cat-${i + 1})` }} />
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Écran « Reprise du site »
// ---------------------------------------------------------------------------

function ReuseScreen() {
  const rows: Array<[string, string, string, "repris" | "adapté" | "écarté"]> = [
    ["Bordeaux #6A192D", "Couleur primaire du site (fonds de section, pied de page, boutons)", "Couleur de marque : bandeau, action principale en thème clair", "repris"],
    ["Or #E8AD00", "Couleur secondaire (titres, cartes « prochain match », #TOUSOLB)", "Action principale en thème sombre ; ligne de lecture ; accents", "repris"],
    ["Noir chaud #151210", "Couleur « dark » du site", "Base de toute la gamme de neutres chauds du thème sombre", "adapté"],
    ["Fira Sans", "Texte courant (568 éléments sur la page d'accueil)", "Texte de l'application, licence OFL, embarquée localement", "repris"],
    ["Cofo Peshka / Owners", "Titres très larges et chiffres étroits (Adobe Fonts, licences commerciales)", "Remplacées par Archivo variable (OFL) : chasse 125 % pour les titres, 72 % pour les chiffres", "adapté"],
    ["Boutons pilule", "border-radius 90 px, contour 2 px bordeaux", "Pilule conservée ; contour à 1,5 px ; hauteur 26 à 40 px", "repris"],
    ["Cartes 15 px", "Actualités, cartes de match", "Rayon réduit à 10 px pour les panneaux denses", "adapté"],
    ["Carte de match", "Date en grand, logos, scores en Owners Narrow 900, contour or", "Composant MatchCard (dernier match / prochain adversaire)", "repris"],
    ["Classement", "Lignes sombres, rang en police large, ligne du club cerclée de blanc", "Style de la ligne mise en avant du DataTable", "repris"],
    ["Titres en capitales", "« ACTUS À LA UNE », « CLASSEMENT »", "SectionTitle et titres de panneaux en petites capitales larges", "adapté"],
    ["Corps 17 px", "Lecture grand public", "Base 13 px, densité réglable : outil utilisé des heures", "adapté"],
    ["Photos plein cadre, grain, dégradés", "Ambiance événementielle", "Écartés des zones de travail : rien ne doit concurrencer la vidéo", "écarté"],
    ["Blason et logos", "Propriété du club", "Non reproduits ; emplacement `mark` du Wordmark prévu pour la version club", "écarté"],
  ];
  const tone = { repris: "success", adapté: "accent", écarté: "neutral" } as const;
  return (
    <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 16 }}>
      <div className="ds-diagonal ds-panel" style={{ padding: 24, ["--_diag-opacity" as string]: 0.9 }}>
        <div style={{ maxWidth: "58%" }}>
          <div className="ds-overline" style={{ color: "var(--ds-accent-text)" }}>
            #TousOLB → outil du staff
          </div>
          <div className="ds-display ds-display--xl" style={{ margin: "8px 0 10px" }}>
            Du site du club à <span style={{ color: "var(--ds-accent-text)" }}>l'outil d'analyse</span>
          </div>
          <p className="ds-muted" style={{ maxWidth: 560 }}>
            Le site parle aux supporters : grandes photos, titres XXL, contraste maximal. L'application sert un staff qui travaille des heures
            sur de la vidéo, souvent dans une salle sombre. L'identité est donc reprise dans ses signes (couleurs, pilules, capitales larges,
            cartes de match), et adaptée dans ses dosages.
          </p>
        </div>
      </div>
      <Panel title="Ce qui est repris, adapté ou écarté" flush>
        <table className="ds-table">
          <thead>
            <tr>
              <th>Élément du site</th>
              <th>Sur le site</th>
              <th>Dans l'application</th>
              <th>Décision</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(([a, b, c, d]) => (
              <tr key={a}>
                <td className="ds-body-strong">{a}</td>
                <td className="ds-muted" style={{ whiteSpace: "normal" }}>{b}</td>
                <td style={{ whiteSpace: "normal" }}>{c}</td>
                <td>
                  <Badge tone={tone[d]}>{d}</Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
    </div>
  );
}
