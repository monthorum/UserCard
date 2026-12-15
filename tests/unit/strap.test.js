import { describe, expect, it, vi } from 'vitest';
import { CanvasTexture, DataTexture, Euler, Quaternion, RepeatWrapping, SRGBColorSpace, Vector3 } from 'three';
import { DEFAULT_STRAP_VARIANT, parseStrapVariant, STRAP_VARIANTS } from '../../src/components/badge/strapVariant.js';
import {
  BAR_CENTER,
  BAR_YAW,
  createStrapPath,
  hingeLoop,
  leadOut,
  LOOP,
  STRAP_WIDTH,
  TILE_LENGTH,
  updateStrapPath,
} from '../../src/components/badge/strapPath.js';
import { strapStats } from '../../src/components/badge/strapStats.js';
import { createRibbonGeometry, updateRibbonGeometry } from '../../src/components/badge/ribbonGeometry.js';
import {
  createFabricMap,
  createStitchMap,
  createWeaveNormalMap,
  FABRIC_HEIGHT,
  FABRIC_WIDTH,
  LABEL_MAX_WIDTH,
  STITCH_SIZE,
  weaveHeight,
} from '../../src/components/badge/fabricTexture.js';

const bodies = (cardQuaternion = new Quaternion()) => ({
  cardPosition: new Vector3(0.2, 0.9, 0),
  cardQuaternion,
  // The ring is at y≈2.35 (card 0.9 + 1.45): the next joints hang above it, as the physics keeps them.
  j2: new Vector3(0.3, 3.0, 0),
  j1: new Vector3(0.1, 3.5, 0),
  fixed: new Vector3(0, 4, 0),
});

const tilted = new Quaternion().setFromAxisAngle(new Vector3(0.3, 1, 0.2).normalize(), 0.7);

describe('parseStrapVariant', () => {
  it.each(STRAP_VARIANTS)('acepta ?cinta=%s', (v) => {
    expect(parseStrapVariant(`?cinta=${v}`)).toBe(v);
  });

  it('ignora mayúsculas y espacios', () => {
    expect(parseStrapVariant('?cinta=%20B%20')).toBe('b');
  });

  it.each(['', '?cinta=', '?cinta=z', '?cinta=<script>', '?otra=a', undefined])('usa la variante por defecto con "%s"', (search) => {
    expect(parseStrapVariant(search)).toBe(DEFAULT_STRAP_VARIANT);
  });
});

