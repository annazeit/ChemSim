// Automatic tests for the chemistry: shapes, messages, polarity and forces.
// Run with:  npm test

import { toSubscripts, countAtoms } from "../js/chemistry/formula.js";
import { analyse } from "../js/chemistry/analyse.js";
import { outerPositions, lonePairDirections } from "../js/model/geometry.js";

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
    // One position for each outer atom, counted straight from the formula.
    const outerAtoms = Math.max(...Object.values(countAtoms(formula)));
    if (points.length !== outerAtoms) ok = false;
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
  ["H2O", 1.24, "polar",     "polar",          HB,     2, "", "single"],
  ["NH3", 0.84, "polar",     "polar",          HB,     1, "", "single"],
  ["HF",  1.78, "polar",     "polar",          HB,     0, REALLY_COVALENT, "single"],
  ["HCl", 0.96, "polar",     "polar",          DIPOLE, 0, "", "single"],
  ["NO",  0.40, "polar",     "polar",          DIPOLE, 0, "", "double"],
  ["H2S", 0.38, "non-polar", "slightly polar", DIPOLE, 2, "", "single"],
  ["SO2", 0.86, "polar",     "polar",          DIPOLE, 1, "", "double"],
  ["CO2", 0.89, "polar",     "non-polar",      LONDON, 0, "", "double"],
  ["BF3", 1.94, "polar",     "non-polar",      LONDON, 0, REALLY_COVALENT, "single"],
  ["CH4", 0.35, "non-polar", "non-polar",      LONDON, 0, "", "single"],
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

console.log("\nBOND PAIRS");
// Formula, bond pairs, how many of the bonds are double
const bondPairTests = [
  ["BeCl2", 2, 0], ["H2O", 2, 0], ["H2S", 2, 0], ["BF3", 3, 0], ["NH3", 3, 0],
  ["CH4", 4, 0], ["CO2", 4, 2], ["SO2", 4, 2], ["SO3", 6, 3]
];
for (const [formula, pairs, doubles] of bondPairTests) {
  const r = analyse(formula);
  check(formula, r.bondPairs === pairs && r.doubleBonds === doubles,
    r.bondPairs + " bond pairs, " + r.doubleBonds + " double bonds");
}

console.log("\nBLOCKED FORMULAS");
for (const formula of ["KrO2", "KrO3", "KrO4", "KrF2", "OS3", "OSe3", "SSe3", "SeS3"]) {
  check(formula, analyse(formula).message === NO, analyse(formula).message);
}

// These must still work.
for (const [formula, shape] of [["SO3", "trigonal planar"], ["SeO3", "trigonal planar"], ["OF2", "v-shape"], ["H2O", "v-shape"]]) {
  check(formula + " still works", analyse(formula).shape === shape, analyse(formula).shape);
}

console.log("\nBOND TYPES");
const bondTypeTests = [
  ["H2", "single"], ["HCl", "single"], ["HF", "single"], ["O2", "double"], ["NO", "double"],
  ["N2", "triple"], ["CO", "triple"], ["CO2", "double"], ["SO2", "double"], ["SO3", "double"],
  ["H2O", "single"], ["NH3", "single"], ["CH4", "single"]
];
for (const [formula, bond] of bondTypeTests) {
  check(formula, analyse(formula).bond === bond, analyse(formula).bond);
}

console.log("\n" + (total - failures) + " of " + total + " passed");
if (failures > 0) process.exitCode = 1;
