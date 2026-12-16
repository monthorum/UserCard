// Black-and-white fireworks for "El error oculto" (spec 09): plain particle physics, drawn by the
// HiddenBug overlay on a 2D canvas. Only whites and greys, like the rest of the site.

export const DURATION = 2.5;
const GRAVITY = 220;
const DRAG = 0.985;

/** Grey levels of the sparks (no colour: tests/unit/blackAndWhite.test.js). */
export const GREYS = [255, 230, 200, 170, 140];

/** A burst of `count` sparks from (x, y). `random` is injectable for the tests. */
export function burst(x, y, count = 60, random = Math.random) {
  return Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * Math.PI * 2 + random() * 0.3;
    const speed = 120 + random() * 220;
    return {
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 1,
      decay: 0.55 + random() * 0.5,
      grey: GREYS[Math.floor(random() * GREYS.length)],
    };
  });
}

/** Moves every spark dt seconds and drops the dead ones. Returns the sparks still alive. */
export function step(sparks, dt) {
  const alive = [];
  for (const s of sparks) {
    s.vx *= DRAG;
    s.vy = s.vy * DRAG + GRAVITY * dt;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.life -= s.decay * dt;
    if (s.life > 0) alive.push(s);
  }
  return alive;
}

/** Bursts spread over the show: three launch points across the width, at 0 s, 0.6 s and 1.2 s. */
export function schedule(width, height, random = Math.random) {
  return [0, 0.6, 1.2].map((at, i) => ({ at, x: width * (0.25 + 0.25 * i), y: height * (0.25 + random() * 0.15) }));
}

/**
 * Draws the sparks with fading trails. The last frame is faded toward transparent (destination-out),
 * not painted black, so the 3D card shows through and nothing is left once the sparks die.
 */
export function draw(ctx, sparks, width, height) {
  ctx.globalCompositeOperation = 'destination-out';
  ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
  ctx.fillRect(0, 0, width, height);
  ctx.globalCompositeOperation = 'source-over';
  for (const s of sparks) {
    ctx.fillStyle = `rgba(${s.grey}, ${s.grey}, ${s.grey}, ${Math.max(0, s.life).toFixed(2)})`;
    ctx.fillRect(s.x - 1.5, s.y - 1.5, 3, 3);
  }
}
