import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { Sport, Opponent, SimResult, LogLine } from '../types';

interface Props {
  sport: Sport;
  opponent: Opponent;
  result: SimResult;
  onDone: () => void;
  instant?: boolean;
}

const TICK_MS = 650;

export default function SimPanel({ sport, opponent, result, onDone, instant }: Props) {
  const prefersReduced = useMemo(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    []
  );
  const startInstant = Boolean(instant) || prefersReduced;

  const [cursor, setCursor] = useState(startInstant ? result.log.length : 0);
  const [skipped, setSkipped] = useState(startInstant);
  const feedRef = useRef<HTMLOListElement>(null);
  const doneRef = useRef(false);

  const finished = cursor >= result.log.length;

  useEffect(() => {
    if (finished || skipped) return;
    const t = window.setTimeout(() => setCursor((c) => c + 1), TICK_MS);
    return () => window.clearTimeout(t);
  }, [cursor, finished, skipped]);

  useEffect(() => {
    if (skipped) setCursor(result.log.length);
  }, [skipped, result.log.length]);

  useEffect(() => {
    if (finished && !doneRef.current) {
      doneRef.current = true;
      const t = window.setTimeout(onDone, startInstant ? 0 : 900);
      return () => window.clearTimeout(t);
    }
  }, [finished, onDone, startInstant]);

  useEffect(() => {
    const el = feedRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [cursor]);

  const visible: LogLine[] = result.log.slice(0, cursor);
  const last = visible[visible.length - 1];
  const h = last ? last.h : 0;
  const a = last ? last.a : 0;
  const currentPeriod = last ? last.period : 1;

  return (
    <section className="sim" aria-label="Match simulation">
      <div className="scoreboard" role="status" aria-live="off">
        <div className="board-team">
          <span className="board-label">Your squad</span>
          <span className="board-score">{h}</span>
        </div>
        <div className="board-mid">
          <span className="board-sport">{sport.name}</span>
          <div className="lamps" aria-label={`${sport.periodName} ${currentPeriod} of ${sport.periods}`}>
            {Array.from({ length: sport.periods }, (_, i) => (
              <span
                key={i}
                className={`lamp${i + 1 < currentPeriod ? ' done' : ''}${i + 1 === currentPeriod ? ' live' : ''}`}
              />
            ))}
          </div>
        </div>
        <div className="board-team">
          <span className="board-label">{opponent.name}</span>
          <span className="board-score">{a}</span>
        </div>
      </div>

      <ol className="feed" ref={feedRef} aria-live="polite">
        {visible.map((line, i) => (
          <li key={i} className={`feed-line ${line.kind}`}>
            {line.text}
          </li>
        ))}
      </ol>

      {!finished && (
        <button type="button" className="btn ghost" onClick={() => setSkipped(true)}>
          Skip to final
        </button>
      )}
    </section>
  );
}
