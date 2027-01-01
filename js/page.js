// Runs the page: the text box, the results and the electronegativity scale.

import { toSubscripts } from "./chemistry/formula.js";
import { analyse } from "./chemistry/analyse.js";

// Starts the text box and button. onResult is a function that is given each
// new result, so main.js can pass it on to the 3D model.
export function startPage(onResult) {
  const input = document.getElementById("formula");

  // Runs just before typed or pasted text goes in. If it has digits, put in the
  // subscript version instead. execCommand is an old command, but it is the only
  // way to change the text that still lets Ctrl+Z undo it.
  // Many Android keyboards keep sending the whole word again as you type it
  // ("composing"). Changing the text then would double it, so leave it alone.
  input.addEventListener("beforeinput", event => {
    if (event.isComposing) return;
    if (!event.data || !/\d/.test(event.data)) return;
    const worked = document.execCommand("insertText", false, toSubscripts(event.data));
    if (worked) event.preventDefault();   // don't put the normal digits in as well
  });

  // Runs every time the text changes. This is a backup, for any digits that
  // got past the code above.
  input.addEventListener("input", event => {
    if (!event.isComposing) changeDigits();
  });
  // Runs when an Android keyboard has finished with a word.
  input.addEventListener("compositionend", changeDigits);

  function changeDigits() {
    if (!/\d/.test(input.value)) return;
    // Changing the text moves the cursor to the end, so remember where it was
    // and put it back. "3" and "₃" are both one character long, so the
    // position is still correct.
    const cursor = input.selectionStart;
    input.value = toSubscripts(input.value);
    input.setSelectionRange(cursor, cursor);
  }

  // Runs when "Show" is clicked or Enter is pressed.
  document.getElementById("form").addEventListener("submit", event => {
    event.preventDefault();   // stop the browser reloading the page
    // Normal digits here mean an Android keyboard is still on the word. Leaving
    // the box and coming back makes it finish, so the subscripts appear.
    if (/\d/.test(input.value)) {
      input.blur();
      input.focus();
    }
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
    if (result.twoAtoms) lines.push("Bond type: " + result.bond);
    if (!result.twoAtoms) {
      lines.push("Bond angle: " + result.angleText);
      const doubles = result.doubleBonds ? " (" + result.doubleBonds + " double bonds)" : "";
      lines.push("Bond pairs: " + result.bondPairs + doubles);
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
    more.push("Molecule polarity: " + result.polarity.molecule);
    more.push("Strongest force between molecules: " + result.force);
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
