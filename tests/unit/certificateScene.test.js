// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ShaderChunk, Texture, Vector3 } from 'three';

const gl = vi.hoisted(() => ({ renderers: [], generators: [] }));

vi.mock('three', async (importOriginal) => {
  const three = await importOriginal();
  // Only what needs a graphics card is replaced: the scene, the camera and the raycaster are the real ones.
  class WebGLRenderer {
    constructor(options) {
      Object.assign(this, { options, capabilities: { getMaxAnisotropy: () => 8 } });
      for (const method of ['setPixelRatio', 'setSize', 'dispose']) this[method] = vi.fn();
      this.render = vi.fn((scene, camera) => {
        scene.updateMatrixWorld();
        camera.updateMatrixWorld();
      });
      gl.renderers.push(this);
    }
  }
  class PMREMGenerator {
    constructor() {
      this.dispose = vi.fn();
      this.fromScene = vi.fn((room) => {
        this.strips = room.children.length;
        return { texture: Object.assign(new three.Texture(), { dispose: vi.fn() }) };
      });
      gl.generators.push(this);
    }
  }
  return { ...three, WebGLRenderer, PMREMGenerator };
});
vi.mock('../../src/components/certificados/certTextures.js', () => {
  const draw = () => ({ width: 1, height: 1 });
  return { drawBack: vi.fn(draw), drawFront: vi.fn(draw), drawStrap: vi.fn(draw), loadImage: vi.fn() };
});

const { CertificateScene } = await import('../../src/components/certificados/CertificateScene.js');
const { CRIMP_HEIGHT } = await import('../../src/components/certificados/certGeometry.js');
const { removeFlatReflection } = await import('../../src/components/certificados/certLight.js');
const textures = await import('../../src/components/certificados/certTextures.js');

const certificates = Array.from({ length: 13 }, (_, i) => ({ image: `${i}.webp`, width: i ? 1100 : 850, height: i ? 850 : 1100 }));
let frames;
let time;
let observers;
let canvas;
let box;

/** Runs the frames that the scene asks for, like a 60 Hz screen, until it stops asking (or `limit`). */
async function play(limit = 2000) {
  let count = 0;
  while (frames.size && count < limit) {
    const [[id, callback]] = frames;
    frames.delete(id);
    time += 1000 / 60;
    callback(time);
    count++;
    if (count % 5 === 0) await Promise.resolve();
  }
  await new Promise((resolve) => setTimeout(resolve));
  return count;
}

function open(options = {}) {
  const callbacks = { onSelect: vi.fn(), onTurn: vi.fn() };
  const scene = new CertificateScene(canvas, { certificates, ...callbacks, ...options });
  return { scene, ...callbacks, renderer: gl.renderers.at(-1) };
}

const at = (x, y) => ({ clientX: box.width * x, clientY: box.height * y });
function pointer(type, position, { id = 1, pointerType = 'touch', stamp } = {}) {
  const event = Object.assign(new Event(type), { pointerId: id, pointerType, ...position });
  if (stamp !== undefined) Object.defineProperty(event, 'timeStamp', { value: stamp });
  canvas.dispatchEvent(event);
}