describe('updateStrapPath', () => {
  it.each(STRAP_VARIANTS)('variante %s: puntos finitos, un vector lateral unitario por punto y sin tramos de largo cero', (variant) => {
    const path = updateStrapPath(createStrapPath(), variant, bodies(tilted));
    expect(path.count).toBeGreaterThan(30);
    for (let i = 0; i < path.count; i += 1) {
      expect(path.points[i].toArray().every(Number.isFinite)).toBe(true);
      expect(path.sides[i].length()).toBeCloseTo(1, 5);
      if (i > 0) expect(path.points[i].distanceTo(path.points[i - 1])).toBeGreaterThan(1e-4);
    }
    expect(path.points[path.count - 1].distanceTo(bodies().fixed)).toBeLessThan(1e-6);
  });

  it.each(STRAP_VARIANTS)('variante %s: el extremo es un corte recto, perpendicular a la cinta (sin triángulo)', (variant) => {
    const path = updateStrapPath(createStrapPath(), variant, bodies(tilted));
    const tangent = new Vector3().subVectors(path.points[1], path.points[0]).normalize();
    expect(Math.abs(path.sides[0].dot(tangent))).toBeLessThan(1e-6);
  });

  it('variante b: la cinta termina detrás de la argolla, siguiendo el giro de la tarjeta y del lazo', () => {
    const input = bodies(tilted);
    const path = updateStrapPath(createStrapPath(), 'b', input);
    const expected = new Vector3(0, -0.08, -0.08)
      .applyQuaternion(path.loop.quaternion)
      .add(BAR_CENTER)
      .applyQuaternion(tilted)
      .add(input.cardPosition);
    expect(path.points[0].distanceTo(expected)).toBeLessThan(1e-6);
    expect(path.sides[0].distanceTo(path.loop.side.clone().applyQuaternion(tilted))).toBeLessThan(1e-6);
  });

  it.each(['a', 'c'])('variante %s: la cinta rodea la barra y sus dos capas quedan cosidas juntas (sin separarse)', (variant) => {
    const path = updateStrapPath(createStrapPath(), variant, bodies());
    const inverse = path.loop.quaternion.clone().invert();
    // In the loop's own frame (origin at the bar, y along the strap, z toward the front).
    const local = path.local[variant].map((item) => item.p);
    const toLoop = (p) => p.clone().sub(bodies().cardPosition).sub(BAR_CENTER).applyQuaternion(inverse);
    expect(toLoop(path.points[0]).distanceTo(local[0])).toBeLessThan(1e-6);
    const zs = local.map((p) => p.z);
    expect(Math.min(...zs)).toBeCloseTo(-LOOP.radius, 6); // goes round the back of the bar…
    expect(Math.max(...zs)).toBeCloseTo(LOOP.radius, 2); // …and the front
    expect(Math.min(...local.map((p) => p.y))).toBeCloseTo(-LOOP.radius, 6); // under the bar
    // Above where the layers meet, both are only the fabric's thickness apart: sewn flat.
    const sewn = local.filter((p) => p.y >= LOOP.meet - 1e-9);
    for (const p of sewn) expect(Math.abs(p.z)).toBeCloseTo(LOOP.gap, 9);
    expect(sewn.some((p) => p.z < 0)).toBe(true);
    expect(sewn.some((p) => p.z > 0)).toBe(true);
    // The tail's cut end is under the stitched patch; both sewn layers are as wide as the strap, and
    // around the bar it is gathered to fit inside the ring.
    expect(local[0].y).toBeGreaterThan(LOOP.seamBottom);
    expect(local[0].y).toBeLessThan(LOOP.seamTop);
    const loop = path.local[variant].length;
    for (let i = 0; i < loop; i += 1) {
      const y = local[i].y;
      if (y >= LOOP.seamBottom - 1e-9) expect(path.widths[i]).toBe(1);
      if (y <= 0) expect(path.widths[i]).toBeCloseTo(LOOP.gathered, 6);
    }
    expect(Array.from(path.widths.subarray(loop, path.count)).every((w) => w === 1)).toBe(true);
  });

  it('variantes a y c: el lazo cae en el hueco sin etiqueta de la textura y la etiqueta sigue sin salto', () => {
    const path = updateStrapPath(createStrapPath(), 'a', bodies());
    const loop = path.local.a.length;
    const label = (60 + LABEL_MAX_WIDTH) / FABRIC_WIDTH;
    for (let i = 0; i < loop; i += 1) {
      expect(path.us[i]).toBeGreaterThan(label);
      expect(path.us[i]).toBeLessThan(1 + 60 / FABRIC_WIDTH);
    }
    const step = path.points[loop].distanceTo(path.points[loop - 1]) / TILE_LENGTH;
    expect(path.us[loop] - path.us[loop - 1]).toBeCloseTo(step, 6);
    const straight = updateStrapPath(createStrapPath(), 'b', bodies());
    expect(straight.us[0]).toBe(0);
  });

  it('la sombra de contacto oscurece cerca de la argolla y se aclara a lo largo de la cinta', () => {
    const path = updateStrapPath(createStrapPath(), 'c', bodies());
    expect(Math.min(...path.ao.slice(0, path.local.c.length))).toBeLessThan(0.7);
    expect(path.ao[path.count - 1]).toBe(1);
  });

  it('si la cinta apunta justo hacia la cámara, reutiliza el vector lateral anterior', () => {
    const input = { ...bodies(), j2: new Vector3(0.2, 2.65, 0), j1: new Vector3(0.2, 2.65, 3), fixed: new Vector3(0.2, 2.65, 6) };
    const path = updateStrapPath(createStrapPath(), 'b', input);
    for (let i = 0; i < path.count; i += 1) expect(path.sides[i].toArray().every(Number.isFinite)).toBe(true);
  });

  it('el arreglo plano coincide con los puntos', () => {
    const path = updateStrapPath(createStrapPath(), 'a', bodies());
    expect(Array.from(path.flat.subarray(0, 3))).toEqual(path.points[0].toArray().map((v) => Math.fround(v)));
  });
});

