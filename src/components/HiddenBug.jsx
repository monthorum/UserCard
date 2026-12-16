import { useEffect, useRef, useSyncExternalStore } from 'react';
import { burst, DURATION, draw, schedule, step } from '../lib/fireworks.js';
import { track } from '../lib/track.js';

const reducedMotion = (win) => Boolean(win.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

/** Black-and-white fireworks over the 3D area. With reduced motion: one still frame, no animation. */
export function Fireworks({ win = globalThis.window }) {
  const canvas = useRef(null);
  useEffect(() => {
    const el = canvas.current;
    const ctx = el.getContext('2d');
    if (!ctx) return undefined;
    const width = (el.width = el.clientWidth || 600);
    const height = (el.height = el.clientHeight || 600);
    const bursts = schedule(width, height);
    if (reducedMotion(win)) {
      draw(ctx, step(burst(bursts[1].x, bursts[1].y), 0.35), width, height);
      return undefined;
    }
    let sparks = [];
    let launched = 0;
    let elapsed = 0;
    let last = null;
    let frame = 0;
    const tick = (now) => {
      const dt = last === null ? 0 : Math.min(0.05, (now - last) / 1000);
      last = now;
      elapsed += dt;
      while (launched < bursts.length && bursts[launched].at <= elapsed) {
        sparks = sparks.concat(burst(bursts[launched].x, bursts[launched].y));
        launched += 1;
      }
      sparks = step(sparks, dt);
      draw(ctx, sparks, width, height);
      if (elapsed < DURATION || sparks.length) frame = win.requestAnimationFrame(tick);
      else ctx.clearRect(0, 0, width, height);
    };
    frame = win.requestAnimationFrame(tick);
    return () => win.cancelAnimationFrame(frame);
  }, [win]);
  return <canvas ref={canvas} className="bug-fireworks" aria-hidden="true" data-testid="bug-fireworks" />;
}

/** Score card: "¡Felicitaciones!", the points and the best of the visit. Escape closes; focus stays inside. */
export function BugScore({ points, best, onAgain, onClose }) {
  const dialog = useRef(null);
  const again = useRef(null);
  useEffect(() => again.current.focus(), []);
  const onKeyDown = (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      onClose();
      return;
    }
    if (event.key !== 'Tab') return;
    const buttons = [...dialog.current.querySelectorAll('button')];
    const index = buttons.indexOf(event.target);
    const next = event.shiftKey ? index - 1 : index + 1;
    event.preventDefault();
    buttons[(next + buttons.length) % buttons.length].focus();
  };
  return (
    <div
      className="bug-score card"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bug-title"
      ref={dialog}
      onKeyDown={onKeyDown}
      data-testid="bug-score"
    >
      <p className="eyebrow">
        <span className="bug-icon" aria-hidden="true">
          🐞
        </span>{' '}
        Error oculto
      </p>
      <h2 id="bug-title">¡Felicitaciones!</h2>
      <p>Encontraste el error oculto</p>
      <p className="bug-points" data-testid="bug-points">
        {points.toLocaleString('es-CL')} <span>puntos</span>
      </p>
      <p className="muted">Tu mejor puntaje en esta visita: {best.toLocaleString('es-CL')}</p>
      <p className="muted bug-qa">Lo encontraste como lo haría un tester: llevando el sistema al extremo.</p>
      <div className="bug-actions">
        <button type="button" className="button primary" ref={again} onClick={onAgain}>
          Otra vez
        </button>
        <button type="button" className="button" onClick={onClose}>
          Cerrar
        </button>
      </div>
    </div>
  );
}

/** The game layer over the 3D card (spec 09): live counter while spinning, fireworks and score at the end. */
export default function HiddenBug({ bug }) {
  const { status, points, best } = useSyncExternalStore(bug.subscribe, bug.getSnapshot, bug.getSnapshot);
  useEffect(() => {
    if (status === 'finished') track('error_oculto', { puntos: points });
  }, [status, points]);
  if (status === 'spinning') {
    return (
      <p className="bug-pill" data-testid="bug-pill">
        <span aria-hidden="true">
          <span className="bug-icon">🐞</span> +{points}
        </span>
        <span className="sr-only" aria-live="polite">
          {points >= 100 ? `Error oculto: ${Math.floor(points / 100) * 100} puntos` : 'Encontraste algo raro en la cinta'}
        </span>
      </p>
    );
  }
  if (status !== 'finished') return null;
  return (
    <>
      <Fireworks />
      <BugScore points={points} best={best} onAgain={bug.restart} onClose={bug.restart} />
    </>
  );
}
