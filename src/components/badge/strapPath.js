import { CatmullRomCurve3, Vector3 } from 'three';

/** Strap width in world units: fits the ring's opening (the ring is ~0.31 wide). */
export const STRAP_WIDTH = 0.22;
const UPPER_SAMPLES = 32;
const BLEND_POINTS = 14;
const WORLD_FORWARD = new Vector3(0, 0, 1);
const CARD_SIDE = new Vector3(1, 0, 0);

// Card-local geometry of the ring's top bar (from the GLB: the ring spans y 1.32–1.57, depth z -0.12–0.02).
const BAR_CENTER = new Vector3(0, 1.53, -0.05);
const FOLD_RADIUS = 0.085;
const LAYER_TOP = 1.78;
// The folded-back tail is short (like a sewn lanyard): if it ran as high as the front layer, it peeked
// out beside it whenever the card turned.
const TAIL_TOP = 1.6;
// The tail is also a bit narrower, so the front layer covers it when the card is pulled sideways.
const TAIL_WIDTH = 0.6;

// Straight end (variants a, b): just behind the ring, straight up the card's own axis. Constant depth:
// a segment that changes depth foreshortens on screen when the card turns, and the flat strap (a)
// then drew a triangle at the bend.
const STRAIGHT_END = new Vector3(0, 1.45, -0.13);
const STRAIGHT_EXIT = new Vector3(0, 1.75, -0.13);
// The free strap leaves the card along the card's up axis for this long, so there is no kink
// (a kink folded the ribbon's inner edge over itself and looked like a notch).
const LEAD_OUT = 0.3;
const CARD_UP = new Vector3(0, 1, 0);
const STRAIGHT_STEPS = 4;
const FOLD_LAYER_STEPS = 4;
const FOLD_ARC_STEPS = 9;

/** Points of the strap that are fixed to the card, in card coordinates, ordered from the strap's end. */
function localPoints(variant) {
  const points = [];
  if (variant === 'c') {
    const back = BAR_CENTER.z - FOLD_RADIUS;
    const front = BAR_CENTER.z + FOLD_RADIUS;
    // Back layer: hidden behind the front one, coming down to the bar.
    for (let i = 0; i < FOLD_LAYER_STEPS; i += 1) {
      const y = TAIL_TOP - ((TAIL_TOP - BAR_CENTER.y) * i) / FOLD_LAYER_STEPS;
      points.push({ p: new Vector3(0, y, back), ao: 0.78, w: TAIL_WIDTH });
    }
    // Under the bar, through the ring, from back to front.
    for (let i = 0; i <= FOLD_ARC_STEPS; i += 1) {
      const angle = (Math.PI * i) / FOLD_ARC_STEPS;
      const p = new Vector3(0, BAR_CENTER.y - FOLD_RADIUS * Math.sin(angle), BAR_CENTER.z - FOLD_RADIUS * Math.cos(angle));
      points.push({ p, ao: 0.62 + 0.16 * Math.abs(Math.cos(angle)), w: TAIL_WIDTH + ((1 - TAIL_WIDTH) * i) / FOLD_ARC_STEPS });
    }
    // Front layer going back up.
    for (let i = 1; i <= FOLD_LAYER_STEPS; i += 1) {
      const y = BAR_CENTER.y + ((LAYER_TOP - BAR_CENTER.y) * i) / FOLD_LAYER_STEPS;
      points.push({ p: new Vector3(0, y, front), ao: 0.82 + (0.1 * i) / FOLD_LAYER_STEPS, w: 1 });
    }
    return points;
  }
  for (let i = 0; i < STRAIGHT_STEPS; i += 1) {
    const t = i / (STRAIGHT_STEPS - 1);
    points.push({ p: new Vector3().lerpVectors(STRAIGHT_END, STRAIGHT_EXIT, t), ao: 0.8 + 0.12 * t, w: 1 });
  }
  return points;
}

/** Preallocated buffers reused every frame (no garbage at 60 fps). */
export function createStrapPath() {
  const max = FOLD_LAYER_STEPS * 2 + FOLD_ARC_STEPS + 1 + UPPER_SAMPLES;
  return {
    count: 0,
    points: Array.from({ length: max }, () => new Vector3()),
    sides: Array.from({ length: max }, () => new Vector3()),
    ao: new Float32Array(max),
    widths: new Float32Array(max),
    flat: new Float32Array(max * 3),
    curve: new CatmullRomCurve3([new Vector3(), new Vector3(), new Vector3(), new Vector3(), new Vector3()], false, 'chordal'),
    local: { a: localPoints('a'), b: localPoints('b'), c: localPoints('c') },
    tmp: { tangent: new Vector3(), side: new Vector3(), cardSide: new Vector3(), cardUp: new Vector3() },
  };
}

/**
 * Builds the strap from its end on the card up to the fixed point: card-attached points first
 * (rotated and moved with the card, so they never lag behind it), then the physics curve.
 * Every point gets a side vector; the strap's width is laid along it, so the ends are cut square.
 */
export function updateStrapPath(path, variant, { cardPosition, cardQuaternion, j2, j1, fixed }) {
  const { points, sides, ao, curve, tmp } = path;
  const local = path.local[variant];
  tmp.cardSide.copy(CARD_SIDE).applyQuaternion(cardQuaternion);
  tmp.cardUp.copy(CARD_UP).applyQuaternion(cardQuaternion);

  let n = 0;
  for (const item of local) {
    points[n].copy(item.p).applyQuaternion(cardQuaternion).add(cardPosition);
    sides[n].copy(tmp.cardSide);
    ao[n] = item.ao;
    path.widths[n] = item.w;
    n += 1;
  }

  curve.points[0].copy(points[n - 1]);
  curve.points[1].copy(tmp.cardUp).multiplyScalar(LEAD_OUT).add(points[n - 1]);
  curve.points[2].copy(j2);
  curve.points[3].copy(j1);
  curve.points[4].copy(fixed);
  const upper = curve.getSpacedPoints(UPPER_SAMPLES);
  // upper[0] is the last card point again: skip it so no segment has zero length.
  for (let i = 1; i < upper.length; i += 1) {
    points[n].copy(upper[i]);
    const next = upper[Math.min(i + 1, upper.length - 1)];
    tmp.tangent.subVectors(next, upper[i - 1]).normalize();
    tmp.side.crossVectors(tmp.tangent, WORLD_FORWARD);
    if (tmp.side.lengthSq() < 1e-8) tmp.side.copy(sides[n - 1]);
    tmp.side.normalize();
    if (tmp.side.dot(sides[n - 1]) < 0) tmp.side.negate();
    // Blend from the card's axis to the free strap's own orientation over the first few points.
    const blend = Math.min(1, i / BLEND_POINTS);
    sides[n].copy(tmp.cardSide).lerp(tmp.side, blend).normalize();
    ao[n] = Math.min(1, ao[n - 1] + 0.03);
    path.widths[n] = 1;
    n += 1;
  }

  path.count = n;
  for (let i = 0; i < n; i += 1) points[i].toArray(path.flat, i * 3);
  return path;
}