describe('updateStrapPath: giro de la tarjeta', () => {
  const yawQuat = (yaw) => new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), yaw);

  it('con la tarjeta de espaldas, la cinta se tuerce media vuelta: arriba al derecho y abajo al revés', () => {
    const path = createStrapPath();
    const rest = updateStrapPath(createStrapPath(), 'b', bodies()).twist;
    for (let yaw = 0; yaw <= Math.PI + 1e-9; yaw += Math.PI / 30) updateStrapPath(path, 'b', bodies(yawQuat(yaw)));
    // About half a turn more than at rest (at rest it already turns a little: the bar is at 21°, and
    // the strap leans toward the next joint, which is off to one side).
    expect(Math.abs(path.twist - rest - Math.PI)).toBeLessThan(0.45);
    expect(path.sides[0].x).toBeLessThan(-0.9); // card end turned (along the bar, which is at 21°)
    expect(path.sides[path.count - 1].x).toBeGreaterThan(0.97); // top stays facing the viewer (the strap there is slightly slanted)
  });

  it('la torsión es continua entre cuadros (no salta de +π a -π)', () => {
    const path = createStrapPath();
    let previous = updateStrapPath(createStrapPath(), 'c', bodies()).twist;
    for (let yaw = 0; yaw <= 2 * Math.PI; yaw += Math.PI / 40) {
      updateStrapPath(path, 'c', bodies(yawQuat(yaw)));
      expect(Math.abs(path.twist - previous)).toBeLessThan(0.3);
      previous = path.twist;
    }
  });

  it('con la pista del giro de la tarjeta, nunca queda una vuelta entera de más en reposo', () => {
    const path = createStrapPath();
    const rest = updateStrapPath(createStrapPath(), 'b', bodies()).twist;
    path.twist = -2 * Math.PI; // as if the card had spun once during the first fall
    updateStrapPath(path, 'b', { ...bodies(yawQuat(0.05)), yawHint: 0.05 });
    expect(Math.abs(path.twist - rest - 0.05)).toBeLessThan(0.25);
    updateStrapPath(path, 'b', { ...bodies(yawQuat(Math.PI)), yawHint: Math.PI });
    expect(Math.abs(path.twist - rest - Math.PI)).toBeLessThan(0.45);
  });

  it('la torsión forma un pliegue: la mitad de la cinta queda más sombreada', () => {
    const straight = updateStrapPath(createStrapPath(), 'b', bodies());
    const mid = Math.floor(straight.count * 0.6);
    const before = straight.ao[mid];
    const path = createStrapPath();
    for (let yaw = 0; yaw <= Math.PI; yaw += Math.PI / 30) updateStrapPath(path, 'b', bodies(yawQuat(yaw)));
    expect(path.ao[mid]).toBeLessThan(before);
  });
});

describe('hingeLoop: el lazo cosido gira alrededor de la barra hacia la cinta', () => {
  const card = new Vector3(0, 0, 0);
  const at = (x, y, z) => new Vector3(x, y, z).add(BAR_CENTER);
  const loopOf = (next) => hingeLoop(createStrapPath(), card, new Quaternion(), next);
  const barAxis = new Vector3(Math.cos(BAR_YAW), 0, -Math.sin(BAR_YAW));

  it('con la cinta hacia arriba, el lazo queda derecho y a lo largo de la barra (girada 21°)', () => {
    const loop = loopOf(at(0, 1, 0));
    expect(BAR_YAW).toBeCloseTo((21 * Math.PI) / 180, 1);
    expect(loop.up.distanceTo(new Vector3(0, 1, 0))).toBeLessThan(1e-9);
    expect(loop.side.distanceTo(barAxis)).toBeLessThan(1e-9);
  });

  it('con la cinta hacia adelante, el lazo se inclina hacia adelante sobre la barra', () => {
    const loop = loopOf(at(Math.sin(BAR_YAW), 1, Math.cos(BAR_YAW)));
    expect(loop.up.z).toBeGreaterThan(0.6);
    expect(loop.up.y).toBeGreaterThan(0.6);
    expect(loop.side.distanceTo(barAxis)).toBeLessThan(1e-9); // it turns around the bar itself
  });

  it('con la tarjeta empujada sobre la cinta, el lazo gira hasta 100° y no más', () => {
    const loop = loopOf(at(0, -1, 0.01));
    expect(loop.up.angleTo(new Vector3(0, 1, 0))).toBeCloseTo((100 * Math.PI) / 180, 3);
  });

  it('hacia un lado (a lo largo de la barra), el lazo se ladea hasta 70°', () => {
    const loop = loopOf(
      barAxis
        .clone()
        .multiplyScalar(5)
        .add(new Vector3(0, 0.01, 0))
        .add(BAR_CENTER),
    );
    expect(loop.up.angleTo(new Vector3(0, 1, 0))).toBeCloseTo((70 * Math.PI) / 180, 6);
    expect(loop.up.dot(barAxis)).toBeGreaterThan(0.9);
  });

  it('una unión pegada a la barra no lo mueve', () => {
    const loop = loopOf(at(0.05, -0.02, 0.03));
    expect(loop.up.distanceTo(new Vector3(0, 1, 0))).toBeLessThan(1e-9);
  });

  it('usa el marco de la tarjeta', () => {
    const turned = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), Math.PI);
    const loop = hingeLoop(createStrapPath(), card, turned, new Vector3(0, 1, 0).add(BAR_CENTER.clone().applyQuaternion(turned)));
    expect(loop.up.distanceTo(new Vector3(0, 1, 0))).toBeLessThan(1e-9);
  });
});

