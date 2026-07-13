import { rngFor, rint, pick, pickN } from './rng';
import type { Sport, Athlete, Opponent, Quirk, Trait, TraitId } from '../types';

// ---------- Word banks ----------

const ADJECTIVES = [
  'Reverse', 'Turbo', 'Gravity', 'Midnight', 'Blindfold', 'Rubber',
  'Sudden-Death', 'Underwater', 'Whisper', 'Feral', 'Diagonal', 'Molten',
  'Backwards', 'Polite', 'Haunted', 'Double-Decker', 'Slippery', 'Formal',
];

const NOUNS = [
  'Melon', 'Ladder', 'Broom', 'Anvil', 'Pigeon', 'Trampoline', 'Bucket',
  'Cannon', 'Noodle', 'Walrus', 'Magnet', 'Umbrella', 'Kettle', 'Mattress',
  'Accordion', 'Snowman', 'Turnip', 'Foghorn',
];

const SUFFIXES = [
  'ball', ' Derby', ' Rush', 'cross', ' Clash', ' Sprint', ' Polo',
  ' Joust', ' Royale', ' Toss', ' Grand Prix', 'sketball',
];

const VENUES = [
  'a drained Olympic swimming pool',
  'the roof of a parking garage',
  'a regulation hexagonal rink',
  'an abandoned furniture showroom',
  'a cornfield mowed into a spiral',
  'a repurposed airport baggage carousel',
  'a lightly haunted gymnasium',
  'a barge anchored just offshore',
  'the world\u2019s longest hallway',
  'a bouncy-castle coliseum',
  'a decommissioned mall food court',
  'a frozen lake of questionable thickness',
];

const SCORING_TERMS = [
  'Splonk', 'Donk', 'Wumbo', 'Kerfuffle', 'Yoink', 'Blat', 'Flumph',
  'Skrimble', 'Clonk', 'Hoister', 'Gronk', 'Plimp',
];

const PERIOD_NAMES = ['quarter', 'frame', 'bout', 'stanza', 'round', 'chukka'];

const STAT_NAMES = [
  'Wobble', 'Clutch', 'Menace', 'Hustle', 'Grip', 'Lungs', 'Aim',
  'Swagger', 'Chaos', 'Balance', 'Yeet', 'Grit',
];

const FIRST_NAMES = [
  'Bort', 'Gundula', 'Percival', 'Tank', 'Mavis', 'Dewey', 'Ondine',
  'Chadwick', 'Beverly', 'Igor', 'Trish', 'Nikolai', 'Peaches', 'Roscoe',
  'Yolanda', 'Bing', 'Agatha', 'Dmitri', 'Fern', 'Buck', 'Lupe', 'Horst',
];

const LAST_NAMES = [
  'Wobbleton', 'McSquint', 'Vanderplonk', 'Grimsby', 'Buttersworth',
  'Okafor-Splint', 'Zamboni', 'Crabgrass', 'Von Hoot', 'Puddlesworth',
  'Marrow', 'Blint', 'Fandango', 'Quackenbush', 'Sludge', 'Thistledown',
  'Kettleburn', 'Bortmann', 'Grapple', 'Mumbles',
];

const OPP_CITIES = [
  'Duluth', 'Fresno', 'Scranton', 'Tulsa', 'Boise', 'Peoria', 'Modesto',
  'Sheboygan', 'Bakersfield', 'Yonkers', 'Tallahassee', 'Moose Jaw',
];

const OPP_MASCOTS = [
  'Bureaucrats', 'Damp Socks', 'Sturgeons', 'Mall Cops', 'Regrets',
  'Turnips', 'Lampreys', 'Accountants', 'Puddles', 'Sirens', 'Mothmen',
  'Middle Managers',
];

// ---------- Rules & quirks ----------

function buildRules(sport: Pick<Sport, 'periodName' | 'scoringTerm'>, noun: string, rng: () => number): string[] {
  const bank = [
    `No athlete may hold the ${noun.toLowerCase()} for more than four seconds.`,
    `Substitutions are only legal while the crowd is actively chanting.`,
    `Each squad must field at least one athlete in wellington boots.`,
    `Play stops immediately if the ${noun.toLowerCase()} leaves the arena.`,
    `Elbows are technically legal but heavily frowned upon.`,
    `The trailing team serves first in every ${sport.periodName}.`,
    `Taunting is worth zero points but is strongly encouraged.`,
    `Officials may overturn any call by consulting a magic 8-ball.`,
  ];
  return pickN(rng as any, bank, 2);
}

