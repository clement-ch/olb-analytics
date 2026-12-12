/**
 * Données fictives de la page de démonstration. Noms d'équipes et effectifs
 * inventés pour l'adversaire ; aucun chiffre réel.
 */
import type { OverlayPlayer, Possession, Shot, TimelineEvent } from "../design-system";

export const possessions: Possession[] = [
  { id: "p1", start: 0, end: 18, team: "us" },
  { id: "p2", start: 18, end: 41, team: "them" },
  { id: "p3", start: 41, end: 58, team: "us" },
  { id: "p4", start: 58, end: 80, team: "them" },
  { id: "p5", start: 80, end: 97, team: "us" },
  { id: "p6", start: 97, end: 121, team: "them" },
  { id: "p7", start: 121, end: 137, team: "us" },
  { id: "p8", start: 137, end: 160, team: "them" },
  { id: "p9", start: 160, end: 182, team: "us" },
  { id: "p10", start: 182, end: 199, team: "them" },
  { id: "p11", start: 199, end: 221, team: "us" },
  { id: "p12", start: 221, end: 240, team: "them" },
];

export const timelineEvents: TimelineEvent[] = [
  { t: 15, kind: "made" },
  { t: 39, kind: "missed" },
  { t: 56, kind: "made" },
  { t: 77, kind: "made" },
  { t: 95, kind: "missed" },
  { t: 118, kind: "made" },
  { t: 135, kind: "made" },
  { t: 158, kind: "missed" },
  { t: 179, kind: "made" },
  { t: 197, kind: "missed" },
  { t: 219, kind: "made" },
  { t: 238, kind: "missed" },
];

/** Positions de tir (demi-terrain FIBA, mètres). */
export const shots: Shot[] = [
  { id: "s1", x: 7.5, y: 2.1, made: true },
  { id: "s2", x: 6.9, y: 1.6, made: true },
  { id: "s3", x: 8.3, y: 2.6, made: false },
  { id: "s4", x: 1.0, y: 1.2, made: true },
  { id: "s5", x: 0.8, y: 2.0, made: false },
  { id: "s6", x: 14.1, y: 1.4, made: true },
  { id: "s7", x: 3.2, y: 7.0, made: false },
  { id: "s8", x: 7.6, y: 8.6, made: true },
  { id: "s9", x: 11.8, y: 7.2, made: false },
  { id: "s10", x: 5.6, y: 4.8, made: true },
  { id: "s11", x: 9.4, y: 4.4, made: false },
  { id: "s12", x: 7.4, y: 5.9, made: true },
  { id: "s13", x: 12.6, y: 5.5, made: true },
  { id: "s14", x: 2.4, y: 5.2, made: false },
  { id: "s15", x: 7.1, y: 3.0, made: true },
  { id: "s16", x: 10.2, y: 8.1, made: true },
];

export const heat: number[][] = [
  [0.55, 0.2, 0.1, 0.35, 0.9, 1, 0.85, 0.3, 0.1, 0.15, 0.6],
  [0.4, 0.15, 0.2, 0.5, 0.8, 0.95, 0.75, 0.45, 0.2, 0.1, 0.45],
  [0.15, 0.1, 0.25, 0.4, 0.55, 0.65, 0.5, 0.35, 0.2, 0.1, 0.1],
  [0.05, 0.15, 0.3, 0.25, 0.3, 0.4, 0.3, 0.2, 0.3, 0.2, 0.05],
  [0, 0.1, 0.35, 0.15, 0.1, 0.15, 0.1, 0.15, 0.4, 0.1, 0],
  [0, 0.05, 0.2, 0.25, 0.2, 0.35, 0.2, 0.3, 0.15, 0.05, 0],
  [0, 0, 0.05, 0.1, 0.2, 0.3, 0.2, 0.1, 0.05, 0, 0],
  [0, 0, 0, 0.05, 0.05, 0.1, 0.05, 0.05, 0, 0, 0],
];

