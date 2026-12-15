import { CatmullRomCurve3, Quaternion, Vector3 } from 'three';
import { FABRIC_HEIGHT, FABRIC_WIDTH, LABEL_MAX_WIDTH, LABEL_X } from './fabricTexture.js';

/** Strap width in world units: fits the ring's opening (the ring is ~0.31 wide). */
export const STRAP_WIDTH = 0.22;
/** One texture tile covers this much strap, so the fabric keeps its real proportions. */
export const TILE_LENGTH = STRAP_WIDTH * (FABRIC_WIDTH / FABRIC_HEIGHT);
// 48 samples: a half turn (card showing its QR) spreads over ~4° per segment, so it never shows facets.
const UPPER_SAMPLES = 48;
const TWO_PI = Math.PI * 2;
const CARD_SIDE = new Vector3(1, 0, 0);
const CARD_UP = new Vector3(0, 1, 0);
const CARD_FRONT = new Vector3(0, 0, 1);

// Largest in-plane bend allowed, as curvature × half width. Fabric can't bend sideways within its own
// plane (the inner edge would have to run backwards): past this it turns, like a real strap, and bends
// flat-wise instead. 0.35 keeps the inner edge at least 65% as long as the centre line.
const MAX_IN_PLANE_BEND = 0.35;
const SMOOTH_PASSES = 6;

// Card-local centre of the ring's top bar (from the GLB: the ring spans y 1.32–1.57, depth z -0.12–0.02).
// The strap's sewn end hinges around this bar, like a real lanyard loop.
// Measured from the GLB's ring: the top bar's centre line is at y 1.553, its tube is 0.013 thick, and the
// bar is turned 21° around the card's up axis (its ends sit at z -0.025 and -0.073).
export const BAR_CENTER = new Vector3(0, 1.553, -0.049);
export const BAR_RADIUS = 0.013;
export const BAR_YAW = Math.atan2(0.073 - 0.025, 0.125);
// How far the sewn loop may swing around the bar (toward the front or the back of the card), and how
// far it may lean sideways in the ring. Past these the free strap bends the rest of the way.
const MAX_PITCH = (100 * Math.PI) / 180;
const MAX_LEAN = (70 * Math.PI) / 180;
const HINGE_NEAR = 0.1;
const HINGE_FAR = 0.45;

/**
 * The sewn loop (variants a and c), in the loop's own frame: origin at the bar, x along the bar,
 * y along the strap, z toward the card's front. The strap goes under the bar, both layers come
 * together above it and a box-X stitch sews them flat, so the tail never stands apart.
 */
export const LOOP = {
  // The loop hugs the bar: the card's weight pulls the bar down onto the strap (bar + fabric thickness).
  radius: BAR_RADIUS + 0.006,
  // Height above the bar where the two layers meet.
  meet: 0.06,
  // Half the gap between the sewn layers (fabric thickness).
  gap: 0.006,
  // The stitched patch: from just above where the layers meet up to seamTop.
  seamBottom: 0.07,
  seamTop: 0.27,
  // The tail's cut end is hidden under the top row of stitches.
  tailEnd: 0.26,
  // The front layer runs a bit past the seam before the free strap starts.
  top: 0.32,
  // Around the bar the strap is gathered to fit inside the ring (its opening is ~0.16 wide there),
  // and it opens back to its full width where the layers are sewn.
  gathered: 0.72,
};
const MEET_STEPS = 6;
const ARC_STEPS = 10;

// Straight end (variant b): just behind the ring, straight up the card's own axis (in the loop frame).
const STRAIGHT_END = new Vector3(0, -0.08, -0.08);
const STRAIGHT_EXIT = new Vector3(0, 0.22, -0.08);
const STRAIGHT_STEPS = 4;

// The free strap leaves the loop along its own axis for this long, so there is no kink
// (a kink folded the ribbon's inner edge over itself and looked like a notch).
const LEAD_OUT = 0.3;
// Shortest lead-out: as a fraction of LEAD_OUT, and in world units.
const MIN_LEAD_OUT = 0.15;
const MIN_LEAD = 0.02;

