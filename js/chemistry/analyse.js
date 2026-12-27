// Uses the rules to work out the answer for a formula.

import {
  ELEMENTS, SHAPES, KNOWN_MOLECULES, SINGLE_ELEMENT_MOLECULES,
  H_AND_HALOGENS, TWO_ATOM_EXCEPTIONS, IONIC, GIANT, NOT_SUPPORTED
} from "./data.js";
import { toNormalDigits, countAtoms } from "./formula.js";
import { findBondType, isGiant, findPolarity, findStrongestForce } from "./rules.js";

// ---------- Work out the answer ----------
// Gives back { message } if there is no shape to draw,
// otherwise an object describing the shape.
// Either one may also have a note about the 1.7 rule.
export function analyse(typedFormula) {
  // Count the atoms. There must be one or two different elements.
  const counts = countAtoms(toNormalDigits(typedFormula.trim()));
  if (counts === null) return { message: NOT_SUPPORTED };
  // Krypton is not supported, because these rules don't work for its compounds.
  if ("Kr" in counts) return { message: NOT_SUPPORTED };
  const symbols = Object.keys(counts);
  if (symbols.length === 1) return analyseSingleElement(symbols[0], counts);
  if (symbols.length !== 2) return { message: NOT_SUPPORTED };
  const [first, second] = symbols;

  // Find the electronegativity difference.
  const en1 = ELEMENTS[first].en;
  const en2 = ELEMENTS[second].en;
  if (en1 === null || en2 === null) return { message: NOT_SUPPORTED };
  // Round to 2 decimal places, because computers make tiny decimal errors.
  const enDifference = Number(Math.abs(en1 - en2).toFixed(2));

  // The working, shown above the electronegativity scale.
  const working = enWorking(first, second, enDifference);

  // Check 1: bond type.
  const bondType = findBondType(first, second, enDifference);
  if (bondType === null) return { message: NOT_SUPPORTED };

  // Compare it with the simple 1.7 rule, and add a note if they disagree.
  const simpleRule = enDifference > 1.7 ? "ionic" : "covalent";
  const note = simpleRule === bondType ? "" :
    "The 1.7 rule predicts " + simpleRule + ", but this is actually " + bondType + ".";

  if (bondType === "ionic") return { message: IONIC, note, enDifference, working };

  // Check 2: giant structures.
  if (isGiant(first, second, counts)) return { message: GIANT, note, enDifference, working };

  // Check 3: only two atoms. Linear, but only for pairs we know are allowed.
  if (counts[first] === 1 && counts[second] === 1) {
    // CO and NO have their own bond types. All the others are single bonds.
    const exception = TWO_ATOM_EXCEPTIONS[first + second] || TWO_ATOM_EXCEPTIONS[second + first];
    const allowed =
      (H_AND_HALOGENS.includes(first) && H_AND_HALOGENS.includes(second)) || exception;
    if (!allowed) return { message: NOT_SUPPORTED, note };
    const bond = exception || "single";
    const polarity = findPolarity("linear", true, false, enDifference);
    return {
      twoAtoms: true, shape: "linear", bond, enDifference, note, working, polarity,
      force: findStrongestForce(first, second, polarity.molecule)
    };
  }

  // Larger molecules: the central atom is the element that appears once. Never H.
  let central, outer;
  if (counts[first] === 1)       { central = first;  outer = second; }
  else if (counts[second] === 1) { central = second; outer = first; }
  else return { message: NOT_SUPPORTED, note };
  if (central === "H") return { message: NOT_SUPPORTED, note };

  // Check 4: how many of the central atom's electrons does each outer atom use?
  const outerAtoms = counts[outer];
  const usedByEach = outer === "H" ? 1 : 8 - ELEMENTS[outer].outer;
  // 3 or more is not supported. This stops N2O being drawn with O in the centre.
  if (usedByEach >= 3) return { message: NOT_SUPPORTED, note };
  // An outer atom that uses no electrons (Kr) makes no bond at all.
  if (usedByEach === 0) return { message: NOT_SUPPORTED, note };

  // Bond pairs around the central atom. An outer atom that uses 2 electrons
  // makes a double bond, which is 2 bond pairs.
  const bondPairs = outerAtoms * usedByEach;
  const doubleBonds = usedByEach === 2 ? outerAtoms : 0;
  const bond = usedByEach === 2 ? "double" : "single";

  // Oxygen can't have more than 2 bond pairs. This stops OS3 being drawn.
  if (central === "O" && bondPairs > 2) return { message: NOT_SUPPORTED, note };

  // S and Se can have more than 2 bond pairs, but here only with O (e.g. SO3).
  // This stops SSe3 and SeS3 being drawn.
  if (["S", "Se"].includes(central) && bondPairs > 2 && outer !== "O") {
    return { message: NOT_SUPPORTED, note };
  }

  // Lone pairs on the central atom.
  const lonePairs = (ELEMENTS[central].outer - bondPairs) / 2;

  // Check 5: is it a known molecule? If not, look for a matching row in the
  // table of shapes. Negative or non-whole lone pairs never match a row.
  const row = KNOWN_MOLECULES[central + outer + outerAtoms] ||
    SHAPES.find(s => s.outerAtoms === outerAtoms && s.lonePairs === lonePairs);
  if (!row) return { message: NOT_SUPPORTED, note };

  const polarity = findPolarity(row.name, false, false, enDifference);
  return {
    twoAtoms: false, shape: row.name, angle: row.angle,
    angleText: row.angleText || row.angle + "°",
    bond, bondPairs, doubleBonds, lonePairs: row.lonePairs, enDifference, note,
    working, polarity,
    force: findStrongestForce(first, second, polarity.molecule)
  };
}

// Molecules made of one element, such as O2.
function analyseSingleElement(symbol, counts) {
  const bond = SINGLE_ELEMENT_MOLECULES[symbol + counts[symbol]];
  if (!bond) return { message: NOT_SUPPORTED };
  const polarity = findPolarity("linear", true, true, 0);
  return {
    twoAtoms: true, shape: "linear", bond, enDifference: 0, note: "",
    working: enWorking(symbol, symbol, 0), polarity,
    force: findStrongestForce(symbol, symbol, polarity.molecule)
  };
}

// For example: "H = 2.20, O = 3.44, difference = 1.24"
function enWorking(first, second, enDifference) {
  return first + " = " + ELEMENTS[first].en.toFixed(2) + ", " +
         second + " = " + ELEMENTS[second].en.toFixed(2) +
         ", difference = " + enDifference.toFixed(2);
}
