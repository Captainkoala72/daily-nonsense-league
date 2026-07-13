import React, { useEffect, useState } from 'react';
import type { Sport, Opponent, SimResult, Grade } from '../types';

interface Props {
  day: number;
  sport: Sport;
  opponent: Opponent;
  result: SimResult;
  onOpenStats: () => void;
}

const GRADE_BLURB: Record<Grade, string> = {
  S: 'Franchise-altering performance. Statues will be commissioned.',
  A: 'A statement win. The League Average is filing a complaint.',
  B: 'Gritty. Ugly. A win is a win.',
  C: 'A draw. The league does not believe in overtime.',
  D: 'A narrow defeat. Blame the venue.',
  F: 'A rout. The bus ride home will be silent.',
};

function msUntilTomorrow(): number {
  const now = new Date();
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  return next.getTime() - now.getTime();
}

function fmt(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  const hh = String(Math.floor(s / 3600)).padStart(2, '0');
  const mm = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

export default function ResultPanel({ day, sport, opponent, result, onOpenStats }: Props) {
  const [copied, setCopied] = useState(false);
  const [left, setLeft] = useState(msUntilTomorrow());

  useEffect(() => {
    const t = window.setInterval(() => setLeft(msUntilTomorrow()), 1000);
    return () => window.clearInterval(t);
  }, []);

  const won = result.home > result.away;
  const shareText = [
    `Daily Nonsense League #${day}`,
    `${sport.name.toUpperCase()} \u00b7 Grade ${result.grade}`,
    `${result.emoji}  FINAL ${result.home}\u2013${result.away} vs ${opponent.name}`,
  ].join('\n');

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
    } catch {
      // Fallback for environments without clipboard permission.
      const ta = document.createElement('textarea');
      ta.value = shareText;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        setCopied(true);
      } finally {
        document.body.removeChild(ta);
      }
    }
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section className="card result" aria-labelledby="result-heading">
      <p className="eyebrow">Full time</p>
      <div className="result-top">
        <div className={`grade-badge grade-${result.grade}`} aria-label={`Grade ${result.grade}`}>
          {result.grade}
        </div>
        <div>
          <h2 id="result-heading" className="result-score">
            {result.home}
            <span className="score-dash">{'\u2013'}</span>
            {result.away}
          </h2>
          <p className="result-sub">
            {won ? 'W' : result.home === result.away ? 'T' : 'L'} vs {opponent.name}
          </p>
        </div>
      </div>
      <p className="result-blurb">{GRADE_BLURB[result.grade]}</p>

      <div className="period-grid" aria-label="Score by period">
        {result.periods.map((p, i) => (
          <div
            key={i}
            className={`period-cell ${p.h > p.a ? 'win' : p.h === p.a ? 'tie' : 'loss'}`}
          >
            <span className="period-num">
              {sport.periodName.slice(0, 1).toUpperCase()}
              {i + 1}
            </span>
            <span className="period-score">
              {p.h}
              {'\u2013'}
              {p.a}
            </span>
          </div>
        ))}
      </div>

      <div className="result-actions">
        <button type="button" className="btn primary" onClick={copy}>
          {copied ? 'Copied to clipboard' : 'Share result'}
        </button>
        <button type="button" className="btn ghost" onClick={onOpenStats}>
          Career stats
        </button>
      </div>

      <p className="countdown">
        Next sport invented in <strong>{fmt(left)}</strong>
      </p>
    </section>
  );
}
