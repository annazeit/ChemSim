// Reads a formula: handles subscripts and counts the atoms.

import { ELEMENTS } from "./data.js";

// ---------- Subscripts ----------
const SUBSCRIPTS = "₀₁₂₃₄₅₆₇₈₉";

// "NH3" -> "NH₃"   (\d means "any digit")
export function toSubscripts(text) {
  return text.replace(/\d/g, digit => SUBSCRIPTS[digit]);
}

// "NH₃" -> "NH3"
export function toNormalDigits(text) {
  return text.replace(/[₀-₉]/g, sub => SUBSCRIPTS.indexOf(sub));
}

// ---------- Step 1: read the formula ----------
// "NH3" -> { N: 1, H: 3 }.  Gives null if the formula can't be read.
export function countAtoms(formula) {
  // One piece = a capital letter, maybe a small letter, maybe a number.
  // The whole formula must be made of these pieces and nothing else.
  if (!/^([A-Z][a-z]?([1-9]\d*)?)+$/.test(formula)) return null;

  const counts = {};
  for (const piece of formula.matchAll(/([A-Z][a-z]?)(\d*)/g)) {
    const symbol = piece[1];
    const number = piece[2] === "" ? 1 : Number(piece[2]);  // no number means 1
    if (!Object.hasOwn(ELEMENTS, symbol)) return null;      // not in our dictionary
    counts[symbol] = (counts[symbol] || 0) + number;
  }
  return counts;
}