function buildQuirk(sport: Pick<Sport, 'periodName' | 'scoringTerm'>, noun: string, statName: string, rng: () => number): Quirk {
  const options: Quirk[] = [
    { id: 'doubleFinal', text: `All points are DOUBLED in the final ${sport.periodName}.` },
    { id: 'negativeThird', text: `Every third ${sport.scoringTerm} a team lands is worth NEGATIVE points.` },
    { id: 'underdogSurge', text: `The trailing team plays angrier: +12 power while losing.` },
    { id: 'refSneeze', text: `If the referee sneezes after a ${sport.scoringTerm}, the points go to the other team. The referee has allergies.` },
    { id: 'goldenZero', text: `A scoreless ${sport.periodName} awards 5 bonus points to BOTH teams.` },
    { id: 'chaosBall', text: `The ${noun.toLowerCase()} gets angrier every ${sport.periodName}, raising all point values by 1.` },
  ];
  return pick(rng as any, options);
}

// ---------- Traits ----------

function traitBank(periodName: string): Trait[] {
  const t = (id: TraitId, text: string): Trait => ({ id, text });
  return [
    t('clutch', `Clutch gene: +25 power in the final ${periodName}`),
    t('stage_fright', `Stage fright: \u221220 power in the 1st ${periodName}`),
    t('coin_flip', `Total coin flip: \u00b125 power every ${periodName}`),
    t('steady', 'Extremely normal: reliable +8 power, no surprises'),
    t('captain', 'Natural captain: +6 power to the whole squad'),
    t('heckler', 'Elite heckler: opponent \u22126 power all game'),
    t('late_bloomer', `Late bloomer: gains power each ${periodName}`),
    t('goldfish', 'Goldfish memory: \u00b115 power at random'),
  ];
}

// ---------- Public API ----------

export const LEAGUE_EPOCH = new Date(2026, 0, 1); // Day 1 = Jan 1, 2026 (local)

export function todayKeys(now = new Date()): { dateKey: string; day: number } {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const day =
    Math.round((midnight.getTime() - LEAGUE_EPOCH.getTime()) / 86400000) + 1;
  return { dateKey: `${y}-${m}-${d}`, day };
}

export function generateSport(dateKey: string): Sport {
  const rng = rngFor(`sport:${dateKey}`);

  const adj = pick(rng, ADJECTIVES);
  const noun = pick(rng, NOUNS);
  const suffix = pick(rng, SUFFIXES);
  const name = `${adj} ${noun}${suffix}`;

  const periodName = pick(rng, PERIOD_NAMES);
  const scoringTerm = pick(rng, SCORING_TERMS);
  const pointValue = rint(rng, 1, 5);
  const statNames = pickN(rng, STAT_NAMES, 3) as [string, string, string];

  // Weights: what today's sport actually rewards.
  const raw = [0.5 + rng(), 0.5 + rng(), 0.5 + rng()];
  const sum = raw[0] + raw[1] + raw[2];
  const statWeights = raw.map((w) => w / sum) as [number, number, number];

  const partial = { periodName, scoringTerm };
  const rules = buildRules(partial, noun, rng);
  const quirk = buildQuirk(partial, noun, statNames[0], rng);

  return {
    name,
    venue: pick(rng, VENUES),
    scoringTerm,
    pointValue,
    statNames,
    statWeights,
    rosterSize: rint(rng, 3, 4),
    rules,
    quirk,
    periodName,
    periods: 4,
  };
}

export function generatePool(dateKey: string, sport: Sport): Athlete[] {
  const rng = rngFor(`pool:${dateKey}`);
  const firsts = pickN(rng, FIRST_NAMES, 9);
  const lasts = pickN(rng, LAST_NAMES, 9);
  const traits = traitBank(sport.periodName);

  const pool: Athlete[] = [];
  for (let i = 0; i < 9; i++) {
    pool.push({
      id: i,
      name: `${firsts[i]} ${lasts[i]}`,
      number: rint(rng, 0, 99),
      stats: [rint(rng, 42, 96), rint(rng, 42, 96), rint(rng, 42, 96)],
      trait: pick(rng, traits),
    });
  }
  return pool;
}

export function generateOpponent(dateKey: string): Opponent {
  const rng = rngFor(`opp:${dateKey}`);
  return {
    name: `${pick(rng, OPP_CITIES)} ${pick(rng, OPP_MASCOTS)}`,
    power: 73 + rng() * 9,
  };
}

/** Weighted base power of an athlete under today's sport. */
export function basePower(sport: Sport, ath: Athlete): number {
  return (
    ath.stats[0] * sport.statWeights[0] +
    ath.stats[1] * sport.statWeights[1] +
    ath.stats[2] * sport.statWeights[2]
  );
}
