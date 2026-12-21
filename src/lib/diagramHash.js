// Spec 16: the SHA-256 that ties a generated flowchart SVG to the Mermaid block it came from. Kept apart
// (no other imports) so e2e/blog/diagramas.js can use it outside the build.
import { createHash } from 'node:crypto';

/** SHA-256 of a Mermaid block, as written in the first line of its SVG. */
export const sourceHash = (source) => createHash('sha256').update(source.trim()).digest('hex');