// Texture coordinates: the sewn loop is laid on the blank gap between two labels, so no word is cut
// by the fold or shows reversed on the tail; the label then starts just above the loop.
const BLANK_START = (LABEL_X + LABEL_MAX_WIDTH) / FABRIC_WIDTH + 0.01;
const LABEL_START = 1 + LABEL_X / FABRIC_WIDTH - 0.01;

function sewnLoop() {
  const { radius, meet, gap, tailEnd, top } = LOOP;
  const points = [];
  const ease = (t) => (1 - Math.cos(Math.PI * t)) / 2;
  // Tail (back layer), from its cut end down to where the layers part.
  const { gathered, seamBottom } = LOOP;
  points.push({ p: new Vector3(0, tailEnd, -gap), ao: 0.8, w: 1 });
  points.push({ p: new Vector3(0, seamBottom, -gap), ao: 0.78, w: 1 });
  for (let i = 0; i < MEET_STEPS; i += 1) {
    const t = i / MEET_STEPS;
    // From the meeting point down to the bar's height, opening from the gap to the loop's radius.
    points.push({ p: new Vector3(0, meet * (1 - t), -(gap + (radius - gap) * ease(t))), ao: 0.74, w: 1 + (gathered - 1) * ease(t) });
  }
  // Under the bar, from back to front, pressed against it.
  for (let i = 0; i <= ARC_STEPS; i += 1) {
    const angle = (Math.PI * i) / ARC_STEPS;
    points.push({
      p: new Vector3(0, -radius * Math.sin(angle), -radius * Math.cos(angle)),
      ao: 0.6 + 0.12 * Math.abs(Math.cos(angle)),
      w: gathered,
    });
  }
  for (let i = 1; i <= MEET_STEPS; i += 1) {
    const t = i / MEET_STEPS;
    points.push({ p: new Vector3(0, meet * t, gap + (radius - gap) * (1 - ease(t))), ao: 0.78, w: gathered + (1 - gathered) * ease(t) });
  }
  // Front layer, over the seam and up to the top of the loop.
  points.push({ p: new Vector3(0, seamBottom, gap), ao: 0.84, w: 1 });
  points.push({ p: new Vector3(0, (seamBottom + top) / 2, gap), ao: 0.86, w: 1 });
  points.push({ p: new Vector3(0, top, gap), ao: 0.9, w: 1 });
  return points;
}

function straightEnd() {
  const points = [];
  for (let i = 0; i < STRAIGHT_STEPS; i += 1) {
    const t = i / (STRAIGHT_STEPS - 1);
    points.push({ p: new Vector3().lerpVectors(STRAIGHT_END, STRAIGHT_EXIT, t), ao: 0.8 + 0.12 * t });
  }
  return points;
}

/** Points of the strap that are fixed to the loop, in the loop's frame, ordered from the strap's end. */
function localPoints(variant) {
  const points = variant === 'b' ? straightEnd() : sewnLoop();
  // Texture: the whole loop takes the blank gap (u from BLANK_START to LABEL_START).
  let length = 0;
  const lengths = points.map((item, i) => (length += i ? item.p.distanceTo(points[i - 1].p) : 0));
  const sewn = variant !== 'b';
  for (let i = 0; i < points.length; i += 1) {
    points[i].u = sewn ? BLANK_START + ((LABEL_START - BLANK_START) * lengths[i]) / length : lengths[i] / TILE_LENGTH;
  }
  return points;
}