beforeEach(() => {
  frames = new Map();
  time = 1000;
  observers = {};
  let id = 0;
  vi.stubGlobal('requestAnimationFrame', (callback) => {
    frames.set(++id, callback);
    return id;
  });
  vi.stubGlobal('cancelAnimationFrame', (key) => frames.delete(key));
  for (const name of ['ResizeObserver', 'IntersectionObserver'])
    vi.stubGlobal(
      name,
      class {
        constructor(callback) {
          observers[name] = Object.assign(this, { callback, observe: vi.fn(), disconnect: vi.fn() });
        }
      },
    );
  canvas = document.createElement('canvas');
  canvas.setPointerCapture = vi.fn();
  box = { left: 0, top: 0, width: 600, height: 480 };
  canvas.getBoundingClientRect = () => box;
  Object.defineProperty(canvas, 'clientWidth', { get: () => box.width });
  Object.defineProperty(canvas, 'clientHeight', { get: () => box.height });
  textures.loadImage.mockResolvedValue({});
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe('Escena de los certificados (spec 18)', () => {
  it('dibuja la fila, carga solo el actual y sus vecinos, y deja de dibujar cuando todo está quieto', async () => {
    const { scene, renderer } = open();
    scene.show(0, false);
    expect(await play()).toBeLessThan(400);
    await play();
    expect(frames.size).toBe(0);
    expect(canvas.dataset.moving).toBe('false');
    scene.show(0, true);
    expect(canvas.dataset.moving).toBe('true');
    scene.show(0, false);
    await play();
    expect(renderer.render).toHaveBeenCalled();
    expect(scene.items.map((item) => item.dressed).flatMap((dressed, i) => (dressed ? [i] : []))).toEqual([0, 1, 12]);
    expect(scene.items.filter((item) => item.hanger.visible)).toHaveLength(5);
    expect(scene.items[0].front.material.map).toBeInstanceOf(Texture);
    expect(gl.generators.at(-1).strips).toBeGreaterThan(4);
    expect(gl.generators.at(-1).dispose).toHaveBeenCalled();
  });

  it('issue #111: si se aleja y vuelve mientras su imagen carga, se pinta una sola vez', async () => {
    const arrivals = [];
    textures.loadImage.mockImplementation(() => new Promise((resolve) => arrivals.push(resolve)));
    const { scene } = open();
    const [item] = scene.items;
    item.dress();
    item.undress();
    item.dress();
    for (const arrive of arrivals) arrive({});
    await new Promise((resolve) => setTimeout(resolve));
    expect(arrivals).toHaveLength(2);
    expect(textures.drawFront).toHaveBeenCalledTimes(1);
    expect(item.front.material.map).toBeInstanceOf(Texture);
    scene.dispose();
  });

  it('al avanzar trae el siguiente al centro y libera la memoria de los lejanos', async () => {
    const { scene } = open();
    scene.show(0, false);
    await play();
    const old = scene.items[0].front.material.map;
    const freed = vi.spyOn(old, 'dispose');
    for (let i = 1; i <= 6; i++) {
      scene.show(i, false);
      await play();
    }
    await play();
    expect(scene.items[6].hanger.position.x).toBeCloseTo(0, 2);
    expect(freed).toHaveBeenCalled();
    expect(scene.items[0].dressed).toBe(false);
    expect(scene.items[0].front.material.map).toBeNull();
  });

  it('si una imagen no carga, o llega cuando ya se liberó, no se pinta', async () => {
    textures.loadImage.mockResolvedValue(null);
    const { scene } = open();
    scene.show(0, false);
    await play();
    await play();
    expect(textures.drawFront).not.toHaveBeenCalled();
    expect(scene.items[0].front.material.map).toBeNull();
    scene.dispose();

    let arrive;
    textures.loadImage.mockReturnValue(new Promise((resolve) => (arrive = resolve)));
    const late = open().scene;
    late.show(0, false);
    await play();
    late.dispose();
    arrive({});
    await play();
    expect(textures.drawFront).not.toHaveBeenCalled();
  });

  /** Largest gap, in one certificate, between the pieces that hold each other: ring and sheet, strap and crimp. */
  function gap(item) {
    item.hanger.updateMatrixWorld(true);
    const joint = item.ring.localToWorld(new Vector3()).distanceTo(item.sheet.localToWorld(new Vector3()));
    const strap = item.strap.mesh.geometry.attributes.position;
    const end = [strap.count - 2, strap.count - 1].map((i) => new Vector3().fromBufferAttribute(strap, i));
    const strapEnd = item.strap.mesh.localToWorld(end[0].add(end[1]).multiplyScalar(0.5));
    return Math.max(joint, strapEnd.distanceTo(item.ring.localToWorld(new Vector3(0, CRIMP_HEIGHT, 0))));
  }

  /** Sharpest turn, in radians, between one piece of the strap and the next: a high one would show as a crease. */
  function crease(item) {
    const strap = item.strap.mesh.geometry.attributes.position;
    const sides = Array.from({ length: strap.count / 2 }, (_, i) =>
      new Vector3().fromBufferAttribute(strap, 2 * i + 1).sub(new Vector3().fromBufferAttribute(strap, 2 * i)),
    );
    return Math.max(...sides.slice(1).map((side, i) => side.angleTo(sides[i])));
  }

  it('issue #109: argolla, pinza y cinta siguen unidas en todo el giro, también al arrastrar', async () => {
    const { scene } = open();
    scene.show(1, false);
    await play();
    const item = scene.items[1];
    let widest = 0;
    let sharpest = 0;
    let leaned = 0;
    let twisted = 0;
    const watch = async () => {
      for (let i = 0; frames.size && i < 600; i++) {
        await play(1);
        widest = Math.max(widest, gap(item));
        sharpest = Math.max(sharpest, crease(item));
        leaned = Math.max(leaned, Math.abs(item.swing));
        twisted = Math.max(twisted, Math.abs(item.ringYaw));
      }
    };
    for (const back of [true, false]) {
      scene.show(1, back);
      await watch();
    }
    pointer('pointerdown', at(0.5, 0.6), { stamp: 0 });
    pointer('pointermove', at(0.7, 0.4), { stamp: 100 });
    for (let i = 0; i < 20; i++) await play(1);
    // The sheet follows the hand, like the badge.
    expect(item.x).toBeGreaterThan(0.2);
    expect(item.y).toBeGreaterThan(0.1);
    widest = Math.max(widest, gap(item));
    pointer('pointerup', at(0.7, 0.4), { stamp: 120 });
    await watch();
    expect(leaned, 'la lámina se balancea').toBeGreaterThan(0.05);
    expect(twisted, 'la cinta se tuerce').toBeGreaterThan(3);
    expect(widest).toBeLessThan(1e-6);
    expect(sharpest, 'la cinta no se quiebra').toBeLessThan(0.3);
    expect([item.x, item.y, item.swing, item.still]).toEqual([0, 0, 0, true]);
  });

  it('quieta, la cinta se ve recta en las dos caras: el giro sube por la cinta y no queda a la vista', async () => {
    const { scene } = open();
    scene.show(0, false);
    await play();
    const item = scene.items[0];
    /** Width of the strap, seen from the front, in the part that shows on screen. */
    const widths = () => {
      const strap = item.strap.mesh.geometry.attributes.position;
      return Array.from({ length: strap.count / 2 }, (_, i) => 2 * i)
        .filter((i) => strap.getY(i) < 3.3)
        .map((i) => Math.abs(strap.getX(i + 1) - strap.getX(i)));
    };
    for (const back of [false, true]) {
      scene.show(0, back);
      await play();
      for (const width of widths()) expect(width).toBeCloseTo(0.3, 3);
    }
  });

  it('tras una vuelta completa la argolla se destuerce', async () => {
    const { scene } = open();
    scene.show(0, false);
    await play();
    const item = scene.items[0];
    item.drag(2 * Math.PI, 1000);
    item.release();
    scene.show(0, false);
    await play();
    expect(item.yaw).toBeCloseTo(2 * Math.PI);
    expect(item.ringYaw).toBeCloseTo(0);
  });

  it('con pocos cuadros por segundo la lámina igual termina de girar en menos de 3 segundos', async () => {
    const { scene } = open();
    scene.show(0, true);
    const [[id, first]] = frames;
    frames.delete(id);
    first(time);
    for (let elapsed = 0; frames.size && elapsed < 2700; elapsed += 300) {
      const [[key, callback]] = frames;
      frames.delete(key);
      callback((time += 300));
    }
    expect(Math.abs(scene.items[0].yaw)).toBeCloseTo(Math.PI, 1);
    await play();
  });

  it('da vuelta la lámina pedida y deja las demás de frente', async () => {
    const { scene } = open();
    scene.show(0, true);
    await play();
    await play();
    expect(Math.abs(scene.items[0].yaw)).toBeCloseTo(Math.PI, 1);
    scene.show(1, false);
    await play();
    await play();
    expect(Math.cos(scene.items[0].rest)).toBeCloseTo(1);
  });

  it('con movimiento reducido todo queda en su lugar en el primer cuadro', async () => {
    const { scene } = open({ reducedMotion: true });
    scene.show(3, true);
    await play(1);
    expect(scene.items[3].hanger.position.x).toBe(0);
    expect(Math.abs(scene.items[3].yaw)).toBeCloseTo(Math.PI);
    pointer('pointermove', at(0.9, 0.9), { pointerType: 'mouse' });
    await play();
    expect(scene.items[3].sheet.rotation.x).toBe(0);
    // Dragging still works, without the spin at the end.
    pointer('pointerdown', at(0.5, 0.6), { stamp: 0 });
    pointer('pointermove', at(0.9, 0.6), { stamp: 100 });
    pointer('pointerup', at(0.9, 0.6), { stamp: 110 });
    expect(scene.items[3].yaw).toBe(scene.items[3].rest);
  });

  it('tocar la lámina del centro la da vuelta, y tocar una vecina la elige', async () => {
    const { scene, onTurn, onSelect } = open();
    scene.show(1, false);
    await play();
    await play();
    pointer('pointerdown', at(0.5, 0.6));
    pointer('pointerup', at(0.5, 0.6));
    expect(onTurn).toHaveBeenCalledExactlyOnceWith(true);
    scene.show(1, true);
    await play();
    await play();
    pointer('pointerdown', at(0.5, 0.6));
    pointer('pointerup', at(0.5, 0.6));
    expect(onTurn).toHaveBeenLastCalledWith(false);
    pointer('pointerdown', at(0.99, 0.55));
    pointer('pointermove', at(0.985, 0.55));
    pointer('pointerup', at(0.985, 0.55));
    expect(onSelect).toHaveBeenCalledExactlyOnceWith(2);
  });

  it('arrastrar gira la lámina: con impulso pasa al reverso, y si vuelve a la misma cara no avisa', async () => {
    const { scene, onTurn, onSelect } = open();
    scene.show(1, false);
    await play();
    await play();
    pointer('pointerdown', at(0.5, 0.6), { stamp: 0 });
    pointer('pointermove', at(0.6, 0.6), { stamp: 40 });
    await play(3);
    expect(scene.items[1].yaw).toBeCloseTo(60 * 0.0105);
    pointer('pointermove', at(0.9, 0.6), { stamp: 200 });
    pointer('pointerup', at(0.9, 0.6), { stamp: 210 });
    expect(onTurn).toHaveBeenCalledExactlyOnceWith(true);
    scene.show(1, true);
    await play();
    await play();
    pointer('pointerdown', at(0.5, 0.6), { stamp: 1000 });
    pointer('pointermove', at(0.52, 0.6), { stamp: 1500 });
    pointer('pointercancel', at(0.52, 0.6), { stamp: 1600 });
    expect(onTurn).toHaveBeenCalledTimes(1);
    // A drag that starts on a neighbour changes nothing.
    await play();
    pointer('pointerdown', at(0.99, 0.55));
    pointer('pointermove', at(0.7, 0.55));
    pointer('pointerup', at(0.7, 0.55));
    expect(onSelect).not.toHaveBeenCalled();
    expect(onTurn).toHaveBeenCalledTimes(1);
  });

  it('issue #111: si la mano se detiene antes de soltar, la lámina no conserva el impulso', async () => {
    for (const [pause, turned] of [
      [10, true],
      [1000, false],
    ]) {
      const { scene, onTurn } = open();
      scene.show(1, false);
      await play();
      pointer('pointerdown', at(0.4, 0.6), { stamp: 0 });
      pointer('pointermove', at(0.5, 0.6), { stamp: 20 });
      await play(5);
      pointer('pointerup', at(0.5, 0.6), { stamp: 20 + pause });
      expect(onTurn, `pausa de ${pause} ms`).toHaveBeenCalledTimes(turned ? 1 : 0);
      scene.dispose();
    }
  });

  it('ignora los toques fuera de las láminas y los de otro dedo', async () => {
    const { scene, onTurn, onSelect } = open();
    scene.show(1, false);
    await play();
    await play();
    pointer('pointerdown', at(0.5, 0.995));
    pointer('pointerup', at(0.5, 0.995));
    pointer('pointerdown', at(0.5, 0.6), { id: 1 });
    pointer('pointerup', at(0.5, 0.6), { id: 2 });
    expect(onTurn).not.toHaveBeenCalled();
    expect(onSelect).not.toHaveBeenCalled();
  });

  it('con mouse la lámina se inclina hacia el puntero, y vuelve al salir', async () => {
    const { scene } = open();
    scene.show(1, false);
    await play();
    pointer('pointermove', at(0.9, 0.9), { pointerType: 'mouse' });
    await play();
    expect(scene.items[1].sheet.rotation.x).toBeGreaterThan(0.03);
    pointer('pointerleave', at(1, 1));
    await play();
    expect(scene.items[1].sheet.rotation.x).toBeCloseTo(0, 3);
  });

  it('se ajusta al tamaño, no dibuja fuera de la pantalla y al cerrar libera todo', async () => {
    const { scene, renderer } = open();
    box = { ...box, width: 0, height: 0 };
    observers.ResizeObserver.callback();
    expect(renderer.setSize).toHaveBeenLastCalledWith(1, 1, false);
    box = { ...box, width: 360, height: 480 };
    observers.ResizeObserver.callback();
    expect(renderer.setSize).toHaveBeenLastCalledWith(360, 480, false);
    await play();
    observers.IntersectionObserver.callback([{ isIntersecting: false }]);
    await play();
    scene.show(2, false);
    expect(frames.size).toBe(0);
    observers.IntersectionObserver.callback([{ isIntersecting: true }]);
    expect(frames.size).toBe(1);
    scene.dispose();
    expect(frames.size).toBe(0);
    expect(renderer.dispose).toHaveBeenCalled();
    expect(observers.ResizeObserver.disconnect).toHaveBeenCalled();
    expect(observers.IntersectionObserver.disconnect).toHaveBeenCalled();
    observers.IntersectionObserver.callback([{ isIntersecting: true }]);
    expect(frames.size).toBe(0);
  });

  it('el brillo solo se refleja: el sombreador ya no suma la luz plana que quemaba el papel', () => {
    expect(ShaderChunk.lights_fragment_maps).toMatch(/iblIrradiance \+=/);
    const shader = { fragmentShader: 'antes\n#include <lights_fragment_maps>\ndespués' };
    removeFlatReflection(shader);
    expect(shader.fragmentShader).not.toMatch(/iblIrradiance \+=|#include/);
    expect(shader.fragmentShader).toMatch(/clearcoatRadiance/);
  });
});
