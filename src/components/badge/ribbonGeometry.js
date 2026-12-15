import { BufferAttribute, BufferGeometry, DynamicDrawUsage, Vector3 } from 'three';

/** A strip of quads (two vertices per strap point), with room for maxPoints points. */
export function createRibbonGeometry(maxPoints) {
  const geometry = new BufferGeometry();
  const vertices = maxPoints * 2;
  for (const [name, size] of [
    ['position', 3],
    ['normal', 3],
    ['uv', 2],
    ['color', 3],
  ]) {
    geometry.setAttribute(name, new BufferAttribute(new Float32Array(vertices * size), size).setUsage(DynamicDrawUsage));
  }
  const index = [];
  // Counter-clockwise when seen from the side the normal (side × tangent) points to, so FrontSide is the
  // printed face toward the viewer and BackSide (its own mirrored texture) only shows when the strap twists.
  for (let i = 0; i < maxPoints - 1; i += 1) {
    const a = i * 2;
    index.push(a, a + 2, a + 1, a + 2, a + 3, a + 1);
  }
  geometry.setIndex(index);
  geometry.setDrawRange(0, 0);
  return geometry;
}

const tangent = new Vector3();
const normal = new Vector3();
const offset = new Vector3();

/**
 * Lays the strap's width along each point's side vector, so every cross-section (and both ends) is a
 * straight edge: no triangles where the strap meets the ring. u follows the real length (uvLength per
 * texture tile), so the weave and the text never stretch when the strap is pulled.
 */
export function updateRibbonGeometry(geometry, path, width, uvLength) {
  const { position, normal: normals, uv, color } = geometry.attributes;
  const { points, sides, ao, widths, count } = path;
  let length = 0;
  for (let i = 0; i < count; i += 1) {
    if (i > 0) length += points[i].distanceTo(points[i - 1]);
    tangent.subVectors(points[Math.min(i + 1, count - 1)], points[Math.max(i - 1, 0)]).normalize();
    normal.crossVectors(sides[i], tangent).normalize();
    offset.copy(sides[i]).multiplyScalar((width * widths[i]) / 2);
    // Explicit texture coordinates when the path has them (the sewn loop sits on the label's blank gap).
    const u = path.us ? path.us[i] : length / uvLength;
    for (const [k, sign] of [
      [i * 2, 1],
      [i * 2 + 1, -1],
    ]) {
      position.setXYZ(k, points[i].x + offset.x * sign, points[i].y + offset.y * sign, points[i].z + offset.z * sign);
      normals.setXYZ(k, normal.x, normal.y, normal.z);
      uv.setXY(k, u, sign > 0 ? 0 : 1);
      color.setXYZ(k, ao[i], ao[i], ao[i]);
    }
  }
  for (const attribute of [position, normals, uv, color]) attribute.needsUpdate = true;
  geometry.setDrawRange(0, Math.max(0, count - 1) * 6);
  return length;
}
