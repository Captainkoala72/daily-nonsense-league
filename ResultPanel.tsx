import React from 'react';
import type { Sport } from '../types';

export default function SportCard({ sport }: { sport: Sport }) {
  return (
    <section className="card sport-card" aria-labelledby="sport-name">
      <p className="eyebrow">{'Today\u2019s sport'}</p>
      <h2 id="sport-name" className="sport-name">
        {sport.name}
      </h2>
      <p className="venue">
        Played in {sport.venue}. A {sport.scoringTerm} is worth {sport.pointValue}{' '}
        {sport.pointValue === 1 ? 'point' : 'points'}. Four {sport.periodName}s.
      </p>

      <ul className="rules">
        {sport.rules.map((r, i) => (
          <li key={i}>{r}</li>
        ))}
      </ul>

      <div className="quirk" role="note">
        <span className="quirk-label">House rule</span>
        <p>{sport.quirk.text}</p>
      </div>
    </section>
  );
}
