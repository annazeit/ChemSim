// Automatic tests for the chemistry in index.html.
// Run with:  node tests.js

const fs = require("fs");
const path = require("path");

// Take Part 1 (the first <script>) out of index.html and run it here.
const html = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const code = html.match(/<script>([\s\S]*?)<\/script>/)[1];
const names = "{ analyse, outerPositions, toSubscripts, lonePairDirections, " +
  "arcPoints, MARKED_BONDS, START_VIEWS, dot, cross, toUnit }";
const {
  analyse, outerPositions, toSubscripts, lonePairDirections,
  arcPoints, MARKED_BONDS, START_VIEWS, dot, cross, toUnit
} = new Function(code + "; return " + names + ";")();

const IONIC = "Ionic - not a molecule";
const GIANT = "Giant structure - not a small molecule";
const NO = "Not supported yet";
const REALLY_COVALENT = "The 1.7 rule predicts ionic, but this is actually covalent.";
const REALLY_IONIC = "The 1.7 rule predicts covalent, but this is actually ionic.";

// ---------- Version 2 tests ----------
// Each test: formula, expected shape or message, expected angle, expected 1.7 note
const tests = [
  ["BeCl2", "linear", 180],
  ["CO2",   "linear", 180],
  ["HCl",   "linear"],
  ["CO",    "linear"],
  ["NO",    "linear"],
  ["HF",    "linear", undefined, REALLY_COVALENT],
  ["BCl3",  "trigonal planar", 120],
  ["SO3",   "trigonal planar", 120],
  ["BF3",   "trigonal planar", 120, REALLY_COVALENT],
  ["CH4",   "tetrahedral", 109.5],
  ["SiF4",  "tetrahedral", 109.5, REALLY_COVALENT],
  ["NH3",   "pyramidal", 107],
  ["H2O",   "v-shape", 104.5],
  ["H2S",   "v-shape", 104.5],
  ["SO2",   "v-shape", 119],
  ["NaCl",  IONIC],
  ["MgO",   IONIC],
  ["MgS",   IONIC, undefined, REALLY_IONIC],
  ["NaH",   IONIC, undefined, REALLY_IONIC],
  ["SiO2",  GIANT],
  ["SiC",   GIANT],
  ["BN",    GIANT],
  ["CH",    NO],
  ["CCl",   NO],
  ["CH2",   NO],
  ["N2O",   NO],
  ["NO2",   NO],
  ["PCl5",  NO],
  ["C2H6",  NO],

  // Extra checks
  ["ClF",   "linear"],                     // halogen with halogen
  ["AlCl3", "trigonal planar", 120],       // Al, difference below 1.7
  ["AlF3",  IONIC],                        // Al, difference above 1.7
  ["GaAs",  GIANT],
  ["GeS2",  GIANT],
  ["NaK",   NO],                           // two metals
  ["ArH2",  NO],                           // no electronegativity value
  ["SeO2",  NO],                           // like SO2, but not in the known list
  ["CKr2",  NO],                           // Kr makes no bonds
  ["O2S",   "v-shape", 119],               // SO2 written backwards
  ["nh3",   NO],                           // case sensitive
  ["HCN",   NO],                           // three elements
  ["",      NO]
];

// Largest and smallest angle between any two bonds, from the 3D positions.
function measureAngles(points) {
  const angles = [];
  for (let i = 0; i < points.length; i++) {
    for (let j = i + 1; j < points.length; j++) {
      const [a, b] = [points[i], points[j]];
      const dot = a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
      const cos = dot / (Math.hypot(...a) * Math.hypot(...b));
      angles.push(Math.acos(cos) * 180 / Math.PI);
    }
  }
  return [Math.min(...angles), Math.max(...angles)];
}

