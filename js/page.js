// Runs the page: the text box, the results and the electronegativity scale.

import { toSubscripts } from "./chemistry/formula.js";
import { analyse } from "./chemistry/analyse.js";

// Starts the text box and button. onResult is a function that is given each
// new result, so main.js can pass it on to the 3D model.
export function startPage(onResult) {
  const input = document.getElementById("formula");

  // Runs every time the text changes, whether by typing or pasting.
  input.addEventListener("input", () => {
    // Changing the text moves the cursor to the end, so remember where it was
    // and put it back. "3" and "₃" are both one character long, so the
    // position is still correct.
    const cursor = input.selectionStart;
    input.value = toSubscripts(input.value);
    input.setSelectionRange(cursor, cursor);
  });

  // Runs when "Show" is clicked or Enter is pressed.
  document.getElementById("form").addEventListener("submit", event => {
    event.preventDefault();   // stop the browser reloading the page
    const result = analyse(input.value);
    showResults(result);
    onResult(result);
  });
}

function showResults(result) {
  // First the shape, or the message if there is no shape.
  const lines = [];
  if (result.message) {
    lines.push(result.message);
  } else {
    lines.push("Shape: " + result.shape);
    if (result.bond) lines.push("Bond type: " + result.bond);
    if (!result.twoAtoms) {
      lines.push("Bond angle: " + result.angleText);
      lines.push("Bond directions: " + result.bondDirections);
      lines.push("Lone pairs: " + result.lonePairs);
    }
    lines.push("Electronegativity difference: " + result.enDifference.toFixed(2));
  }
  if (result.note) lines.push(result.note);   // the 1.7 rule message, if any
  showLines("results", lines);

  showScale(result);

  // Then polarity and forces. Ionic and giant structures don't have these.
  const more = [];
  if (result.polarity) {
    more.push("Bond polarity: " + result.polarity.bonds);
    more.push("Molecule polarity: " + result.polarity.molecule + ". " + result.polarity.reason);
    more.push("Strongest force between molecules: " + result.force);
    more.push("All molecules also have London dispersion forces.");
  }
  showLines("moreResults", more);
}

// Puts each line of text in its own <div>.
function showLines(id, lines) {
  document.getElementById(id).replaceChildren(...lines.map(line => {
    const div = document.createElement("div");
    div.textContent = line;
    return div;
  }));
}

// Moves the marker on the electronegativity scale to the right place.
function showScale(result) {
  const scale = document.getElementById("scale");
  scale.hidden = !result.working;   // hidden for "Not supported yet"
  if (scale.hidden) return;

  const position = result.enDifference / 3.2 * 100 + "%";
  document.getElementById("working").textContent = result.working;
  document.getElementById("marker").style.left = position;
  document.getElementById("markerValue").style.left = position;
  document.getElementById("markerValue").textContent = result.enDifference.toFixed(2);
}