export const overlayPlayers: OverlayPlayer[] = [
  { id: "u4", x: 30, y: 62, number: 4, team: "us", confidence: 0.94 },
  { id: "u8", x: 46, y: 54, number: 8, team: "us", confidence: 0.91 },
  { id: "u11", x: 62, y: 70, number: 11, team: "us", confidence: 0.88 },
  { id: "u15", x: 71, y: 49, number: 15, team: "us", confidence: 0.42 },
  { id: "u23", x: 53, y: 81, number: 23, team: "us", confidence: 0.86 },
  { id: "t3", x: 35, y: 58, number: 3, team: "them", confidence: 0.9 },
  { id: "t7", x: 50, y: 50, number: 7, team: "them", confidence: 0.83 },
  { id: "t12", x: 58, y: 66, number: 12, team: "them", confidence: 0.79 },
  { id: "t14", x: 75, y: 55, number: 14, team: "them", confidence: 0.61 },
  { id: "t21", x: 45, y: 76, number: 21, team: "them", confidence: 0.87 },
  { id: "r1", x: 22, y: 48, number: "A", team: "ref" },
];

export interface PlayerRow {
  id: string;
  num: number;
  name: string;
  pos: string;
  min: number;
  pts: number;
  fg: [number, number];
  three: [number, number];
  reb: number;
  ast: number;
  tov: number;
  pm: number;
  conf: number;
}

export const players: PlayerRow[] = [
  { id: "a", num: 4, name: "J. Meunier", pos: "Meneur", min: 28.4, pts: 14.2, fg: [5.1, 11.3], three: [2.0, 5.4], reb: 3.1, ast: 6.8, tov: 2.4, pm: 6.2, conf: 0.93 },
  { id: "b", num: 8, name: "K. Traoré", pos: "Arrière", min: 26.1, pts: 16.8, fg: [6.0, 12.9], three: [2.6, 6.3], reb: 3.4, ast: 2.2, tov: 1.6, pm: 4.1, conf: 0.9 },
  { id: "c", num: 11, name: "L. Garnier", pos: "Ailier", min: 24.7, pts: 11.3, fg: [4.2, 9.1], three: [1.4, 3.9], reb: 5.2, ast: 1.9, tov: 1.1, pm: 2.7, conf: 0.88 },
  { id: "d", num: 15, name: "D. Okafor", pos: "Ailier fort", min: 22.9, pts: 9.6, fg: [3.9, 7.0], three: [0.3, 1.2], reb: 6.9, ast: 1.2, tov: 1.3, pm: -0.8, conf: 0.71 },
  { id: "e", num: 23, name: "M. Lefèvre", pos: "Pivot", min: 21.5, pts: 10.4, fg: [4.4, 6.8], three: [0, 0.1], reb: 7.8, ast: 0.9, tov: 1.5, pm: 3.3, conf: 0.86 },
  { id: "f", num: 6, name: "T. Bernard", pos: "Meneur", min: 17.2, pts: 6.1, fg: [2.3, 5.6], three: [0.9, 2.7], reb: 1.6, ast: 3.4, tov: 1.2, pm: -1.9, conf: 0.48 },
];

export interface StandingRow {
  rank: number;
  team: string;
  short: string;
  color: string;
  w: number;
  l: number;
  ortg: number;
  drtg: number;
  us?: boolean;
}

export const standings: StandingRow[] = [
  { rank: 1, team: "Équipe suivie", short: "NOUS", color: "#E8AD00", w: 11, l: 3, ortg: 112.4, drtg: 101.8, us: true },
  { rank: 2, team: "Adversaire A", short: "ADA", color: "#2E7D4F", w: 9, l: 4, ortg: 108.9, drtg: 103.5 },
  { rank: 3, team: "Adversaire B", short: "ADB", color: "#1F3A68", w: 9, l: 4, ortg: 107.1, drtg: 102.2 },
  { rank: 4, team: "Adversaire C", short: "ADC", color: "#5AA9E6", w: 9, l: 5, ortg: 110.3, drtg: 106.0 },
  { rank: 5, team: "Adversaire D", short: "ADD", color: "#C4453A", w: 9, l: 5, ortg: 105.6, drtg: 104.9 },
];
