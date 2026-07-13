export type QuirkId =
  | 'doubleFinal'
  | 'negativeThird'
  | 'underdogSurge'
  | 'refSneeze'
  | 'goldenZero'
  | 'chaosBall';

export interface Quirk {
  id: QuirkId;
  text: string;
}

export interface Sport {
  name: string;
  venue: string;
  scoringTerm: string; // e.g. "Splonk"
  pointValue: number;
  statNames: [string, string, string];
  statWeights: [number, number, number];
  rosterSize: number;
  rules: string[];
  quirk: Quirk;
  periodName: string; // e.g. "frame"
  periods: number;
}

export type TraitId =
  | 'clutch'
  | 'stage_fright'
  | 'coin_flip'
  | 'steady'
  | 'captain'
  | 'heckler'
  | 'late_bloomer'
  | 'goldfish';

export interface Trait {
  id: TraitId;
  text: string;
}

export interface Athlete {
  id: number;
  name: string;
  number: number;
  stats: [number, number, number];
  trait: Trait;
}

export interface Opponent {
  name: string;
  power: number;
}

export type LogKind =
  | 'period'
  | 'score-home'
  | 'score-away'
  | 'flavor'
  | 'quirk'
  | 'final';

export interface LogLine {
  kind: LogKind;
  period: number;
  text: string;
  h: number; // running home score after this line
  a: number; // running away score after this line
}

export type Grade = 'S' | 'A' | 'B' | 'C' | 'D' | 'F';

export interface SimResult {
  periods: { h: number; a: number }[];
  home: number;
  away: number;
  grade: Grade;
  emoji: string;
  log: LogLine[];
}

export interface SavedResult {
  day: number;
  dateKey: string;
  sportName: string;
  opponentName: string;
  rosterIds: number[];
  home: number;
  away: number;
  grade: Grade;
  emoji: string;
}

export type SavedMap = Record<string, SavedResult>;
