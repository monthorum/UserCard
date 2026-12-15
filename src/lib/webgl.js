/** Returns true when the browser can create a WebGL context (needed by the 3D card). */
export function hasWebGL(doc = globalThis.document) {
  try {
    const canvas = doc?.createElement('canvas');
    return Boolean(canvas?.getContext('webgl2') || canvas?.getContext('webgl'));
  } catch {
    return false;
  }
}
