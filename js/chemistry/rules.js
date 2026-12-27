// The chemistry rules: bond type, giant structures, polarity and forces.

import { ELEMENTS, ALWAYS_IONIC_METALS, GIANT_PAIRS } from "./data.js";

// ---------- Check 1: bond type ----------
// Gives "ionic", "covalent", or null if we can't say.
export function findBondType(first, second, enDifference) {
  const metal1 = ELEMENTS[first].metal;
  const metal2 = ELEMENTS[second].metal;
  if (metal1 && metal2) return null;             // two metals
  if (!metal1 && !metal2) return "covalent";     // two non-metals

  // One metal and one non-metal.
  const metal = metal1 ? first : second;
  if (ALWAYS_IONIC_METALS.includes(metal)) return "ionic";
  return enDifference > 1.7 ? "ionic" : "covalent";   // Be, Al or Ga
}

// ---------- Check 2: giant structures ----------
export function isGiant(first, second, counts) {
  // Any compound of Si or Ge with O, S or Se, whatever the numbers.
  const hasSiOrGe = ["Si", "Ge"].some(symbol => symbol in counts);
  const hasOSOrSe = ["O", "S", "Se"].some(symbol => symbol in counts);
  if (hasSiOrGe && hasOSOrSe) return true;

  // One of the listed pairs, with one atom of each.
  return counts[first] === 1 && counts[second] === 1 &&
         isInList(GIANT_PAIRS, first, second);
}

// Is this pair in the list, written either way round?
export function isInList(list, first, second) {
  return list.includes(first + second) || list.includes(second + first);
}

// ---------- Polarity ----------
// Gives the polarity of the bonds and of the whole molecule, with a reason.
export function findPolarity(shape, twoAtoms, sameElement, enDifference) {
  // Covalent bonds above 1.7 (e.g. HF) also count as polar.
  const bonds = enDifference >= 0.4 ? "polar" : "non-polar";

  if (sameElement) {
    return { bonds, molecule: "non-polar",
      reason: "Both atoms are the same element, so the bonding electrons are shared equally." };
  }

  const symmetrical = ["linear", "trigonal planar", "tetrahedral"].includes(shape);
  if (!twoAtoms && symmetrical) {
    return { bonds, molecule: "non-polar",
      reason: "The shape is symmetrical, so any bond polarities cancel." };
  }

  // What is left: v-shape, pyramidal, or two different atoms.
  const start = twoAtoms ? "The two atoms are different, so the molecule is not symmetrical"
                         : "The shape is not symmetrical";
  if (enDifference >= 0.4) {
    return { bonds, molecule: "polar",
      reason: start + " and the bond polarities do not cancel." };
  }
  return { bonds, molecule: "slightly polar",
    reason: start + " and even very small bond polarities do not cancel." };
}

// ---------- Intermolecular forces ----------
// Gives the strongest force between molecules of this substance.
export function findStrongestForce(first, second, moleculePolarity) {
  // There are only two elements, so if they are H and one of N, O or F,
  // the H must be bonded directly to it.
  const hasH = first === "H" || second === "H";
  const hasNOF = ["N", "O", "F"].some(symbol => symbol === first || symbol === second);
  if (hasH && hasNOF) return "hydrogen bonding";

  if (moleculePolarity === "non-polar") return "London dispersion only";
  return "permanent dipole-dipole";
}
