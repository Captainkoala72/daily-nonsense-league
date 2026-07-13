import React from 'react';
import type { Sport, Athlete } from '../types';

interface Props {
  sport: Sport;
  pool: Athlete[];
  selected: number[];
  onToggle: (id: number) => void;
  onLockIn: () => void;
}

function StatBar({ label, value }: { label: string; value: number }) {
  return (
    <div className="stat-row">
      <span className="stat-label">{label}</span>
      <span className="stat-track" aria-hidden="true">
        <span className="stat-fill" style={{ width: `${value}%` }} />
      </span>
      <span className="stat-value">{value}</span>
    </div>
  );
}

export default function DraftBoard({ sport, pool, selected, onToggle, onLockIn }: Props) {
  const full = selected.length === sport.rosterSize;

  return (
    <section className="draft" aria-labelledby="draft-heading">
      <div className="draft-head">
        <h2 id="draft-heading" className="section-title">
          Draft your squad
        </h2>
        <p className="draft-count" role="status">
          <strong>{selected.length}</strong> of {sport.rosterSize} drafted
        </p>
      </div>
      <p className="draft-hint">
        Today rewards {sport.statNames[0]}, {sport.statNames[1]} and{' '}
        {sport.statNames[2]} {'\u2014'} but not equally. Read the traits. Trust nobody.
      </p>

      <div className="pool" role="group" aria-label="Available athletes">
        {pool.map((ath) => {
          const isSel = selected.includes(ath.id);
          const disabled = !isSel && full;
          return (
            <button
              key={ath.id}
              type="button"
              className={`athlete${isSel ? ' selected' : ''}`}
              aria-pressed={isSel}
              disabled={disabled}
              onClick={() => onToggle(ath.id)}
            >
              <div className="athlete-top">
                <span className="jersey">#{ath.number}</span>
                <span className="athlete-name">{ath.name}</span>
              </div>
              <div className="athlete-stats">
                <StatBar label={sport.statNames[0]} value={ath.stats[0]} />
                <StatBar label={sport.statNames[1]} value={ath.stats[1]} />
                <StatBar label={sport.statNames[2]} value={ath.stats[2]} />
              </div>
              <p className="trait">{ath.trait.text}</p>
            </button>
          );
        })}
      </div>

      <button type="button" className="btn primary lock-btn" disabled={!full} onClick={onLockIn}>
        {full ? 'Lock in roster \u2192 sim the match' : `Draft ${sport.rosterSize - selected.length} more`}
      </button>
    </section>
  );
}
