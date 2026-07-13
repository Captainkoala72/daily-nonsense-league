import React, { useEffect, useMemo, useState } from 'react';
import {
  todayKeys,
  generateSport,
  generatePool,
  generateOpponent,
} from './lib/generator';
import { simulate } from './lib/sim';
import type { SavedMap, SavedResult, SimResult } from './types';
import SportCard from './components/SportCard';
import DraftBoard from './components/DraftBoard';
import SimPanel from './components/SimPanel';
import ResultPanel from './components/ResultPanel';
import StatsModal from './components/StatsModal';

const STORAGE_KEY = 'dnl_results_v1';

function loadSaved(): SavedMap {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as SavedMap) : {};
  } catch {
    return {};
  }
}

function persist(map: SavedMap) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Storage unavailable (private mode, etc.) — game still works for the session.
  }
}

type Phase = 'draft' | 'sim' | 'result';

const BUNTING_COLORS = ['pine', 'gold', 'red'] as const;

export default function App() {
  const { dateKey, day } = useMemo(() => todayKeys(), []);
  const sport = useMemo(() => generateSport(dateKey), [dateKey]);
  const pool = useMemo(() => generatePool(dateKey, sport), [dateKey, sport]);
  const opponent = useMemo(() => generateOpponent(dateKey), [dateKey]);

  const [saved, setSaved] = useState<SavedMap>(() => loadSaved());
  const priorToday = saved[dateKey];

  const [selected, setSelected] = useState<number[]>(
    () => priorToday?.rosterIds ?? []
  );
  const [phase, setPhase] = useState<Phase>(priorToday ? 'result' : 'draft');
  const [statsOpen, setStatsOpen] = useState(false);

  const result: SimResult | null = useMemo(() => {
    if (selected.length !== sport.rosterSize) return null;
    if (phase === 'draft') return null;
    const roster = pool.filter((a) => selected.includes(a.id));
    return simulate(dateKey, sport, roster, opponent);
  }, [phase, selected, dateKey, sport, pool, opponent]);

  useEffect(() => {
    if (phase === 'result' && result && !saved[dateKey]) {
      const entry: SavedResult = {
        day,
        dateKey,
        sportName: sport.name,
        opponentName: opponent.name,
        rosterIds: [...selected].sort((a, b) => a - b),
        home: result.home,
        away: result.away,
        grade: result.grade,
        emoji: result.emoji,
      };
      const next = { ...saved, [dateKey]: entry };
      setSaved(next);
      persist(next);
    }
  }, [phase, result, saved, dateKey, day, sport.name, opponent.name, selected]);

  const toggle = (id: number) => {
    setSelected((cur) =>
      cur.includes(id)
        ? cur.filter((x) => x !== id)
        : cur.length < sport.rosterSize
          ? [...cur, id]
          : cur
    );
  };

  const dateLabel = useMemo(
    () =>
      new Date().toLocaleDateString(undefined, {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
      }),
    []
  );

  return (
    <div className="page">
      <div className="bunting" aria-hidden="true">
        {Array.from({ length: 14 }, (_, i) => (
          <i key={i} className={`flag ${BUNTING_COLORS[i % 3]}`} />
        ))}
      </div>

      <header className="masthead">
        <div className="masthead-row">
          <h1 className="wordmark">
            Daily Nonsense <span>League</span>
          </h1>
          <button
            type="button"
            className="btn ghost stats-btn"
            onClick={() => setStatsOpen(true)}
            aria-label="Open career stats"
          >
            Stats
          </button>
        </div>
        <p className="dateline">
          Matchday <strong>#{day}</strong> {'\u00b7'} {dateLabel} {'\u00b7'} one
          sport per day, invented fresh
        </p>
      </header>

      <main>
        <SportCard sport={sport} />

        {phase === 'draft' && (
          <DraftBoard
            sport={sport}
            pool={pool}
            selected={selected}
            onToggle={toggle}
            onLockIn={() => setPhase('sim')}
          />
        )}

        {phase !== 'draft' && result && (
          <SimPanel
            sport={sport}
            opponent={opponent}
            result={result}
            instant={Boolean(priorToday) && phase === 'result'}
            onDone={() => setPhase('result')}
          />
        )}

        {phase === 'result' && result && (
          <ResultPanel
            day={day}
            sport={sport}
            opponent={opponent}
            result={result}
            onOpenStats={() => setStatsOpen(true)}
          />
        )}
      </main>

      <footer className="footer">
        <p>
          The League Average never sleeps. New sport at midnight, local time.
        </p>
      </footer>

      {statsOpen && (
        <StatsModal saved={saved} todayKey={dateKey} onClose={() => setStatsOpen(false)} />
      )}
    </div>
  );
}
