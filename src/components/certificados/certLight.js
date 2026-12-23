import {
  Color,
  DirectionalLight,
  DoubleSide,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  ShaderChunk,
} from 'three';

/** Strips of light around the sheets: [azimuth, elevation, width, strength]. The first two cross the sheet at rest. */
const STRIPS = [
  [0.27, 0.1, 1, 6.5],
  [0.42, 0.1, 0.22, 5],
  [-0.62, 0, 1.8, 7],
  [1.05, 0, 1.6, 7],
  [-1.5, 0, 3, 6],
  [2.3, 0, 2, 6],
  [-2.5, 0, 2, 6],
];

/** Same idea as the badge: strips of light that only exist to be reflected. */
export function createReflections(renderer) {
  const room = new Scene();
  room.background = new Color('#050505');
  for (const [azimuth, elevation, width, strength] of STRIPS) {
    const material = new MeshBasicMaterial({ color: new Color().setScalar(strength), side: DoubleSide });
    const strip = new Mesh(new PlaneGeometry(width, 60), material);
    strip.position.setFromSphericalCoords(10, Math.PI / 2 - elevation, azimuth);
    strip.lookAt(0, 0, 0);
    strip.rotateZ(-Math.PI / 5);
    room.add(strip);
  }
  const generator = new PMREMGenerator(renderer);
  const { texture } = generator.fromScene(room, 0, 0.1, 100);
  generator.dispose();
  room.children.forEach((strip) => {
    strip.geometry.dispose();
    strip.material.dispose();
  });
  return texture;
}

/** The strips shine on the glossy coat but add no flat light: otherwise white paper burns out and the text is lost. */
export function removeFlatReflection(shader) {
  const chunk = ShaderChunk.lights_fragment_maps.replace(/iblIrradiance \+=[^;]*;/g, '');
  shader.fragmentShader = shader.fragmentShader.replace('#include <lights_fragment_maps>', chunk);
}

export function sheetMaterial(side, reflections) {
  const material = new MeshPhysicalMaterial({
    side,
    color: '#555555',
    envMap: reflections,
    roughness: 0.75,
    specularIntensity: 0,
    clearcoat: 1,
    clearcoatRoughness: 0.15,
    transparent: true,
    alphaTest: 0.5,
  });
  material.onBeforeCompile = removeFlatReflection;
  return material;
}

export function createLights() {
  const key = new DirectionalLight('#ffffff', 1.35);
  key.position.set(-3, 5, 7);
  const edge = new DirectionalLight('#ffffff', 0.5);
  edge.position.set(5, -1, 4);
  return [new HemisphereLight('#ffffff', '#555555', 2), key, edge];
}
