// Automatic tests for the chemistry in index.html.
// Run with:  node tests.js

const fs = require("fs");
const path = require("path");

// Take Part 1 (the first <script>) out of index.html and run it here.
const html = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const code = html.match(/<script>([\s\S]*?)<\/script>/)[1];
const { analyse, outerPositions, toSubscripts } =
  new Function(code + "; return { analyse, outerPositions, toSubscripts };")();

const IONIC = "Ionic - not a molecule";
const GIANT = "Giant structure - not a small molecule";
const NO = "Not supported yet";
const REALLY_COVALENT = "The 1.7 rule predicts ionic, but this is actually covalent.";
const REALLY_IONIC = "The 1.7 rule predicts covalent, but this is actually ionic.";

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

console.log("\n" + (tests.length - failures) + " of " + tests.length + " passed");
if (failures > 0) process.exitCode = 1;
