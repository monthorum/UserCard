import {
  BufferAttribute,
  CubicBezierCurve3,
  CurvePath,
  CylinderGeometry,
  ExtrudeGeometry,
  LineCurve3,
  PlaneGeometry,
  QuadraticBezierCurve3,
  Shape,
  TorusGeometry,
  TubeGeometry,
  Vector3,
} from 'three';

/** Sizes of the hanger, in scene units. The sheet swings from PIVOT_Y; the strap folds over the bar at BAR_Y. */
export const PIVOT_Y = 1.9;
export const BAR_Y = PIVOT_Y + 0.36;
export const SHEET_TOP = PIVOT_Y - 0.14;
export const MAX_WIDTH = 3.2;
export const MAX_HEIGHT = 2.95;
const FOLD_RADIUS = 0.036;
const STRAP_LENGTH = 6;
const TAIL_LENGTH = 0.34;

/** Every document fits in the same box and keeps its own shape, wide or tall. */
export function sheetSize({ width, height }) {
  const w = Math.min(MAX_WIDTH, (MAX_HEIGHT * width) / height);
  return [w, (w * height) / width];
}

export function sheetGeometry(certificate) {
  const [w, h] = sheetSize(certificate);
  return new PlaneGeometry(w, h, 36, 1).translate(0, SHEET_TOP - h / 2, 0);
}

/** Bends the sheet slightly, like paper: more when it spins fast. */
export function bendSheet(geometry, amount) {
  const position = geometry.attributes.position;
  for (let i = 0; i < position.count; i++) position.setZ(i, -amount * position.getX(i) ** 2);
  position.needsUpdate = true;
  geometry.computeVertexNormals();
}

/** The strap comes down in front, wraps the bar of the D ring and goes back up behind it. */
export function strapGeometry() {
  const fold = Math.PI * FOLD_RADIUS;
  const total = STRAP_LENGTH + fold + TAIL_LENGTH;
  const geometry = new PlaneGeometry(0.3, total, 1, 220);
  const position = geometry.attributes.position;
  for (let i = 0; i < position.count; i++) {
    const s = total / 2 - position.getY(i);
    const angle = Math.max(0, Math.min(Math.PI, (s - STRAP_LENGTH) / FOLD_RADIUS));
    const straight = s < STRAP_LENGTH ? STRAP_LENGTH - s : Math.max(0, s - STRAP_LENGTH - fold);
    position.setXYZ(i, position.getX(i), BAR_Y + straight - Math.sin(angle) * FOLD_RADIUS, Math.cos(angle) * FOLD_RADIUS);
  }
  geometry.setAttribute('position', new BufferAttribute(position.array, 3));
  geometry.computeVertexNormals();
  return geometry;
}

/** D ring: a straight bar on top for the strap, round at the bottom for the swivel. */
export function ringGeometry() {
  const [a, top, bottom, corner] = [0.185, BAR_Y, PIVOT_Y + 0.15, 0.045];
  const v = (x, y) => new Vector3(x, y, 0);
  const path = new CurvePath();
  path.add(new LineCurve3(v(-a + corner, top), v(a - corner, top)));
  path.add(new QuadraticBezierCurve3(v(a - corner, top), v(a, top), v(a, top - corner)));
  path.add(new CubicBezierCurve3(v(a, top - corner), v(a, bottom + 0.03), v(0.1, bottom), v(0, bottom)));
  path.add(new CubicBezierCurve3(v(0, bottom), v(-0.1, bottom), v(-a, bottom + 0.03), v(-a, top - corner)));
  path.add(new QuadraticBezierCurve3(v(-a, top - corner), v(-a, top), v(-a + corner, top)));
  return new TubeGeometry(path, 120, 0.021, 14, true);
}

/** Metal block with rounded edges: the crimp of the strap and the clip of the sheet. */
export function blockGeometry(width, height, depth, radius) {
  const [x, y] = [width / 2, height / 2];
  const shape = new Shape();
  shape.moveTo(-x + radius, -y);
  shape.lineTo(x - radius, -y);
  shape.quadraticCurveTo(x, -y, x, -y + radius);
  shape.lineTo(x, y - radius);
  shape.quadraticCurveTo(x, y, x - radius, y);
  shape.lineTo(-x + radius, y);
  shape.quadraticCurveTo(-x, y, -x, y - radius);
  shape.lineTo(-x, -y + radius);
  shape.quadraticCurveTo(-x, -y, -x + radius, -y);
  const bevel = 0.01;
  const block = { depth: depth - 2 * bevel, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3 };
  return new ExtrudeGeometry(shape, block).translate(0, 0, -depth / 2 + bevel);
}

/** All the pieces of the hanger, shared by every certificate. `turns`: it rotates with the sheet. */
export function hangerPieces() {
  return [
    { geometry: strapGeometry(), y: 0, cloth: true },
    { geometry: ringGeometry(), y: 0 },
    { geometry: blockGeometry(0.32, 0.1, 0.11, 0.02), y: BAR_Y + 0.17 },
    { geometry: new TorusGeometry(0.058, 0.017, 14, 36).rotateY(Math.PI / 2), y: PIVOT_Y + 0.112 },
    { geometry: new CylinderGeometry(0.052, 0.052, 0.035, 28), y: PIVOT_Y + 0.04 },
    { geometry: new CylinderGeometry(0.034, 0.034, 0.13, 24), y: PIVOT_Y - 0.02, turns: true },
    { geometry: blockGeometry(0.36, 0.12, 0.08, 0.025), y: PIVOT_Y - 0.125, turns: true },
  ];
}
