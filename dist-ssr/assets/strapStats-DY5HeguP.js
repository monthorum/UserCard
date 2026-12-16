import { Vector3 } from "three";
// src/components/badge/strapVariant.js
/**
* Strap styles that can be compared on the live site with ?cinta=a|b|c:
*  a — flat, unlit ribbon with the woven-fabric texture, looped around the ring's bar and sewn shut
*      with a black box-X stitch (the chosen style, default).
*  b — real 3D ribbon lit by the scene (sheen, weave relief, contact shading), straight end into the ring.
*  c — like a, lit like b.
*/
var STRAP_VARIANTS = [
	"a",
	"b",
	"c"
];
function parseStrapVariant(search = "") {
	const value = new URLSearchParams(search).get("cinta")?.trim().toLowerCase();
	return STRAP_VARIANTS.includes(value) ? value : "a";
}
// src/components/badge/strapStats.js
var a = new Vector3();
var b = new Vector3();
var t = new Vector3();
var l0 = new Vector3();
var l1 = new Vector3();
var r0 = new Vector3();
var r1 = new Vector3();
function edges(path, width, i) {
	const { points, sides, widths } = path;
	const h0 = width * widths[i] / 2;
	const h1 = width * widths[i + 1] / 2;
	l0.copy(points[i]).addScaledVector(sides[i], h0);
	r0.copy(points[i]).addScaledVector(sides[i], -h0);
	l1.copy(points[i + 1]).addScaledVector(sides[i + 1], h1);
	r1.copy(points[i + 1]).addScaledVector(sides[i + 1], -h1);
}
/** True when segments p1-p2 and q1-q2 (2D, [x, y]) cross each other. */
function segmentsCross(p1, p2, q1, q2) {
	const cross = (o, u, v) => (u[0] - o[0]) * (v[1] - o[1]) - (u[1] - o[1]) * (v[0] - o[0]);
	const d1 = cross(q1, q2, p1);
	const d2 = cross(q1, q2, p2);
	const d3 = cross(p1, p2, q1);
	const d4 = cross(p1, p2, q2);
	return d1 * d2 < 0 && d3 * d4 < 0;
}
/**
* Measures the strap's mesh for the defects that look like loose triangles ("polygons"):
* - twisted: a quad whose two sides point opposite ways (a bow tie: two triangles meeting at a point);
* - reversed: an edge of the strip that runs backwards (the fabric folding over itself sideways,
*   which a real strap can't do: it twists instead);
* - maxSideJump: the largest turn of the width between two neighbouring cross-sections, in degrees;
* - screenTwisted (with project): quads whose edges cross on screen, in pixels.
*/
function strapStats(path, width, project) {
	const stats = {
		quads: Math.max(0, path.count - 1),
		twisted: 0,
		reversed: 0,
		maxSideJump: 0,
		jumpAt: -1,
		reversedAt: -1,
		screenTwisted: 0
	};
	for (let i = 0; i < path.count - 1; i += 1) {
		const { points, sides } = path;
		const dot = Math.max(-1, Math.min(1, sides[i].dot(sides[i + 1])));
		const jump = Math.acos(dot) * 180 / Math.PI;
		if (jump > stats.maxSideJump) {
			stats.maxSideJump = jump;
			stats.jumpAt = i;
		}
		if (dot < 0) stats.twisted += 1;
		edges(path, width, i);
		t.subVectors(points[i + 1], points[i]).normalize();
		if (a.subVectors(l1, l0).dot(t) < 0 || b.subVectors(r1, r0).dot(t) < 0) {
			stats.reversed += 1;
			if (stats.reversedAt < 0) stats.reversedAt = i;
		}
		if (project && segmentsCross(project(l0), project(l1), project(r0), project(r1))) stats.screenTwisted += 1;
	}
	stats.maxSideJump = Math.round(stats.maxSideJump * 10) / 10;
	return stats;
}
/**
* Adds one frame's measurements to a running summary (worst values seen). With ?debug=cinta the
* page keeps it in window.__strapStats, so the end-to-end tests can stress the strap and check it.
*/
function recordStrapStats(summary, path, width) {
	const stats = strapStats(path, width);
	summary.frames = (summary.frames ?? 0) + 1;
	summary.maxTwisted = Math.max(summary.maxTwisted ?? 0, stats.twisted);
	summary.maxReversed = Math.max(summary.maxReversed ?? 0, stats.reversed);
	summary.maxSideJump = Math.max(summary.maxSideJump ?? 0, stats.maxSideJump);
	return summary;
}
/** With ?debug=cinta: a new summary, published as target.__strapStats. Otherwise null (no cost). */
function createStrapStatsSummary(search = "", target = globalThis) {
	if (new URLSearchParams(search).get("debug") !== "cinta") return null;
	target.__strapStats = {};
	return target.__strapStats;
}
export { recordStrapStats as n, parseStrapVariant as r, createStrapStatsSummary as t };
