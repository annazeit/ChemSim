// Automatic tests for the 3D geometry: arcs, starting views and lone pairs.
// Run with:  npm test

import { analyse } from "../js/chemistry/analyse.js";
import {
  outerPositions, lonePairDirections, arcPoints, MARKED_BONDS, START_VIEWS, dot, cross, toUnit
} from "../js/model/geometry.js";

let failures = 0;
let total = 0;

function check(name, ok, details = "") {
  total++;
  if (!ok) failures++;
  console.log((ok ? "PASS  " : "FAIL  ") + name.padEnd(28) + details);
}

console.log("VERSION 3: bond angle arcs");
const degrees = (a, b) => Math.acos(Math.max(-1, Math.min(1, dot(a, b)))) * 180 / Math.PI;
const arcTests = [["CO2", "180°"], ["BF3", "120°"], ["CH4", "109.5°"], ["NH3", "107°"],
  ["H2O", "104.5°"], ["SO2", "about 119°"]];
for (const [formula, label] of arcTests) {
  const r = analyse(formula);
  const bonds = outerPositions(r.shape, r.angle);
  const [from, to] = MARKED_BONDS[r.shape].map(i => bonds[i]);
  const arc = arcPoints(r);

  // Angle from the two bond directions, and angle turned along the arc itself.
  const bondAngle = degrees(from, to);
  let arcAngle = 0;
  for (let i = 1; i < arc.length; i++) arcAngle += degrees(arc[i - 1], arc[i]);
  const number = Number(label.replace(/[^0-9.]/g, ""));

  // The arc must start on one bond, end on the other, have radius 1 all the
  // way along, and stay in the plane of the bonds.
  const near = (x, y) => Math.abs(x - y) < 1e-6;
  const samePoint = (p, q) => p.every((x, i) => near(x, q[i]));
  const plane = toUnit(cross(arc[0], arc[30]));
  const goodCurve = samePoint(arc[0], from) && samePoint(arc[60], to) &&
    arc.every(p => near(dot(p, p), 1) && near(dot(p, plane), 0));

  check(formula, r.angleText === label && goodCurve &&
    Number(bondAngle.toFixed(1)) === number && Number(arcAngle.toFixed(1)) === number,
    "label " + label + " | bonds " + bondAngle.toFixed(2) + "° | arc " + arcAngle.toFixed(2) + "°");

  // The starting view must look at the marked angle within 40° of straight on.
  const facing = degrees(toUnit(START_VIEWS[r.shape]), plane);
  const tilt = Math.min(facing, 180 - facing);
  check(formula + " starting view", tilt < 40, tilt.toFixed(0) + "° from straight on");
}

console.log("\nVERSION 3: lone pair directions");
for (const formula of ["NH3", "SO2", "H2O", "H2S"]) {
  const r = analyse(formula);
  const bonds = outerPositions(r.shape, r.angle);
  const middle = toUnit(bonds.reduce((sum, b) => sum.map((x, i) => x + b[i])));
  const lobes = lonePairDirections(r);
  const toMiddle = lobes.map(lobe => degrees(lobe, middle));
  const expected = r.lonePairs === 1 ? 180 : 180 - 57.5;
  let ok = toMiddle.every(x => Math.abs(x - expected) < 0.001);
  // Two lobes must be 2 x 57.5 = 115° apart.
  if (lobes.length === 2) ok = ok && Math.abs(degrees(...lobes) - 115) < 0.001;
  check(formula, ok, toMiddle.map(x => x.toFixed(1) + "°").join(" and ") + " from the middle of the bonds");
}

// Every point of the H2O arc is more than 90° from both lobes, so they can't overlap.
const water = analyse("H2O");
const closest = Math.min(...lonePairDirections(water).flatMap(
  lobe => arcPoints(water).map(point => degrees(lobe, point))));
check("H2O arc clear of lobes", closest > 90, "closest " + closest.toFixed(1) + "°");

console.log("\n" + (total - failures) + " of " + total + " passed");
if (failures > 0) process.exitCode = 1;
