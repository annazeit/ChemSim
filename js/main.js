// Starts everything and connects the page to the 3D model.

import { startPage } from "./page.js";

let drawMolecule = null;
let latestResult = null;

startPage(result => {
  latestResult = result;
  // drawMolecule is in model/draw.js. It is missing if Three.js could not load.
  if (drawMolecule) drawMolecule(result);
});

// Load the 3D code separately, so the chemistry results still work if it fails.
try {
  const draw = await import("./model/draw.js");
  drawMolecule = draw.drawMolecule;
  // If "Show" was pressed while the 3D code was still loading, draw it now.
  if (latestResult) drawMolecule(latestResult);
} catch (error) {
  console.error(error);
  // Three.js draws using WebGL. If the browser doesn't have it, say so.
  const hasWebGL = document.createElement("canvas").getContext("webgl2") !== null;
  document.getElementById("model").textContent = "The 3D model could not load. " +
    (hasWebGL ? "Check your internet connection."
              : "This browser can't show 3D graphics (WebGL).");
}
