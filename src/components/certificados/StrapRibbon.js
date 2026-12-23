import { CubicBezierCurve3, Mesh, PlaneGeometry, Vector3 } from 'three';
import { CRIMP_HEIGHT, JOINT_Y, STRAP_WIDTH } from './certGeometry.js';

/** Where the strap comes from, far above the view, and its length down to the crimp. */
const CEILING_Y = 6.2;
export const STRAP_LENGTH = CEILING_Y - JOINT_Y - CRIMP_HEIGHT;
const SEGMENTS = 64;
/** Length of strap that takes the twist. At rest it sits `REST_CLIMB` above the crimp, out of sight: the strap looks straight. */
const TWIST_LENGTH = 1.7;
export const REST_CLIMB = 1.5;

const smooth = (x) => x * x * (3 - 2 * x);

/** The flexible part of a strap: a ribbon that bends and twists from the ceiling down to the crimp of its ring. */
export class StrapRibbon {
  #curve = new CubicBezierCurve3(new Vector3(), new Vector3(), new Vector3(), new Vector3());
  #point = new Vector3();
  #tangent = new Vector3();
  #side = new Vector3();

  constructor(material) {
    this.mesh = new Mesh(new PlaneGeometry(STRAP_WIDTH, 1, 1, SEGMENTS), material);
    // Its shape changes on every frame: the box three.js would use to skip it is always out of date.
    this.mesh.frustumCulled = false;
  }

  /**
   * `x`, `y`: how far the ring is from its place; `speedX`: how fast it moves sideways; `tilt`: lean of the ring;
   * `twist`: turn of the ring; `climb`: how far above the crimp the twist sits.
   */
  update({ x, y, speedX, tilt, twist, climb }) {
    this.#bend(x, y, speedX, tilt);
    const position = this.mesh.geometry.attributes.position;
    for (let i = 0; i <= SEGMENTS; i++) {
      const t = i / SEGMENTS;
      const fromCrimp = (1 - t) * STRAP_LENGTH;
      const turned = twist * smooth(Math.max(0, Math.min(1, 1 - (fromCrimp - climb) / TWIST_LENGTH)));
      this.#curve.getPoint(t, this.#point);
      this.#aimSide(t, turned);
      position.setXYZ(2 * i, ...this.#point.clone().sub(this.#side));
      position.setXYZ(2 * i + 1, ...this.#point.add(this.#side));
    }
    position.needsUpdate = true;
    this.mesh.geometry.computeVertexNormals();
  }

  dispose() {
    this.mesh.geometry.dispose();
  }

  /** Centre line. A ring that goes up leaves loose strap, which bows forward. */
  #bend(x, y, speedX, tilt) {
    const { v0, v1, v2, v3 } = this.#curve;
    const [sin, cos] = [Math.sin(tilt), Math.cos(tilt)];
    const bow = Math.sqrt(Math.max(0, y)) * 0.75;
    v0.set(0, CEILING_Y, 0);
    v1.set(x * 0.1 - speedX * 0.05, CEILING_Y - STRAP_LENGTH * 0.4, bow);
    v3.set(x - sin * CRIMP_HEIGHT, JOINT_Y + y + cos * CRIMP_HEIGHT, 0);
    v2.set(v3.x - sin * 1.1 - speedX * 0.045, v3.y + cos * 1.1, bow);
  }

  /** Half the width of the strap at `t`, turned around the centre line. */
  #aimSide(t, turned) {
    this.#curve.getTangent(t, this.#tangent);
    this.#side.set(Math.cos(turned), 0, -Math.sin(turned));
    this.#side.addScaledVector(this.#tangent, -this.#side.dot(this.#tangent)).setLength(STRAP_WIDTH / 2);
  }
}