/** Preallocated buffers reused every frame (no garbage at 60 fps). */
export function createStrapPath() {
  const local = { a: localPoints('a'), b: localPoints('b'), c: localPoints('c') };
  const max = Math.max(...Object.values(local).map((points) => points.length)) + UPPER_SAMPLES;
  return {
    count: 0,
    points: Array.from({ length: max }, () => new Vector3()),
    sides: Array.from({ length: max }, () => new Vector3()),
    tangents: Array.from({ length: max }, () => new Vector3()),
    twist: 0,
    ao: new Float32Array(max),
    widths: new Float32Array(max).fill(1),
    us: new Float32Array(max),
    flat: new Float32Array(max * 3),
    curve: new CatmullRomCurve3([new Vector3(), new Vector3(), new Vector3(), new Vector3(), new Vector3()], false, 'chordal'),
    local,
    // The loop's frame in card coordinates (x along the bar, y along the strap, z its front), and in the world.
    loop: {
      side: new Vector3(),
      up: new Vector3(),
      front: new Vector3(),
      quaternion: new Quaternion(),
      world: new Quaternion(),
      position: new Vector3(),
    },
    tmp: {
      side: new Vector3(),
      cardSide: new Vector3(),
      cardUp: new Vector3(),
      cardProjected: new Vector3(),
      cross: new Vector3(),
      bend: new Vector3(),
      binormal: new Vector3(),
      local: new Vector3(),
      inverse: new Quaternion(),
      turn: new Quaternion(),
    },
  };
}

/**
 * The sewn loop hinges around the ring's bar toward the strap (up to MAX_PITCH) and leans a little
 * sideways in the ring (up to MAX_LEAN): when the card is pushed up past the strap, the strap leaves the
 * ring downwards instead of going up and coming back on itself (that cusp drew a triangle).
 * Sets path.loop (card coordinates) from the direction of the next joint.
 */
export function hingeLoop(path, cardPosition, cardQuaternion, next) {
  const { loop, tmp } = path;
  tmp.inverse.copy(cardQuaternion).invert();
  tmp.local.copy(next).sub(cardPosition).applyQuaternion(tmp.inverse).sub(BAR_CENTER);
  const clamp = (value, max) => Math.max(-max, Math.min(max, value));
  // A joint right next to the bar gives no reliable direction: the hinge fades in with distance.
  const weight = Math.max(0, Math.min(1, (tmp.local.length() - HINGE_NEAR) / (HINGE_FAR - HINGE_NEAR)));
  // Measured in the bar's own frame (it is turned BAR_YAW around the card's up axis): x along the bar.
  tmp.turn.setFromAxisAngle(CARD_UP, -BAR_YAW);
  tmp.local.applyQuaternion(tmp.turn);
  const lean = weight * clamp(Math.atan2(-tmp.local.x, Math.hypot(tmp.local.y, tmp.local.z)), MAX_LEAN);
  const pitch = weight * clamp(Math.atan2(tmp.local.z, tmp.local.y), MAX_PITCH);
  // Pitched around the bar (x), leaned along it (around z), then turned like the bar (around y).
  loop.quaternion.setFromAxisAngle(CARD_SIDE, pitch);
  tmp.turn.setFromAxisAngle(CARD_FRONT, lean);
  loop.quaternion.premultiply(tmp.turn);
  tmp.turn.setFromAxisAngle(CARD_UP, BAR_YAW);
  loop.quaternion.premultiply(tmp.turn);
  loop.side.copy(CARD_SIDE).applyQuaternion(loop.quaternion);
  loop.up.copy(CARD_UP).applyQuaternion(loop.quaternion);
  loop.front.copy(CARD_FRONT).applyQuaternion(loop.quaternion);
  return loop;
}

/**
 * Builds the strap from its end on the card up to the fixed point: loop points first (rotated and
 * moved with the card, so they never lag behind it), then the physics curve.
 * Every point gets a side vector; the strap's width is laid along it, so the ends are cut square.
 */
