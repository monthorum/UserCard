import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, useGLTF } from "@react-three/drei";
import { BallCollider, CuboidCollider, Physics, RigidBody, useRopeJoint, useSphericalJoint } from "@react-three/rapier";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import { BackSide, BufferAttribute, BufferGeometry, CanvasTexture, CatmullRomCurve3, Color, DataTexture, DynamicDrawUsage, FrontSide, LinearFilter, LinearMipmapLinearFilter, Quaternion, RGBAFormat, RepeatWrapping, SRGBColorSpace, Vector3 } from "three";
import { n as recordStrapStats } from "./strapStats-DY5HeguP.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
// src/assets/card.glb?url
var card_default = "/assets/card-BWMmQtrw.glb";
// src/components/badge/fabricTexture.js
var FABRIC_WIDTH = 2048;
var EDGE = 14;
var STITCH_INSET = 28;
var LABEL_MAX_WIDTH = 1500;
/**
* Woven lanyard texture drawn in a canvas: twill weave, darker hemmed edges, stitching and the label.
* mirror draws the label reversed: it is printed on the back of the strap, which is seen from behind,
* so it reads correctly when the strap twists (as when the card is turned to show its QR).
*/
function createFabricMap(label, doc = globalThis.document, { mirror = false } = {}) {
	const canvas = doc.createElement("canvas");
	canvas.width = FABRIC_WIDTH;
	canvas.height = 256;
	const ctx = canvas.getContext("2d");
	ctx.fillStyle = "#dcdcdc";
	ctx.fillRect(0, 0, FABRIC_WIDTH, 256);
	ctx.fillStyle = "rgba(0, 0, 0, 0.05)";
	for (let y = 0; y < 256; y += 4) ctx.fillRect(0, y, FABRIC_WIDTH, 1);
	ctx.strokeStyle = "rgba(255, 255, 255, 0.18)";
	ctx.lineWidth = 2;
	ctx.beginPath();
	for (let x = -256; x < FABRIC_WIDTH; x += 8) {
		ctx.moveTo(x, 0);
		ctx.lineTo(x + 256, 256);
	}
	ctx.stroke();
	ctx.fillStyle = "#c8c8c8";
	ctx.fillRect(0, 0, FABRIC_WIDTH, EDGE);
	ctx.fillRect(0, 242, FABRIC_WIDTH, EDGE);
	ctx.strokeStyle = "#8e8e8e";
	ctx.lineWidth = 3;
	ctx.setLineDash([18, 10]);
	ctx.beginPath();
	ctx.moveTo(0, STITCH_INSET);
	ctx.lineTo(FABRIC_WIDTH, STITCH_INSET);
	ctx.moveTo(0, 228);
	ctx.lineTo(FABRIC_WIDTH, 228);
	ctx.stroke();
	ctx.setLineDash([]);
	ctx.fillStyle = "#0a0a0a";
	ctx.font = "bold 88px system-ui, sans-serif";
	ctx.textBaseline = "middle";
	if (mirror) {
		const width = Math.min(ctx.measureText(label).width || 0, LABEL_MAX_WIDTH);
		ctx.translate(120 + width, 0);
		ctx.scale(-1, 1);
	}
	ctx.fillText(label, 60, 128, LABEL_MAX_WIDTH);
	const texture = new CanvasTexture(canvas);
	texture.wrapS = RepeatWrapping;
	texture.wrapT = RepeatWrapping;
	texture.colorSpace = SRGBColorSpace;
	texture.anisotropy = 16;
	texture.minFilter = LinearMipmapLinearFilter;
	texture.magFilter = LinearFilter;
	return texture;
}
var STITCH_MARGIN = 22;
var STITCH_LENGTH = 15;
/**
* Black box-X stitch (the sewn patch that holds a lanyard's loop closed) on a transparent canvas.
* Every stitch is a short twisted thread: a dark core with a lighter strand along it, so it reads as
* woven thread instead of a printed line.
*/
function createStitchMap(doc = globalThis.document) {
	const canvas = doc.createElement("canvas");
	canvas.width = 256;
	canvas.height = 256;
	const ctx = canvas.getContext("2d");
	const a = STITCH_MARGIN;
	const b = 234;
	const runs = [
		[
			a,
			a,
			b,
			a
		],
		[
			b,
			a,
			b,
			b
		],
		[
			b,
			b,
			a,
			b
		],
		[
			a,
			b,
			a,
			a
		],
		[
			a,
			a,
			b,
			b
		],
		[
			b,
			a,
			a,
			b
		]
	];
	ctx.lineCap = "round";
	for (const [x0, y0, x1, y1] of runs) {
		const length = Math.hypot(x1 - x0, y1 - y0);
		const ux = (x1 - x0) / length;
		const uy = (y1 - y0) / length;
		for (let d = 0; d + STITCH_LENGTH <= length; d += 20) {
			const sx = x0 + ux * d;
			const sy = y0 + uy * d;
			const ex = sx + ux * STITCH_LENGTH;
			const ey = sy + uy * STITCH_LENGTH;
			ctx.strokeStyle = "#0b0b0b";
			ctx.lineWidth = 7;
			ctx.beginPath();
			ctx.moveTo(sx, sy);
			ctx.lineTo(ex, ey);
			ctx.stroke();
			ctx.strokeStyle = "#4a4a4a";
			ctx.lineWidth = 1.5;
			ctx.beginPath();
			ctx.moveTo(sx + ux * 3 - uy * 1.5, sy + uy * 3 + ux * 1.5);
			ctx.lineTo(ex - ux * 3 + uy * 1.5, ey - uy * 3 - ux * 1.5);
			ctx.stroke();
		}
	}
	const texture = new CanvasTexture(canvas);
	texture.colorSpace = SRGBColorSpace;
	texture.anisotropy = 16;
	return texture;
}
/** Height of the woven surface at (x, y): twill ridges plus weft threads, values 0..1. */
function weaveHeight(x, y, size) {
	const twill = Math.sin((x + y) * 2 * Math.PI * 16 / size);
	const weft = Math.sin(y * 2 * Math.PI * 32 / size);
	return .5 + .3 * twill + .2 * weft;
}
/** Tileable normal map for the weave relief, computed in JS (no canvas readback needed). */
function createWeaveNormalMap(size = 128, strength = 2.5) {
	const data = new Uint8Array(size * size * 4);
	for (let y = 0; y < size; y += 1) for (let x = 0; x < size; x += 1) {
		const dx = (weaveHeight(x + 1, y, size) - weaveHeight(x - 1, y, size)) * strength;
		const dy = (weaveHeight(x, y + 1, size) - weaveHeight(x, y - 1, size)) * strength;
		const len = Math.hypot(dx, dy, 1);
		const i = (y * size + x) * 4;
		data[i] = Math.round((-dx / len * .5 + .5) * 255);
		data[i + 1] = Math.round((-dy / len * .5 + .5) * 255);
		data[i + 2] = Math.round((1 / len * .5 + .5) * 255);
		data[i + 3] = 255;
	}
	const texture = new DataTexture(data, size, size, RGBAFormat);
	texture.wrapS = RepeatWrapping;
	texture.wrapT = RepeatWrapping;
	texture.generateMipmaps = true;
	texture.minFilter = LinearMipmapLinearFilter;
	texture.magFilter = LinearFilter;
	texture.needsUpdate = true;
	return texture;
}
// src/components/badge/lerpFactor.js
/**
* How far (0..1) the strap joints move toward the physics bodies in one frame.
* Faster when the joint is far behind, slower when it is close.
*
* Capped at 1: with a slow frame (a phone dropping frames, a tab coming back from the
* background) delta * speed went above 2, each lerp overshot more than the last and the
* points flew off to ~1e25, so the strap vanished from the screen.
*/
function lerpFactor(delta, distance, minSpeed, maxSpeed) {
	return Math.min(1, delta * (minSpeed + Math.max(.1, Math.min(1, distance)) * (maxSpeed - minSpeed)));
}
// src/components/badge/strapPath.js
/** Strap width in world units: fits the ring's opening (the ring is ~0.31 wide). */
var STRAP_WIDTH = .22;
/** One texture tile covers this much strap, so the fabric keeps its real proportions. */
var TILE_LENGTH = STRAP_WIDTH * (FABRIC_WIDTH / 256);
var UPPER_SAMPLES = 48;
var TWO_PI = Math.PI * 2;
var CARD_SIDE = new Vector3(1, 0, 0);
var CARD_UP = new Vector3(0, 1, 0);
var CARD_FRONT = new Vector3(0, 0, 1);
var MAX_IN_PLANE_BEND = .35;
var SMOOTH_PASSES = 6;
var BAR_CENTER = new Vector3(0, 1.553, -.049);
var BAR_YAW = Math.atan2(.073 - .025, .125);
var MAX_PITCH = 100 * Math.PI / 180;
var MAX_LEAN = 70 * Math.PI / 180;
var HINGE_NEAR = .1;
/**
* The sewn loop (variants a and c), in the loop's own frame: origin at the bar, x along the bar,
* y along the strap, z toward the card's front. The strap goes under the bar, both layers come
* together above it and a box-X stitch sews them flat, so the tail never stands apart.
*/
var LOOP = {
	radius: .019,
	meet: .06,
	gap: .006,
	seamBottom: .07,
	seamTop: .27,
	tailEnd: .26,
	top: .32,
	gathered: .72
};
var MEET_STEPS = 6;
var ARC_STEPS = 10;
var STRAIGHT_END = new Vector3(0, -.08, -.08);
var STRAIGHT_EXIT = new Vector3(0, .22, -.08);
var STRAIGHT_STEPS = 4;
var LEAD_OUT = .3;
var MIN_LEAD_OUT = .15;
var MIN_LEAD = .02;
var BLANK_START = (60 + LABEL_MAX_WIDTH) / FABRIC_WIDTH + .01;
var LABEL_START = 1 + 60 / FABRIC_WIDTH - .01;
function sewnLoop() {
	const { radius, meet, gap, tailEnd, top } = LOOP;
	const points = [];
	const ease = (t) => (1 - Math.cos(Math.PI * t)) / 2;
	const { gathered, seamBottom } = LOOP;
	points.push({
		p: new Vector3(0, tailEnd, -gap),
		ao: .8,
		w: 1
	});
	points.push({
		p: new Vector3(0, seamBottom, -gap),
		ao: .78,
		w: 1
	});
	for (let i = 0; i < MEET_STEPS; i += 1) {
		const t = i / MEET_STEPS;
		points.push({
			p: new Vector3(0, meet * (1 - t), -(gap + (radius - gap) * ease(t))),
			ao: .74,
			w: 1 + (gathered - 1) * ease(t)
		});
	}
	for (let i = 0; i <= ARC_STEPS; i += 1) {
		const angle = Math.PI * i / ARC_STEPS;
		points.push({
			p: new Vector3(0, -radius * Math.sin(angle), -radius * Math.cos(angle)),
			ao: .6 + .12 * Math.abs(Math.cos(angle)),
			w: gathered
		});
	}
	for (let i = 1; i <= MEET_STEPS; i += 1) {
		const t = i / MEET_STEPS;
		points.push({
			p: new Vector3(0, meet * t, gap + (radius - gap) * (1 - ease(t))),
			ao: .78,
			w: gathered + (1 - gathered) * ease(t)
		});
	}
	points.push({
		p: new Vector3(0, seamBottom, gap),
		ao: .84,
		w: 1
	});
	points.push({
		p: new Vector3(0, (seamBottom + top) / 2, gap),
		ao: .86,
		w: 1
	});
	points.push({
		p: new Vector3(0, top, gap),
		ao: .9,
		w: 1
	});
	return points;
}
function straightEnd() {
	const points = [];
	for (let i = 0; i < STRAIGHT_STEPS; i += 1) {
		const t = i / 3;
		points.push({
			p: new Vector3().lerpVectors(STRAIGHT_END, STRAIGHT_EXIT, t),
			ao: .8 + .12 * t
		});
	}
	return points;
}
/** Points of the strap that are fixed to the loop, in the loop's frame, ordered from the strap's end. */
function localPoints(variant) {
	const points = variant === "b" ? straightEnd() : sewnLoop();
	let length = 0;
	const lengths = points.map((item, i) => length += i ? item.p.distanceTo(points[i - 1].p) : 0);
	const sewn = variant !== "b";
	for (let i = 0; i < points.length; i += 1) points[i].u = sewn ? BLANK_START + (LABEL_START - BLANK_START) * lengths[i] / length : lengths[i] / TILE_LENGTH;
	return points;
}
/** Preallocated buffers reused every frame (no garbage at 60 fps). */
function createStrapPath() {
	const local = {
		a: localPoints("a"),
		b: localPoints("b"),
		c: localPoints("c")
	};
	const max = Math.max(...Object.values(local).map((points) => points.length)) + UPPER_SAMPLES;
	return {
		count: 0,
		points: Array.from({ length: max }, () => new Vector3()),
		sides: Array.from({ length: max }, () => new Vector3()),
		tangents: Array.from({ length: max }, () => new Vector3()),
		twist: 0,
		ao: new Float32Array(max),
		widths: new Float32Array(max).fill(1),
		us: new Float32Array(max),
		flat: new Float32Array(max * 3),
		curve: new CatmullRomCurve3([
			new Vector3(),
			new Vector3(),
			new Vector3(),
			new Vector3(),
			new Vector3()
		], false, "chordal"),
		local,
		loop: {
			side: new Vector3(),
			up: new Vector3(),
			front: new Vector3(),
			quaternion: new Quaternion(),
			world: new Quaternion(),
			position: new Vector3()
		},
		tmp: {
			side: new Vector3(),
			cardSide: new Vector3(),
			cardUp: new Vector3(),
			cardProjected: new Vector3(),
			cross: new Vector3(),
			bend: new Vector3(),
			binormal: new Vector3(),
			local: new Vector3(),
			inverse: new Quaternion(),
			turn: new Quaternion()
		}
	};
}
/**
* The sewn loop hinges around the ring's bar toward the strap (up to MAX_PITCH) and leans a little
* sideways in the ring (up to MAX_LEAN): when the card is pushed up past the strap, the strap leaves the
* ring downwards instead of going up and coming back on itself (that cusp drew a triangle).
* Sets path.loop (card coordinates) from the direction of the next joint.
*/
function hingeLoop(path, cardPosition, cardQuaternion, next) {
	const { loop, tmp } = path;
	tmp.inverse.copy(cardQuaternion).invert();
	tmp.local.copy(next).sub(cardPosition).applyQuaternion(tmp.inverse).sub(BAR_CENTER);
	const clamp = (value, max) => Math.max(-max, Math.min(max, value));
	const weight = Math.max(0, Math.min(1, (tmp.local.length() - HINGE_NEAR) / .35));
	tmp.turn.setFromAxisAngle(CARD_UP, -BAR_YAW);
	tmp.local.applyQuaternion(tmp.turn);
	const lean = weight * clamp(Math.atan2(-tmp.local.x, Math.hypot(tmp.local.y, tmp.local.z)), MAX_LEAN);
	const pitch = weight * clamp(Math.atan2(tmp.local.z, tmp.local.y), MAX_PITCH);
	loop.quaternion.setFromAxisAngle(CARD_SIDE, pitch);
	tmp.turn.setFromAxisAngle(CARD_FRONT, lean);
	loop.quaternion.premultiply(tmp.turn);
	tmp.turn.setFromAxisAngle(CARD_UP, BAR_YAW);
	loop.quaternion.premultiply(tmp.turn);
	loop.side.copy(CARD_SIDE).applyQuaternion(loop.quaternion);
	loop.up.copy(CARD_UP).applyQuaternion(loop.quaternion);
	loop.front.copy(CARD_FRONT).applyQuaternion(loop.quaternion);
	return loop;
}
/**
* Builds the strap from its end on the card up to the fixed point: loop points first (rotated and
* moved with the card, so they never lag behind it), then the physics curve.
* Every point gets a side vector; the strap's width is laid along it, so the ends are cut square.
*/
function updateStrapPath(path, variant, { cardPosition, cardQuaternion, j2, j1, fixed, yawHint }) {
	const { points, sides, tangents, ao, curve, tmp, us } = path;
	const local = path.local[variant];
	const loop = hingeLoop(path, cardPosition, cardQuaternion, j2);
	loop.world.copy(cardQuaternion).multiply(loop.quaternion);
	loop.position.copy(BAR_CENTER).applyQuaternion(cardQuaternion).add(cardPosition);
	tmp.cardSide.copy(loop.side).applyQuaternion(cardQuaternion);
	tmp.cardUp.copy(loop.up).applyQuaternion(cardQuaternion);
	let n = 0;
	for (const item of local) {
		points[n].copy(item.p).applyQuaternion(loop.quaternion).add(BAR_CENTER).applyQuaternion(cardQuaternion).add(cardPosition);
		sides[n].copy(tmp.cardSide);
		ao[n] = item.ao;
		path.widths[n] = item.w ?? 1;
		us[n] = item.u;
		n += 1;
	}
	curve.points[0].copy(points[n - 1]);
	curve.points[1].copy(tmp.cardUp).multiplyScalar(leadOut(points[n - 1], tmp.cardUp, j2, tmp.side)).add(points[n - 1]);
	curve.points[2].copy(j2);
	curve.points[3].copy(j1);
	curve.points[4].copy(fixed);
	curve.updateArcLengths();
	const upper = curve.getSpacedPoints(UPPER_SAMPLES);
	const first = n;
	tangents[first - 1].copy(tmp.cardUp);
	const last = first + upper.length - 2;
	for (let i = 1; i < upper.length; i += 1) {
		points[first + i - 1].copy(upper[i]);
		tangents[first + i - 1].subVectors(upper[Math.min(i + 1, upper.length - 1)], upper[i - 1]).normalize();
	}
	tmp.side.copy(CARD_SIDE).addScaledVector(tangents[last], -CARD_SIDE.dot(tangents[last]));
	if (tmp.side.lengthSq() < 1e-8) tmp.side.copy(CARD_FRONT).cross(tangents[last]);
	sides[last].copy(tmp.side.normalize());
	for (let k = last - 1; k >= first; k -= 1) {
		tmp.turn.setFromUnitVectors(tangents[k + 1], tangents[k]);
		sides[k].copy(sides[k + 1]).applyQuaternion(tmp.turn);
		orthonormalize(sides[k], tangents[k]);
	}
	const tangent0 = tangents[first];
	tmp.cardProjected.copy(tmp.cardSide).addScaledVector(tangent0, -tmp.cardSide.dot(tangent0)).normalize();
	tmp.cross.crossVectors(sides[first], tmp.cardProjected);
	const rawTwist = Math.atan2(tmp.cross.dot(tangent0), sides[first].dot(tmp.cardProjected));
	const reference = yawHint ?? path.twist;
	path.twist = rawTwist + TWO_PI * Math.round((reference - rawTwist) / TWO_PI);
	const twistAmount = Math.min(1, Math.abs(path.twist) / Math.PI);
	let total = 0;
	for (let k = first + 1; k <= last; k += 1) total += points[k].distanceTo(points[k - 1]);
	let along = 0;
	for (let k = first; k <= last; k += 1) {
		if (k > first) along += points[k].distanceTo(points[k - 1]);
		us[k] = us[first - 1] + (points[first].distanceTo(points[first - 1]) + along) / TILE_LENGTH;
		const u = along / total;
		sides[k].applyAxisAngle(tangents[k], path.twist * (1 - u));
		const crease = 1 - .22 * twistAmount * 4 * u * (1 - u);
		ao[k] = Math.min(1, ao[k - 1] + .03) * crease;
		path.widths[k] = 1;
	}
	for (let k = first; k < last; k += 1) limitInPlaneBend(path, k, STRAP_WIDTH / 2);
	for (let pass = 0; pass < SMOOTH_PASSES; pass += 1) for (let k = first; k < last; k += 1) {
		sides[k].multiplyScalar(2).add(sides[k - 1]).add(sides[k + 1]);
		orthonormalize(sides[k], tangents[k]);
	}
	for (let k = first; k < last; k += 1) limitInPlaneBend(path, k, STRAP_WIDTH / 2);
	n = last + 1;
	path.count = n;
	for (let i = 0; i < n; i += 1) points[i].toArray(path.flat, i * 3);
	return path;
}
/**
* How far the strap leaves the loop straight along the loop's axis. Full length when the strap goes
* on in that direction; short when the next joint is behind it, so the curve turns around instead of
* overshooting and coming back on itself (a cusp: the strap folded into a triangle).
*/
function leadOut(end, up, next, scratch) {
	scratch.subVectors(next, end);
	const distance = scratch.length();
	const toward = distance > 1e-6 ? up.dot(scratch) / distance : 0;
	return Math.min(LEAD_OUT * Math.max(MIN_LEAD_OUT, toward), distance * .4 + MIN_LEAD);
}
/** Makes side perpendicular to the tangent and of unit length. */
function orthonormalize(side, tangent) {
	side.addScaledVector(tangent, -side.dot(tangent)).normalize();
}
/**
* Turns the strap around its centre line at point k just enough that its sideways (in-plane) bend
* stays under MAX_IN_PLANE_BEND: past that the inner edge folds back over itself and draws triangles.
*/
function limitInPlaneBend(path, k, halfWidth) {
	const { points, sides, tangents, tmp } = path;
	const length = points[k + 1].distanceTo(points[k - 1]);
	tmp.bend.subVectors(tangents[k + 1], tangents[k - 1]).divideScalar(length);
	tmp.bend.addScaledVector(tangents[k], -tmp.bend.dot(tangents[k]));
	const curvature = tmp.bend.length();
	if (curvature * halfWidth <= MAX_IN_PLANE_BEND) return;
	tmp.bend.divideScalar(curvature);
	tmp.binormal.crossVectors(tangents[k], tmp.bend);
	if (tmp.binormal.dot(sides[k - 1]) < 0) tmp.binormal.negate();
	const inPlane = sides[k].dot(tmp.bend);
	const limit = MAX_IN_PLANE_BEND / (curvature * halfWidth);
	if (Math.abs(inPlane) <= limit) return;
	const sin = Math.sign(inPlane) * limit;
	sides[k].copy(tmp.binormal).multiplyScalar(Math.sqrt(1 - sin * sin)).addScaledVector(tmp.bend, sin);
}
// src/components/badge/cardFlip.js
/** Wraps an angle to (-π, π]. */
function wrapAngle(angle) {
	return Math.atan2(Math.sin(angle), Math.cos(angle));
}
/** Rotation of the card around the vertical axis, from its quaternion. */
function yawOf(q) {
	return 2 * Math.atan2(q.y, q.w);
}
/**
* Keeps track of the card's turn as one continuous angle (it can go past ±π), so flipping back
* undoes the turn instead of finishing a full spin, which would leave the strap twisted a whole turn.
*/
function createYawTracker() {
	return {
		yaw: 0,
		lastRaw: 0
	};
}
function trackYaw(tracker, q) {
	const raw = yawOf(q);
	tracker.yaw += wrapAngle(raw - tracker.lastRaw);
	tracker.lastRaw = raw;
	return tracker.yaw;
}
/**
* Angular-velocity nudge (rad/s per frame) that turns the card toward its front (0) or its back
* with the QR (π). gain 0.125 matches the original "always face front" damping of the demo.
*/
function yawSpring(tracker, q, flipped, gain = .125) {
	return ((flipped ? Math.PI : 0) - trackYaw(tracker, q)) * gain;
}
// src/components/badge/ribbonGeometry.js
/** A strip of quads (two vertices per strap point), with room for maxPoints points. */
function createRibbonGeometry(maxPoints) {
	const geometry = new BufferGeometry();
	const vertices = maxPoints * 2;
	for (const [name, size] of [
		["position", 3],
		["normal", 3],
		["uv", 2],
		["color", 3]
	]) geometry.setAttribute(name, new BufferAttribute(new Float32Array(vertices * size), size).setUsage(DynamicDrawUsage));
	const index = [];
	for (let i = 0; i < maxPoints - 1; i += 1) {
		const a = i * 2;
		index.push(a, a + 2, a + 1, a + 2, a + 3, a + 1);
	}
	geometry.setIndex(index);
	geometry.setDrawRange(0, 0);
	return geometry;
}
var tangent = new Vector3();
var normal = new Vector3();
var offset = new Vector3();
/**
* Lays the strap's width along each point's side vector, so every cross-section (and both ends) is a
* straight edge: no triangles where the strap meets the ring. u follows the real length (uvLength per
* texture tile), so the weave and the text never stretch when the strap is pulled.
*/
function updateRibbonGeometry(geometry, path, width, uvLength) {
	const { position, normal: normals, uv, color } = geometry.attributes;
	const { points, sides, ao, widths, count } = path;
	let length = 0;
	for (let i = 0; i < count; i += 1) {
		if (i > 0) length += points[i].distanceTo(points[i - 1]);
		tangent.subVectors(points[Math.min(i + 1, count - 1)], points[Math.max(i - 1, 0)]).normalize();
		normal.crossVectors(sides[i], tangent).normalize();
		offset.copy(sides[i]).multiplyScalar(width * widths[i] / 2);
		const u = path.us ? path.us[i] : length / uvLength;
		for (const [k, sign] of [[i * 2, 1], [i * 2 + 1, -1]]) {
			position.setXYZ(k, points[i].x + offset.x * sign, points[i].y + offset.y * sign, points[i].z + offset.z * sign);
			normals.setXYZ(k, normal.x, normal.y, normal.z);
			uv.setXY(k, u, sign > 0 ? 0 : 1);
			color.setXYZ(k, ao[i], ao[i], ao[i]);
		}
	}
	for (const attribute of [
		position,
		normals,
		uv,
		color
	]) attribute.needsUpdate = true;
	geometry.setDrawRange(0, Math.max(0, count - 1) * 6);
	return length;
}
// src/components/badge/Strap.jsx
var SHEEN = new Color("#bdbdbd");
var WEAVE_REPEAT = [48, 6];
var SEAM_SIZE = [STRAP_WIDTH * .86, LOOP.seamTop - LOOP.seamBottom];
var SEAM_Y = (LOOP.seamTop + LOOP.seamBottom) / 2;
var SEAM_Z = LOOP.gap + .0015;
/**
* The strap as a real ribbon mesh: its width is laid along a side vector at every point, so the
* ends and every cross-section are straight edges (the old camera-facing line drew triangles at
* the ring when it bent). lit=false is the flat look (variant a); lit=true adds fabric sheen,
* woven relief and contact shading (variants b and c).
*/
var Strap = forwardRef(function Strap({ map, backMap, normalMap, stitchMap, maxPoints, lit, sewn }, ref) {
	const geometry = useMemo(() => createRibbonGeometry(maxPoints), [maxPoints]);
	const seam = useRef();
	useEffect(() => () => geometry.dispose(), [geometry]);
	useEffect(() => {
		normalMap.repeat.set(...WEAVE_REPEAT);
	}, [normalMap]);
	useImperativeHandle(ref, () => ({ update(path) {
		updateRibbonGeometry(geometry, path, STRAP_WIDTH, TILE_LENGTH);
		if (seam.current) {
			seam.current.position.copy(path.loop.position);
			seam.current.quaternion.copy(path.loop.world);
		}
	} }), [geometry]);
	return /* @__PURE__ */ jsxs(Fragment, { children: [
		/* @__PURE__ */ jsx(StrapFace, {
			geometry,
			map,
			normalMap,
			lit,
			side: FrontSide
		}),
		/* @__PURE__ */ jsx(StrapFace, {
			geometry,
			map: backMap,
			normalMap,
			lit,
			side: BackSide
		}),
		sewn && /* @__PURE__ */ jsx("group", {
			ref: seam,
			children: [SEAM_Z, -SEAM_Z].map((z) => /* @__PURE__ */ jsxs("mesh", {
				position: [
					0,
					SEAM_Y,
					z
				],
				rotation: [
					0,
					z > 0 ? 0 : Math.PI,
					0
				],
				frustumCulled: false,
				children: [/* @__PURE__ */ jsx("planeGeometry", { args: SEAM_SIZE }), /* @__PURE__ */ jsx("meshBasicMaterial", {
					map: stitchMap,
					transparent: true,
					alphaTest: .4,
					depthWrite: false
				})]
			}, z))
		})
	] });
});
function StrapFace({ geometry, map, normalMap, lit, side }) {
	return /* @__PURE__ */ jsx("mesh", {
		geometry,
		frustumCulled: false,
		children: lit ? /* @__PURE__ */ jsx("meshPhysicalMaterial", {
			map,
			normalMap,
			normalScale: [.55, .55],
			roughness: .86,
			metalness: 0,
			sheen: .35,
			sheenRoughness: .6,
			sheenColor: SHEEN,
			envMapIntensity: .75,
			side,
			vertexColors: true
		}) : /* @__PURE__ */ jsx("meshBasicMaterial", {
			map,
			side
		})
	});
}
// src/components/badge/Band.jsx
var SEGMENT_PROPS = {
	type: "dynamic",
	canSleep: true,
	colliders: false,
	angularDamping: 2,
	linearDamping: 2
};
var BAND_LABEL = "MANUEL MENDOZA · QA AUTOMATION · ";
var RING_ANCHOR = [
	0,
	1.45,
	0
];
/** Lanyard + physical card. Based on the open-source React Three Fiber lanyard example. */
function Band({ maxSpeed = 50, minSpeed = 10, variant = "a", flipped = false, strapStats = null }) {
	const strap = useRef();
	const fixed = useRef();
	const j1 = useRef();
	const j2 = useRef();
	const j3 = useRef();
	const card = useRef();
	const vectors = useMemo(() => ({
		vec: new Vector3(),
		ang: new Vector3(),
		dir: new Vector3(),
		quat: new Quaternion()
	}), []);
	const path = useMemo(() => createStrapPath(), []);
	const yaw = useMemo(() => createYawTracker(), []);
	const fabric = useMemo(() => createFabricMap(BAND_LABEL), []);
	const fabricBack = useMemo(() => createFabricMap(BAND_LABEL, void 0, { mirror: true }), []);
	const weave = useMemo(() => createWeaveNormalMap(), []);
	const stitches = useMemo(() => createStitchMap(), []);
	useEffect(() => () => stitches.dispose(), [stitches]);
	useEffect(() => () => fabric.dispose(), [fabric]);
	useEffect(() => () => fabricBack.dispose(), [fabricBack]);
	useEffect(() => () => weave.dispose(), [weave]);
	const { nodes, materials } = useGLTF(card_default);
	const [dragged, setDragged] = useState(false);
	const [hovered, setHovered] = useState(false);
	useRopeJoint(fixed, j1, [
		[
			0,
			0,
			0
		],
		[
			0,
			0,
			0
		],
		1
	]);
	useRopeJoint(j1, j2, [
		[
			0,
			0,
			0
		],
		[
			0,
			0,
			0
		],
		1
	]);
	useRopeJoint(j2, j3, [
		[
			0,
			0,
			0
		],
		[
			0,
			0,
			0
		],
		1
	]);
	useSphericalJoint(j3, card, [[
		0,
		0,
		0
	], RING_ANCHOR]);
	useEffect(() => {
		if (!hovered) return void 0;
		document.body.style.cursor = dragged ? "grabbing" : "grab";
		return () => {
			document.body.style.cursor = "auto";
		};
	}, [hovered, dragged]);
	useFrame((state, delta) => {
		const { vec, ang, dir, quat } = vectors;
		if (dragged) {
			vec.set(state.pointer.x, state.pointer.y, .5).unproject(state.camera);
			dir.copy(vec).sub(state.camera.position).normalize();
			vec.add(dir.multiplyScalar(state.camera.position.length()));
			[
				card,
				j1,
				j2,
				j3,
				fixed
			].forEach((ref) => ref.current?.wakeUp());
			card.current?.setNextKinematicTranslation({
				x: vec.x - dragged.x,
				y: vec.y - dragged.y,
				z: vec.z - dragged.z
			});
		}
		if (!fixed.current || !strap.current) return;
		[j1, j2].forEach((ref) => {
			if (!ref.current.lerped) ref.current.lerped = new Vector3().copy(ref.current.translation());
			const target = ref.current.translation();
			ref.current.lerped.lerp(target, lerpFactor(delta, ref.current.lerped.distanceTo(target), minSpeed, maxSpeed));
		});
		quat.copy(card.current.rotation());
		updateStrapPath(path, variant, {
			cardPosition: card.current.translation(),
			cardQuaternion: quat,
			j2: j2.current.lerped,
			j1: j1.current.lerped,
			fixed: fixed.current.translation(),
			yawHint: yaw.yaw
		});
		strap.current.update(path);
		if (strapStats) recordStrapStats(strapStats, path, STRAP_WIDTH);
		ang.copy(card.current.angvel());
		card.current.setAngvel({
			x: ang.x,
			y: ang.y + yawSpring(yaw, quat, flipped),
			z: ang.z
		}, true);
	});
	const startDrag = (event) => {
		event.target.setPointerCapture(event.pointerId);
		setDragged(new Vector3().copy(event.point).sub(vectors.vec.copy(card.current.translation())));
	};
	const endDrag = (event) => {
		if (event.target.hasPointerCapture?.(event.pointerId)) event.target.releasePointerCapture(event.pointerId);
		setDragged(false);
	};
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsxs("group", {
		position: [
			0,
			4,
			0
		],
		children: [
			/* @__PURE__ */ jsx(RigidBody, {
				ref: fixed,
				...SEGMENT_PROPS,
				type: "fixed"
			}),
			/* @__PURE__ */ jsx(RigidBody, {
				position: [
					.5,
					0,
					0
				],
				ref: j1,
				...SEGMENT_PROPS,
				children: /* @__PURE__ */ jsx(BallCollider, { args: [.1] })
			}),
			/* @__PURE__ */ jsx(RigidBody, {
				position: [
					1,
					0,
					0
				],
				ref: j2,
				...SEGMENT_PROPS,
				children: /* @__PURE__ */ jsx(BallCollider, { args: [.1] })
			}),
			/* @__PURE__ */ jsx(RigidBody, {
				position: [
					1.5,
					0,
					0
				],
				ref: j3,
				...SEGMENT_PROPS,
				children: /* @__PURE__ */ jsx(BallCollider, { args: [.1] })
			}),
			/* @__PURE__ */ jsxs(RigidBody, {
				position: [
					2,
					0,
					0
				],
				ref: card,
				...SEGMENT_PROPS,
				type: dragged ? "kinematicPosition" : "dynamic",
				children: [/* @__PURE__ */ jsx(CuboidCollider, { args: [
					.8,
					1.125,
					.01
				] }), /* @__PURE__ */ jsxs("group", {
					scale: 2.25,
					position: [
						0,
						-1.2,
						-.05
					],
					onPointerOver: () => setHovered(true),
					onPointerOut: () => setHovered(false),
					onPointerUp: endDrag,
					onPointerCancel: endDrag,
					onLostPointerCapture: endDrag,
					onPointerDown: startDrag,
					children: [
						/* @__PURE__ */ jsx("mesh", {
							geometry: nodes.card.geometry,
							children: /* @__PURE__ */ jsx("meshPhysicalMaterial", {
								map: materials["base.001"].map,
								"map-anisotropy": 16,
								clearcoat: 1,
								clearcoatRoughness: .15,
								roughness: .3,
								metalness: .5
							})
						}),
						/* @__PURE__ */ jsx("mesh", {
							geometry: nodes.clip.geometry,
							material: materials.metal,
							"material-roughness": .3
						}),
						/* @__PURE__ */ jsx("mesh", {
							geometry: nodes.clamp.geometry,
							material: materials.metal
						})
					]
				})]
			})
		]
	}), /* @__PURE__ */ jsx(Strap, {
		ref: strap,
		map: fabric,
		backMap: fabricBack,
		normalMap: weave,
		stitchMap: stitches,
		maxPoints: path.points.length,
		lit: variant !== "a",
		sewn: variant !== "b"
	})] });
}
useGLTF.preload(card_default);
// src/components/badge/BadgeScene.jsx
/** 3D scene, loaded lazily so the profile text renders before the heavy 3D bundle. */
function BadgeScene({ strapVariant, flipped = false, strapStats = null }) {
	return /* @__PURE__ */ jsxs(Canvas, {
		camera: {
			position: [
				0,
				0,
				13
			],
			fov: 25
		},
		dpr: [1, 3],
		"aria-label": "Credencial 3D de Manuel Mendoza. Arrástrala para moverla.",
		role: "img",
		"data-testid": "badge-canvas",
		children: [
			/* @__PURE__ */ jsx("ambientLight", { intensity: Math.PI }),
			/* @__PURE__ */ jsx(Physics, {
				interpolate: true,
				gravity: [
					0,
					-40,
					0
				],
				timeStep: 1 / 60,
				children: /* @__PURE__ */ jsx(Band, {
					variant: strapVariant,
					flipped,
					strapStats
				})
			}),
			/* @__PURE__ */ jsxs(Environment, {
				background: true,
				blur: .75,
				children: [
					/* @__PURE__ */ jsx("color", {
						attach: "background",
						args: ["#050505"]
					}),
					/* @__PURE__ */ jsx(Lightformer, {
						intensity: 2,
						color: "white",
						position: [
							0,
							-1,
							5
						],
						rotation: [
							0,
							0,
							Math.PI / 3
						],
						scale: [
							100,
							.1,
							1
						]
					}),
					/* @__PURE__ */ jsx(Lightformer, {
						intensity: 3,
						color: "white",
						position: [
							-1,
							-1,
							1
						],
						rotation: [
							0,
							0,
							Math.PI / 3
						],
						scale: [
							100,
							.1,
							1
						]
					}),
					/* @__PURE__ */ jsx(Lightformer, {
						intensity: 3,
						color: "white",
						position: [
							1,
							1,
							1
						],
						rotation: [
							0,
							0,
							Math.PI / 3
						],
						scale: [
							100,
							.1,
							1
						]
					}),
					/* @__PURE__ */ jsx(Lightformer, {
						intensity: 10,
						color: "white",
						position: [
							-10,
							0,
							14
						],
						rotation: [
							0,
							Math.PI / 2,
							Math.PI / 3
						],
						scale: [
							100,
							10,
							1
						]
					})
				]
			})
		]
	});
}
export { BadgeScene as default };
