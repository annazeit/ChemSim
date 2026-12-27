// Starts everything and connects the page to the 3D model.

import { startPage } from "./page.js";

let drawMolecule = null;

startPage(result => {
  // drawMolecule is in model/draw.js. It is missing if Three.js could not load.
  if (drawMolecule) drawMolecule(result);
});

// Load the 3D code separately, so the chemistry results still work if it fails.
try {
  const draw = await import("./model/draw.js");
  drawMolecule = draw.drawMolecule;
} catch (error) {
  console.error(error);
  document.getElementById("model").textContent =
    "The 3D model could not load. Check your internet connection.";
}