let failures = 0;
let total = tests.length;
console.log("VERSION 2");
for (const [formula, expected, angle, note = ""] of tests) {
  const result = analyse(formula);
  const answer = result.message || result.shape;
  let ok = answer === expected && result.angle === angle && (result.note || "") === note;

  // The subscript version (NH₃) must give exactly the same result.
  if (JSON.stringify(analyse(toSubscripts(formula))) !== JSON.stringify(result)) ok = false;

  // Every angle in the 3D positions must match, to 1 decimal place.
  let measured = "";
  if (angle) {
    const points = outerPositions(result.shape, result.angle);
    const range = measureAngles(points).map(x => Number(x.toFixed(1)));
    if (range[0] !== angle || range[1] !== angle) ok = false;
    if (points.length !== result.bondDirections) ok = false;
    measured = " | 3D angle " + range[0] + "°";
  }

  if (!ok) failures++;
  console.log((ok ? "PASS  " : "FAIL  ") + (formula || "(empty)").padEnd(8) + answer +
    measured + (result.note ? " | " + result.note : ""));
}

// ---------- Version 3 tests ----------
function check(name, ok, details = "") {
  total++;
  if (!ok) failures++;
  console.log((ok ? "PASS  " : "FAIL  ") + name.padEnd(28) + details);
}

const HB = "hydrogen bonding";
const DIPOLE = "permanent dipole-dipole";
const LONDON = "London dispersion only";

// Formula, difference, bonds, molecule, strongest force, lobes, 1.7 note, bond type
const polarityTests = [
  ["H2O", 1.24, "polar",     "polar",          HB,     2],
  ["NH3", 0.84, "polar",     "polar",          HB,     1],
  ["HF",  1.78, "polar",     "polar",          HB,     0, REALLY_COVALENT],
  ["HCl", 0.96, "polar",     "polar",          DIPOLE, 0],
  ["NO",  0.40, "polar",     "polar",          DIPOLE, 0],
  ["H2S", 0.38, "non-polar", "slightly polar", DIPOLE, 2],
  ["SO2", 0.86, "polar",     "polar",          DIPOLE, 1],
  ["CO2", 0.89, "polar",     "non-polar",      LONDON, 0],
  ["BF3", 1.94, "polar",     "non-polar",      LONDON, 0, REALLY_COVALENT],
  ["CH4", 0.35, "non-polar", "non-polar",      LONDON, 0],
  ["H2",  0,    "non-polar", "non-polar",      LONDON, 0, "", "single"],
  ["N2",  0,    "non-polar", "non-polar",      LONDON, 0, "", "triple"],
  ["O2",  0,    "non-polar", "non-polar",      LONDON, 0, "", "double"],
  ["F2",  0,    "non-polar", "non-polar",      LONDON, 0, "", "single"],
  ["Cl2", 0,    "non-polar", "non-polar",      LONDON, 0, "", "single"],
  ["Br2", 0,    "non-polar", "non-polar",      LONDON, 0, "", "single"]
];

console.log("\nVERSION 3: polarity, forces and number of lobes");
for (const [formula, diff, bonds, molecule, force, lobes, note = "", bond] of polarityTests) {
  const r = analyse(formula);
  const drawn = lonePairDirections(r).length;
  check(formula, r.enDifference === diff && r.polarity.bonds === bonds &&
    r.polarity.molecule === molecule && r.force === force && drawn === lobes &&
    r.note === note && r.bond === bond,
    [r.enDifference.toFixed(2), r.polarity.bonds + " bonds", r.polarity.molecule, r.force,
      drawn + " lobes", r.bond && r.bond + " bond", r.note].filter(Boolean).join(" | "));
}

console.log("\nVERSION 3: other results");
const nacl = analyse("NaCl");
check("NaCl", nacl.message === IONIC && nacl.enDifference === 2.23 && !nacl.force, nacl.working);
check("SiO2 has no forces", analyse("SiO2").message === GIANT && !analyse("SiO2").force);
for (const formula of ["O3", "P4", "H", "Na2"]) {
  check(formula, analyse(formula).message === NO, analyse(formula).message);
}
check("H2O working", analyse("H2O").working === "H = 2.20, O = 3.44, difference = 1.24",
  analyse("H2O").working);

console.log("\nVERSION 3: bond angle arcs");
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