describe('leadOut', () => {
  const up = new Vector3(0, 1, 0);
  const end = new Vector3();
  it('sale derecho cuando la cinta sigue hacia arriba', () => {
    expect(leadOut(end, up, new Vector3(0, 2, 0), new Vector3())).toBeCloseTo(0.3, 9);
  });
  it('sale corto cuando la cinta vuelve hacia atrás (sin pico)', () => {
    expect(leadOut(end, up, new Vector3(0, -2, 0), new Vector3())).toBeCloseTo(0.045, 9);
  });
  it('nunca pasa más allá de la próxima unión', () => {
    expect(leadOut(end, up, new Vector3(0, 0.1, 0), new Vector3())).toBeCloseTo(0.06, 9);
    expect(leadOut(end, up, end.clone(), new Vector3())).toBeCloseTo(0.02, 9);
  });
});

describe('updateStrapPath: prueba de estrés (sin polígonos sueltos)', () => {
  // Deterministic pseudo-random poses like the physics makes them: the card anywhere within the
  // strap's reach, the strap sagging when slack, and the card tilted (±57°) and turned (any yaw).
  let seed = 12345;
  const random = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  const POSES = 3000;

  it.each(['a', 'b', 'c'])('variante %s: 3000 poses extremas casi sin cuadros torcidos ni bordes doblados', (variant) => {
    const path = createStrapPath();
    const counts = { twisted: 0, reversed: 0 };
    const jumps = [];
    for (let i = 0; i < POSES; i += 1) {
      const fixed = new Vector3(0, 4, 0);
      const ring = new Vector3(random() * 2 - 1, random() * 2 - 1, random() * 2 - 1)
        .normalize()
        .multiplyScalar(0.5 + 2.5 * random())
        .add(fixed);
      const slack = Math.max(0, 3 - ring.distanceTo(fixed));
      const sag = () => new Vector3((random() - 0.5) * 0.4, -slack * 0.5 * random(), (random() - 0.5) * 0.4);
      const j1 = fixed
        .clone()
        .lerp(ring, 1 / 3)
        .add(sag());
      const j2 = fixed
        .clone()
        .lerp(ring, 2 / 3)
        .add(sag());
      const yaw = (random() * 2 - 1) * Math.PI;
      const cardQuaternion = new Quaternion().setFromEuler(new Euler((random() * 2 - 1) * 1.0, yaw, (random() * 2 - 1) * 1.0, 'YXZ'));
      const cardPosition = ring.clone().sub(new Vector3(0, 1.45, 0).applyQuaternion(cardQuaternion));
      updateStrapPath(path, variant, { cardPosition, cardQuaternion, j2, j1, fixed, yawHint: yaw });
      const stats = strapStats(path, STRAP_WIDTH);
      if (stats.twisted) counts.twisted += 1;
      if (stats.reversed) counts.reversed += 1;
      jumps.push(stats.maxSideJump);
    }
    jumps.sort((x, y) => x - y);
    // Before the fix: ~half of these poses had bow ties or edges folded back, and jumps up to 180°.
    expect(counts.twisted).toBeLessThanOrEqual(POSES * 0.001);
    expect(counts.reversed).toBeLessThanOrEqual(POSES * 0.02);
    expect(jumps[Math.floor(POSES * 0.95)]).toBeLessThan(70);
  });
});

