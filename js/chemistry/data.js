// The chemistry facts: elements, shapes, known molecules, lists and messages.

// ---------- Element dictionary ----------
// Elements 1 to 36, leaving out Sc to Zn.
// outer = number of outer electrons
// en    = Pauling electronegativity (null means there is no value)
// metal = true for metals. B, Si, Ge and As are treated as non-metals.
export const ELEMENTS = {
  H:  { name: "Hydrogen",   outer: 1, en: 2.20, metal: false },
  He: { name: "Helium",     outer: 2, en: null, metal: false },
  Li: { name: "Lithium",    outer: 1, en: 0.98, metal: true },
  Be: { name: "Beryllium",  outer: 2, en: 1.57, metal: true },
  B:  { name: "Boron",      outer: 3, en: 2.04, metal: false },
  C:  { name: "Carbon",     outer: 4, en: 2.55, metal: false },
  N:  { name: "Nitrogen",   outer: 5, en: 3.04, metal: false },
  O:  { name: "Oxygen",     outer: 6, en: 3.44, metal: false },
  F:  { name: "Fluorine",   outer: 7, en: 3.98, metal: false },
  Ne: { name: "Neon",       outer: 8, en: null, metal: false },
  Na: { name: "Sodium",     outer: 1, en: 0.93, metal: true },
  Mg: { name: "Magnesium",  outer: 2, en: 1.31, metal: true },
  Al: { name: "Aluminium",  outer: 3, en: 1.61, metal: true },
  Si: { name: "Silicon",    outer: 4, en: 1.90, metal: false },
  P:  { name: "Phosphorus", outer: 5, en: 2.19, metal: false },
  S:  { name: "Sulfur",     outer: 6, en: 2.58, metal: false },
  Cl: { name: "Chlorine",   outer: 7, en: 3.16, metal: false },
  Ar: { name: "Argon",      outer: 8, en: null, metal: false },
  K:  { name: "Potassium",  outer: 1, en: 0.82, metal: true },
  Ca: { name: "Calcium",    outer: 2, en: 1.00, metal: true },
  Ga: { name: "Gallium",    outer: 3, en: 1.81, metal: true },
  Ge: { name: "Germanium",  outer: 4, en: 2.01, metal: false },
  As: { name: "Arsenic",    outer: 5, en: 2.18, metal: false },
  Se: { name: "Selenium",   outer: 6, en: 2.55, metal: false },
  Br: { name: "Bromine",    outer: 7, en: 2.96, metal: false },
  Kr: { name: "Krypton",    outer: 8, en: 3.00, metal: false }
};

// ---------- Table of shapes ----------
export const SHAPES = [
  { outerAtoms: 2, lonePairs: 0, name: "linear",          angle: 180 },
  { outerAtoms: 3, lonePairs: 0, name: "trigonal planar", angle: 120 },
  { outerAtoms: 4, lonePairs: 0, name: "tetrahedral",     angle: 109.5 },
  { outerAtoms: 3, lonePairs: 1, name: "pyramidal",       angle: 107 },
  { outerAtoms: 2, lonePairs: 2, name: "v-shape",         angle: 104.5 }
];

// ---------- Known molecules ----------
// Molecules that don't fit the table above, each with its own angle.
// Written as: central atom, outer atom, number of outer atoms.
export const KNOWN_MOLECULES = {
  SO2: { lonePairs: 1, name: "v-shape", angle: 119, angleText: "about 119°" }
};

// ---------- Single-element molecules ----------
// The only ones supported, with the type of bond in each.
export const SINGLE_ELEMENT_MOLECULES = {
  H2: "single", N2: "triple", O2: "double", F2: "single", Cl2: "single", Br2: "single"
};

// ---------- Lists used by the checks ----------
export const ALWAYS_IONIC_METALS = ["Li", "Na", "K", "Mg", "Ca"];   // with any non-metal
export const GIANT_PAIRS = ["SiC", "BN", "AlN", "AlP", "GaN", "GaP", "GaAs"];
export const H_AND_HALOGENS = ["H", "F", "Cl", "Br"];
export const TWO_ATOM_EXCEPTIONS = { CO: "triple", NO: "double" };   // with their bond types

export const IONIC = "Ionic - not a molecule";
export const GIANT = "Giant structure - not a small molecule";
export const NOT_SUPPORTED = "Not supported yet";