export function updateStrapPath(path, variant, { cardPosition, cardQuaternion, j2, j1, fixed, yawHint }) {
  const { points, sides, tangents, ao, curve, tmp, us } = path;
  const local = path.local[variant];
  const loop = hingeLoop(path, cardPosition, cardQuaternion, j2);
  // The loop's place in the world (card × loop), for the stitched patch drawn over it.
  loop.world.copy(cardQuaternion).multiply(loop.quaternion);
  loop.position.copy(BAR_CENTER).applyQuaternion(cardQuaternion).add(cardPosition);
  tmp.cardSide.copy(loop.side).applyQuaternion(cardQuaternion);
  tmp.cardUp.copy(loop.up).applyQuaternion(cardQuaternion);

  let n = 0;
  for (const item of local) {
    points[n].copy(item.p).applyQuaternion(loop.quaternion).add(BAR_CENTER).applyQuaternion(cardQuaternion).add(cardPosition);
    sides[n].copy(tmp.cardSide);
    ao[n] = item.ao;
    path.widths[n] = item.w ?? 1;
    us[n] = item.u;
    n += 1;
  }

  curve.points[0].copy(points[n - 1]);
  curve.points[1]
    .copy(tmp.cardUp)
    .multiplyScalar(leadOut(points[n - 1], tmp.cardUp, j2, tmp.side))
    .add(points[n - 1]);
  curve.points[2].copy(j2);
  curve.points[3].copy(j1);
  curve.points[4].copy(fixed);
  // The control points are moved in place, so the curve's cached arc-length table must be rebuilt:
  // with a stale table getSpacedPoints() returned uneven samples (0.013 next to 0.134 long), and the
  // long ones drew visible facets.
  curve.updateArcLengths();
  const upper = curve.getSpacedPoints(UPPER_SAMPLES);
  // upper[0] is the last loop point again: skip it so no segment has zero length.
  const first = n;
  // The loop leaves along its own axis: the bend limit below then also covers the first free point.
  tangents[first - 1].copy(tmp.cardUp);
  const last = first + upper.length - 2;
  for (let i = 1; i < upper.length; i += 1) {
    points[first + i - 1].copy(upper[i]);
    tangents[first + i - 1].subVectors(upper[Math.min(i + 1, upper.length - 1)], upper[i - 1]).normalize();
  }

  // The free strap's own side vector: starts flat facing the viewer at the top (world +x, the way the
  // lanyard hangs from the neck) and is carried down by parallel transport, turning only as much as the
  // strap itself turns. It never depends on the view direction, so it can't flip from one frame (or one
  // segment) to the next when the strap points at the camera.
  tmp.side.copy(CARD_SIDE).addScaledVector(tangents[last], -CARD_SIDE.dot(tangents[last]));
  if (tmp.side.lengthSq() < 1e-8) tmp.side.copy(CARD_FRONT).cross(tangents[last]);
  sides[last].copy(tmp.side.normalize());
  for (let k = last - 1; k >= first; k -= 1) {
    tmp.turn.setFromUnitVectors(tangents[k + 1], tangents[k]);
    sides[k].copy(sides[k + 1]).applyQuaternion(tmp.turn);
    orthonormalize(sides[k], tangents[k]);
  }

  // Twist: the card end follows the loop (turned 180° when the card shows its QR), the top stays put,
  // and the turn is spread evenly along the strap, like a real lanyard twisting on itself.
  const tangent0 = tangents[first];
  tmp.cardProjected.copy(tmp.cardSide).addScaledVector(tangent0, -tmp.cardSide.dot(tangent0)).normalize();
  tmp.cross.crossVectors(sides[first], tmp.cardProjected);
  const rawTwist = Math.atan2(tmp.cross.dot(tangent0), sides[first].dot(tmp.cardProjected));
  // The raw angle only knows the turn modulo 2π. Pick the branch closest to the card's own continuous
  // turn (yawHint, ~0 at the front and ~π showing the QR): then a half turn never jumps from +π to -π,
  // and a spin during the first fall can't leave the strap with a whole extra twist at rest.
  // Without a hint, the previous frame's twist is used.
  const reference = yawHint ?? path.twist;
  path.twist = rawTwist + TWO_PI * Math.round((reference - rawTwist) / TWO_PI);
  const twistAmount = Math.min(1, Math.abs(path.twist) / Math.PI);

  let total = 0;
  for (let k = first + 1; k <= last; k += 1) total += points[k].distanceTo(points[k - 1]);
  let along = 0;
  for (let k = first; k <= last; k += 1) {
    if (k > first) along += points[k].distanceTo(points[k - 1]);
    // The texture runs on from the loop without a seam.
    us[k] = us[first - 1] + (points[first].distanceTo(points[first - 1]) + along) / TILE_LENGTH;
    // total > 0 always: the lead-out point is at least MIN_LEAD away from the loop, so the curve has length.
    const u = along / total;
    sides[k].applyAxisAngle(tangents[k], path.twist * (1 - u));
    // Contact shading near the ring, plus a soft crease where the strap is twisting.
    const crease = 1 - 0.22 * twistAmount * 4 * u * (1 - u);
    ao[k] = Math.min(1, ao[k - 1] + 0.03) * crease;
    path.widths[k] = 1;
  }

  // Where the strap bends sharply (a slack loop when the card is pushed up), turn it so it bends
  // flat-wise: first toward the bend's flat direction, then evened out, then the limit is enforced
  // once more (the evening must not bring the sideways fold back).
  for (let k = first; k < last; k += 1) limitInPlaneBend(path, k, STRAP_WIDTH / 2);
  // The first free point is smoothed too, against the loop's last point, so the strap leaves the loop
  // without a jump; the neck end stays where it is.
  for (let pass = 0; pass < SMOOTH_PASSES; pass += 1) {
    for (let k = first; k < last; k += 1) {
      // 2·own + both neighbours: it can only cancel out if both neighbours point exactly against this
      // side (two full flips in a row), which the side vectors above never do.
      sides[k]
        .multiplyScalar(2)
        .add(sides[k - 1])
        .add(sides[k + 1]);
      orthonormalize(sides[k], tangents[k]);
    }
  }
  for (let k = first; k < last; k += 1) limitInPlaneBend(path, k, STRAP_WIDTH / 2);
  n = last + 1;

  path.count = n;
  for (let i = 0; i < n; i += 1) points[i].toArray(path.flat, i * 3);
  return path;
}

