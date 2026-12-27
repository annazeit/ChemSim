// Starts everything and connects the page to the 3D model.

import { startPage } from "./page.js";

startPage(result => {
  // drawMolecule is still in index.html. It is missing if Three.js could not load.
  if (window.drawMolecule) window.drawMolecule(result);
});
