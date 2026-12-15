import { describe, expect, it, vi } from 'vitest';
import { CanvasTexture, DataTexture, Quaternion, RepeatWrapping, SRGBColorSpace, Vector3 } from 'three';
import { DEFAULT_STRAP_VARIANT, parseStrapVariant, STRAP_VARIANTS } from '../../src/components/badge/strapVariant.js';
import { createStrapPath, STRAP_WIDTH, updateStrapPath } from '../../src/components/badge/strapPath.js';
import { createRibbonGeometry, updateRibbonGeometry } from '../../src/components/badge/ribbonGeometry.js';
import {
  createFabricMap,
  createWeaveNormalMap,
  FABRIC_HEIGHT,
  FABRIC_WIDTH,
  LABEL_MAX_WIDTH,
  weaveHeight,
} from '../../src/components/badge/fabricTexture.js';

const bodies = (cardQuaternion = new Quaternion()) => ({
  cardPosition: new Vector3(0.2, 0.9, 0),
  cardQuaternion,
  j2: new Vector3(0.3, 2.4, 0),
  j1: new Vector3(0.1, 3.3, 0),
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

  it('variantes a y b: la cinta termina detrás de la argolla, siguiendo el giro de la tarjeta', () => {
    const input = bodies(tilted);
    const path = updateStrapPath(createStrapPath(), 'b', input);
    const expected = new Vector3(0, 1.45, -0.13).applyQuaternion(tilted).add(input.cardPosition);
    expect(path.points[0].distanceTo(expected)).toBeLessThan(1e-6);
    expect(path.sides[0].distanceTo(new Vector3(1, 0, 0).applyQuaternion(tilted))).toBeLessThan(1e-6);
  });

  it('variante c: la cinta rodea la barra de la argolla y vuelve por detrás, con una cola más angosta', () => {
    const path = updateStrapPath(createStrapPath(), 'c', bodies());
    const card = bodies().cardPosition;
    const local = path.points.slice(0, 18).map((p) => p.clone().sub(card));
    const zs = local.map((p) => p.z);
    expect(Math.min(...zs)).toBeLessThan(-0.12); // back layer, behind the ring
    expect(Math.max(...zs)).toBeGreaterThan(0.02); // front layer, in front of the ring
    expect(Math.min(...local.map((p) => p.y))).toBeLessThan(1.45); // goes under the bar
    expect(path.widths[0]).toBeLessThan(1);
    expect(path.widths[path.count - 1]).toBe(1);
  });

  it('la sombra de contacto oscurece cerca de la argolla y se aclara a lo largo de la cinta', () => {
    const path = updateStrapPath(createStrapPath(), 'c', bodies());
    expect(Math.min(...path.ao.slice(0, 18))).toBeLessThan(0.7);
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
    for (let yaw = 0; yaw <= Math.PI + 1e-9; yaw += Math.PI / 30) updateStrapPath(path, 'b', bodies(yawQuat(yaw)));
    expect(Math.abs(path.twist)).toBeCloseTo(Math.PI, 1);
    expect(path.sides[0].x).toBeLessThan(-0.99); // card end turned
    expect(path.sides[path.count - 1].x).toBeGreaterThan(0.99); // top stays facing the viewer
  });

  it('la torsión es continua entre cuadros (no salta de +π a -π)', () => {
    const path = createStrapPath();
    let previous = 0;
    for (let yaw = 0; yaw <= 2 * Math.PI; yaw += Math.PI / 40) {
      updateStrapPath(path, 'c', bodies(yawQuat(yaw)));
      expect(Math.abs(path.twist - previous)).toBeLessThan(0.3);
      previous = path.twist;
    }
  });

  it('con la pista del giro de la tarjeta, nunca queda una vuelta entera de más en reposo', () => {
    const path = createStrapPath();
    path.twist = -2 * Math.PI; // as if the card had spun once during the first fall
    updateStrapPath(path, 'b', { ...bodies(yawQuat(0.05)), yawHint: 0.05 });
    expect(path.twist).toBeCloseTo(0.05, 1);
    updateStrapPath(path, 'b', { ...bodies(yawQuat(Math.PI)), yawHint: Math.PI });
    expect(path.twist).toBeCloseTo(Math.PI, 1);
  });

  it('la torsión forma un pliegue: la mitad de la cinta queda más sombreada', () => {
    const straight = updateStrapPath(createStrapPath(), 'b', bodies());
    const mid = Math.floor(straight.count * 0.6);
    const before = straight.ao[mid];
    const path = createStrapPath();
    for (let yaw = 0; yaw <= Math.PI; yaw += Math.PI / 30) updateStrapPath(path, 'b', bodies(yawQuat(yaw)));
    expect(path.ao[mid]).toBeLessThan(before);
  });

  it('variante c: la cola doblada cae en el hueco sin etiqueta de la textura', () => {
    expect(updateStrapPath(createStrapPath(), 'c', bodies()).uvStart).toBe(0.8);
    expect(updateStrapPath(createStrapPath(), 'b', bodies()).uvStart).toBe(0);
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
    const face = new Vector3().subVectors(new Vector3().fromBufferAttribute(pos, b), va).cross(new Vector3().fromBufferAttribute(pos, c).sub(va));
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
    expect(uv[(path.count - 1) * 4]).toBeCloseTo(length, 4);
    expect([uv[1], uv[3]]).toEqual([0, 1]);
    const normal = new Vector3(...geometry.attributes.normal.array.slice(0, 3));
    expect(normal.length()).toBeCloseTo(1, 5);
    expect(Math.abs(normal.dot(path.sides[0]))).toBeLessThan(1e-5);
  });

  it('usa el ancho reducido de la cola (variante c) y el color de la sombra de contacto', () => {
    const path = updateStrapPath(createStrapPath(), 'c', bodies());
    const geometry = createRibbonGeometry(path.points.length);
    updateRibbonGeometry(geometry, path, STRAP_WIDTH, 1);
    const pos = geometry.attributes.position.array;
    const width = Math.hypot(pos[0] - pos[3], pos[1] - pos[4], pos[2] - pos[5]);
    expect(width).toBeCloseTo(STRAP_WIDTH * path.widths[0], 5);
    expect(geometry.attributes.color.array[0]).toBeCloseTo(path.ao[0], 5);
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
      const rgb = color.startsWith('#') ? [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16)) : color.match(/\d+/g).slice(0, 3).map(Number);
      expect(new Set(rgb).size).toBe(1);
    }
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