/**
 * How far the strap leaves the loop straight along the loop's axis. Full length when the strap goes
 * on in that direction; short when the next joint is behind it, so the curve turns around instead of
 * overshooting and coming back on itself (a cusp: the strap folded into a triangle).
 */
export function leadOut(end, up, next, scratch) {
  scratch.subVectors(next, end);
  const distance = scratch.length();
  const toward = distance > 1e-6 ? up.dot(scratch) / distance : 0;
  return Math.min(LEAD_OUT * Math.max(MIN_LEAD_OUT, toward), distance * 0.4 + MIN_LEAD);
}

/** Makes side perpendicular to the tangent and of unit length. */
function orthonormalize(side, tangent) {
  side.addScaledVector(tangent, -side.dot(tangent)).normalize();
}

/**
 * Turns the strap around its centre line at point k just enough that its sideways (in-plane) bend
 * stays under MAX_IN_PLANE_BEND: past that the inner edge folds back over itself and draws triangles.
 */
function limitInPlaneBend(path, k, halfWidth) {
  const { points, sides, tangents, tmp } = path;
  const length = points[k + 1].distanceTo(points[k - 1]);
  tmp.bend.subVectors(tangents[k + 1], tangents[k - 1]).divideScalar(length);
  tmp.bend.addScaledVector(tangents[k], -tmp.bend.dot(tangents[k]));
  const curvature = tmp.bend.length();
  if (curvature * halfWidth <= MAX_IN_PLANE_BEND) return;
  tmp.bend.divideScalar(curvature);
  tmp.binormal.crossVectors(tangents[k], tmp.bend);
  // Which way to turn: toward the neighbour already settled (k - 1), so the strap stays continuous
  // even when it lies exactly in its bend plane.
  if (tmp.binormal.dot(sides[k - 1]) < 0) tmp.binormal.negate();
  const inPlane = sides[k].dot(tmp.bend);
  const limit = MAX_IN_PLANE_BEND / (curvature * halfWidth);
  if (Math.abs(inPlane) <= limit) return;
  const sin = Math.sign(inPlane) * limit;
  // Rebuilt from the bend plane: the in-plane part at its limit, the rest flat-wise.
  sides[k]
    .copy(tmp.binormal)
    .multiplyScalar(Math.sqrt(1 - sin * sin))
    .addScaledVector(tmp.bend, sin);
}