describe('ribbonGeometry', () => {
  it('los triángulos miran hacia el mismo lado que la normal (la cara impresa hacia la cámara)', () => {
    const path = updateStrapPath(createStrapPath(), 'b', bodies());
    const geometry = createRibbonGeometry(path.points.length);
    updateRibbonGeometry(geometry, path, STRAP_WIDTH, 1);
    const pos = geometry.attributes.position;
    const [a, b, c] = geometry.index.array.slice(0, 3);
    const va = new Vector3().fromBufferAttribute(pos, a);
    const face = new Vector3()
      .subVectors(new Vector3().fromBufferAttribute(pos, b), va)
      .cross(new Vector3().fromBufferAttribute(pos, c).sub(va));
    const normal = new Vector3().fromBufferAttribute(geometry.attributes.normal, a);
    expect(face.dot(normal)).toBeGreaterThan(0);
  });

  it('pone el ancho de la cinta en cada punto y reparte la textura por largo real', () => {
    const path = updateStrapPath(createStrapPath(), 'b', bodies(tilted));
    const geometry = createRibbonGeometry(path.points.length);
    expect(geometry.drawRange.count).toBe(0);
    const length = updateRibbonGeometry(geometry, path, STRAP_WIDTH, 1);
    const pos = geometry.attributes.position.array;
    const left = new Vector3(pos[0], pos[1], pos[2]);
    const right = new Vector3(pos[3], pos[4], pos[5]);
    expect(left.distanceTo(right)).toBeCloseTo(STRAP_WIDTH, 5);
    expect(geometry.drawRange.count).toBe((path.count - 1) * 6);
    const uv = geometry.attributes.uv.array;
    expect(uv[0]).toBe(0);
    expect(uv[(path.count - 1) * 4]).toBeCloseTo(path.us[path.count - 1], 5);
    expect(path.us[path.count - 1]).toBeCloseTo(length / TILE_LENGTH, 4);
    expect([uv[1], uv[3]]).toEqual([0, 1]);
    const normal = new Vector3(...geometry.attributes.normal.array.slice(0, 3));
    expect(normal.length()).toBeCloseTo(1, 5);
    expect(Math.abs(normal.dot(path.sides[0]))).toBeLessThan(1e-5);
  });

  it('usa el ancho de cada punto y el color de la sombra de contacto', () => {
    const path = updateStrapPath(createStrapPath(), 'c', bodies());
    const geometry = createRibbonGeometry(path.points.length);
    updateRibbonGeometry(geometry, path, STRAP_WIDTH, 1);
    const pos = geometry.attributes.position.array;
    const width = Math.hypot(pos[0] - pos[3], pos[1] - pos[4], pos[2] - pos[5]);
    expect(width).toBeCloseTo(STRAP_WIDTH * path.widths[0], 5);
    expect(geometry.attributes.color.array[0]).toBeCloseTo(path.ao[0], 5);
  });

  it('sin coordenadas propias reparte la textura por largo real', () => {
    const geometry = createRibbonGeometry(4);
    const two = {
      count: 2,
      points: [new Vector3(), new Vector3(0, 2, 0)],
      sides: [new Vector3(1, 0, 0), new Vector3(1, 0, 0)],
      ao: [1, 1],
      widths: [1, 1],
    };
    expect(updateRibbonGeometry(geometry, two, 0.2, 4)).toBe(2);
    expect(geometry.attributes.uv.array[4]).toBeCloseTo(0.5, 9);
  });

  it('con un solo punto no dibuja nada', () => {
    const geometry = createRibbonGeometry(4);
    const one = { count: 1, points: [new Vector3()], sides: [new Vector3(1, 0, 0)], ao: [1], widths: [1] };
    expect(updateRibbonGeometry(geometry, one, 0.2, 1)).toBe(0);
    expect(geometry.drawRange.count).toBe(0);
  });
});

