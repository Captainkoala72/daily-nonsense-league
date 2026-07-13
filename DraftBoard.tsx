import React, { useEffect, useMemo, useRef } from 'react';
import type { SavedMap, Grade } from '../types';

const GRADES: Grade[] = ['S', 'A', 'B', 'C', 'D', 'F'];

function computeStats(saved: SavedMap, todayKey: string) {
  const entries = Object.values(saved);
  const played = entries.length;
  let wins = 0;
  let ties = 0;
  const dist: Record<Grade, number> = { S: 0, A: 0, B: 0, C: 0, D: 0, F: 0 };
  for (const r of entries) {
    dist[r.grade]++;
    if (r.home > r.away) wins++;
    else if (r.home === r.away) ties++;
  }
  const losses = played - wins - ties;

  // Win streak: consecutive calendar days ending today (or yesterday) with wins.
  let streak = 0;
  const d = new Date();
  const keyOf = (dt: Date) =>
    `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
  // If today hasn't been played yet, streak counts back from yesterday.
  if (!saved[todayKey]) d.setDate(d.getDate() - 1);
  while (true) {
    const k = keyOf(d);
    const r = saved[k];
    if (r && r.home > r.away) {
      streak++;
      d.setDate(d.getDate() - 1);
    } else break;
  }

  return { played, wins, ties, losses, dist, streak };
}

interface Props {
  saved: SavedMap;
  todayKey: string;
  onClose: () => void;
}

export default function StatsModal({ saved, todayKey, onClose }: Props) {
  const s = useMemo(() => computeStats(saved, todayKey), [saved, todayKey]);
  const maxDist = Math.max(1, ...GRADES.map((g) => s.dist[g]));
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const winPct = s.played ? Math.round((s.wins / s.played) * 100) : 0;

  return (
    <div className="overlay" onClick={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="stats-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-head">
          <h2 id="stats-title" className="section-title">
            Career stats
          </h2>
          <button ref={closeRef} type="button" className="btn ghost close" onClick={onClose} aria-label="Close stats">
            {'\u2715'}
          </button>
        </div>

        <div className="stat-tiles">
          <div className="tile">
            <span className="tile-num">{s.played}</span>
            <span className="tile-label">Seasons</span>
          </div>
          <div className="tile">
            <span className="tile-num">{winPct}%</span>
            <span className="tile-label">Win rate</span>
          </div>
          <div className="tile">
            <span className="tile-num">{s.streak}</span>
            <span className="tile-label">Win streak</span>
          </div>
          <div className="tile">
            <span className="tile-num">
              {s.wins}-{s.losses}-{s.ties}
            </span>
            <span className="tile-label">Record</span>
          </div>
        </div>

        <h3 className="dist-title">Grade distribution</h3>
        <div className="dist">
          {GRADES.map((g) => (
            <div key={g} className="dist-row">
              <span className="dist-grade">{g}</span>
              <span className="dist-track">
                <span
                  className={`dist-fill grade-${g}`}
                  style={{ width: `${(s.dist[g] / maxDist) * 100}%` }}
                >
                  {s.dist[g] > 0 ? s.dist[g] : ''}
                </span>
              </span>
            </div>
          ))}
        </div>

        {s.played === 0 && (
          <p className="empty-note">No matches on record. Draft a squad to start your career.</p>
        )}
      </div>
    </div>
  );
}
