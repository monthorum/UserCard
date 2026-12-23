import {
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

/**
 * Sizes of the hanger, in scene units. Ring and sheet meet at JOINT_Y, the loop under the ring: it is the origin
 * of both, so every geometry of this file is measured from there and they can turn without coming apart (issue 109).
 */
const PIN_Y = 1.9;
const BAR_Y = PIN_Y + 0.36;
export const JOINT_Y = PIN_Y + 0.112;
/** Height of the bar of the ring and of the metal crimp that closes the strap, from the joint. */
export const BAR_HEIGHT = BAR_Y - JOINT_Y;
export const CRIMP_HEIGHT = BAR_HEIGHT + 0.17;
/** Top edge of the sheets, from the joint. */
export const SHEET_TOP = PIN_Y - 0.14 - JOINT_Y;
export const STRAP_WIDTH = 0.3;
export const MAX_WIDTH = 3.2;
export const MAX_HEIGHT = 2.95;
const FOLD_RADIUS = 0.036;
/** How much strap goes up on each side of the bar, up to the crimp. */
const FOLD_SIDE = 0.2;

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

/** End of the strap: it wraps the bar of the ring and both ends meet inside the crimp. It turns with the ring. */
export function foldGeometry() {
  const around = Math.PI * FOLD_RADIUS;
  const total = 2 * FOLD_SIDE + around;
  const geometry = new PlaneGeometry(STRAP_WIDTH, total, 1, 60);
  const position = geometry.attributes.position;
  for (let i = 0; i < position.count; i++) {
    const s = total / 2 - position.getY(i);
    const angle = Math.max(0, Math.min(Math.PI, (s - FOLD_SIDE) / FOLD_RADIUS));
    const straight = s < FOLD_SIDE ? FOLD_SIDE - s : Math.max(0, s - FOLD_SIDE - around);
    position.setXYZ(i, position.getX(i), BAR_HEIGHT + straight - Math.sin(angle) * FOLD_RADIUS, Math.cos(angle) * FOLD_RADIUS);
  }
  geometry.computeVertexNormals();
  return geometry;
}

/** D ring: a straight bar on top for the strap, round at the bottom for the swivel. */
export function ringGeometry() {
  const [a, top, bottom, corner] = [0.185, BAR_HEIGHT, PIN_Y + 0.15 - JOINT_Y, 0.045];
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

/** The pieces of the hanger, shared by every certificate: the ones of the ring and the ones that turn with the sheet. */
export function hangerPieces() {
  return {
    ring: [
      { geometry: foldGeometry(), cloth: true },
      { geometry: ringGeometry() },
      { geometry: blockGeometry(0.32, 0.1, 0.11, 0.02).translate(0, CRIMP_HEIGHT, 0) },
      { geometry: new TorusGeometry(0.058, 0.017, 14, 36).rotateY(Math.PI / 2) },
      { geometry: new CylinderGeometry(0.052, 0.052, 0.035, 28).translate(0, -0.072, 0) },
    ],
    sheet: [
      { geometry: new CylinderGeometry(0.034, 0.034, 0.13, 24).translate(0, -0.132, 0) },
      { geometry: blockGeometry(0.36, 0.12, 0.08, 0.025).translate(0, -0.237, 0) },
    ],
  };
}