describe('fabricTexture', () => {
  function fakeDocument(extra = {}) {
    const ctx = new Proxy(
      { calls: [], ...extra },
      {
        get: (target, prop) => (prop in target ? target[prop] : (...args) => target.calls.push([prop, ...args])),
        set: (target, prop, value) => {
          target.calls.push([`set:${String(prop)}`, value]);
          return true;
        },
      },
    );
    const canvas = { width: 0, height: 0, getContext: vi.fn(() => ctx) };
    return { doc: { createElement: vi.fn(() => canvas) }, canvas, ctx };
  }

  it('dibuja tejido, bordes cosidos y la etiqueta en un canvas local', () => {
    const { doc, canvas, ctx } = fakeDocument();
    const texture = createFabricMap('MANUEL MENDOZA', doc);
    const names = ctx.calls.map((c) => c[0]);
    expect([canvas.width, canvas.height]).toEqual([FABRIC_WIDTH, FABRIC_HEIGHT]);
    expect(names).toContain('setLineDash');
    expect(ctx.calls.find((c) => c[0] === 'fillText')).toEqual(['fillText', 'MANUEL MENDOZA', 60, FABRIC_HEIGHT / 2, LABEL_MAX_WIDTH]);
    expect(names).not.toContain('scale');
    expect(texture).toBeInstanceOf(CanvasTexture);
    expect(texture.image).toBe(canvas);
    expect([texture.wrapS, texture.wrapT]).toEqual([RepeatWrapping, RepeatWrapping]);
    expect(texture.colorSpace).toBe(SRGBColorSpace);
    expect(texture.anisotropy).toBe(16);
  });

  it('el reverso refleja la etiqueta dentro de su propio espacio (mismo hueco para la cola doblada)', () => {
    const { doc, ctx } = fakeDocument({ measureText: () => ({ width: 1200 }) });
    createFabricMap('MANUEL', doc, { mirror: true });
    expect(ctx.calls).toContainEqual(['translate', 60 * 2 + 1200, 0]);
    expect(ctx.calls).toContainEqual(['scale', -1, 1]);
  });

  it('el reverso limita el ancho medido de la etiqueta y tolera un navegador sin medida', () => {
    const wide = fakeDocument({ measureText: () => ({ width: 5000 }) });
    createFabricMap('X', wide.doc, { mirror: true });
    expect(wide.ctx.calls).toContainEqual(['translate', 60 * 2 + LABEL_MAX_WIDTH, 0]);
    const none = fakeDocument({ measureText: () => ({}) });
    createFabricMap('X', none.doc, { mirror: true });
    expect(none.ctx.calls).toContainEqual(['translate', 60 * 2, 0]);
  });

  it('usa solo grises (diseño en blanco y negro)', () => {
    const { doc, ctx } = fakeDocument();
    createFabricMap('X', doc);
    const colors = ctx.calls.filter((c) => c[0] === 'set:fillStyle' || c[0] === 'set:strokeStyle').map((c) => c[1]);
    for (const color of colors) {
      const rgb = color.startsWith('#')
        ? [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16))
        : color.match(/\d+/g).slice(0, 3).map(Number);
      expect(new Set(rgb).size).toBe(1);
    }
  });

  it('la costura es un pespunte negro en caja con X, sobre fondo transparente', () => {
    const { doc, canvas, ctx } = fakeDocument();
    const texture = createStitchMap(doc);
    expect([canvas.width, canvas.height]).toEqual([STITCH_SIZE, STITCH_SIZE]);
    expect(ctx.calls.map((c) => c[0])).not.toContain('fillRect'); // transparent background
    const strokes = ctx.calls.filter((c) => c[0] === 'stroke').length;
    expect(strokes).toBeGreaterThan(6 * 8 * 2); // 4 sides + 2 diagonals, each made of many stitches (thread + strand)
    const colors = ctx.calls.filter((c) => c[0] === 'set:strokeStyle').map((c) => c[1]);
    expect(new Set(colors)).toEqual(new Set(['#0b0b0b', '#4a4a4a']));
    expect(texture).toBeInstanceOf(CanvasTexture);
    expect(texture.colorSpace).toBe(SRGBColorSpace);
  });

  it('la costura usa el documento global por defecto', () => {
    const { doc } = fakeDocument();
    vi.stubGlobal('document', doc);
    expect(createStitchMap().image).toBe(doc.createElement.mock.results[0].value);
    vi.unstubAllGlobals();
  });

  it('la altura del tejido está entre 0 y 1 y se repite sin costura', () => {
    for (let y = 0; y < 128; y += 7) {
      for (let x = 0; x < 128; x += 5) {
        const h = weaveHeight(x, y, 128);
        expect(h).toBeGreaterThanOrEqual(0);
        expect(h).toBeLessThanOrEqual(1);
        expect(weaveHeight(x + 128, y + 128, 128)).toBeCloseTo(h, 9);
      }
    }
  });

  it('genera un normal map válido (vectores unitarios apuntando hacia afuera)', () => {
    const texture = createWeaveNormalMap(32);
    expect(texture).toBeInstanceOf(DataTexture);
    const { data, width, height } = texture.image;
    expect([width, height]).toEqual([32, 32]);
    for (let i = 0; i < data.length; i += 4 * 37) {
      const n = [data[i], data[i + 1], data[i + 2]].map((v) => (v / 255) * 2 - 1);
      expect(Math.hypot(...n)).toBeCloseTo(1, 1);
      expect(n[2]).toBeGreaterThan(0);
      expect(data[i + 3]).toBe(255);
    }
  });
});
