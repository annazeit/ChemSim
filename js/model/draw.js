// Draws a whole molecule and runs the two switches.

import * as THREE from "three";
import { outerPositions, lonePairDirections, START_VIEWS } from "./geometry.js";
import { scene, camera, controls, render, resize, setAfterRender, stopGlide } from "./scene.js";
import {
  molecule, lonePairs, BOND_LENGTH, centralBall, outerBall, centralColour, outerColour,
  addBall, addBond, addLobe
} from "./parts.js";
import { angleArc, addArc, placeAngleLabel } from "./angle.js";

// Three separate groups, so lone pairs and the arc can be switched on and
// off without touching the atoms.
scene.add(molecule, lonePairs, angleArc);

// Move the angle label after every render, so it follows the model.
setAfterRender(placeAngleLabel);

// ---------- The two switches ----------
const lonePairsSwitch = document.getElementById("lonePairsSwitch");
const bondAngleSwitch = document.getElementById("bondAngleSwitch");
let wantLonePairs = false;   // off by default
let wantBondAngle = true;    // on by default

// A switch is disabled when there is nothing for it to show.
function updateSwitches() {
  updateSwitch(lonePairsSwitch, "Lone pairs", lonePairs, wantLonePairs);
  updateSwitch(bondAngleSwitch, "Bond angle", angleArc, wantBondAngle);
}

function updateSwitch(button, name, group, wanted) {
  const nothingToShow = group.children.length === 0;
  group.visible = wanted && !nothingToShow;
  button.disabled = nothingToShow;
  button.textContent = name + (group.visible ? ": on" : ": off");
  button.className = group.visible ? "on" : "";
}

lonePairsSwitch.addEventListener("click", () => {
  wantLonePairs = !wantLonePairs;
  updateSwitches();
  render();
});
bondAngleSwitch.addEventListener("click", () => {
  wantBondAngle = !wantBondAngle;
  updateSwitches();
  render();
});

// ---------- Draw a whole molecule ----------
export function drawMolecule(result) {
  molecule.clear();                   // remove the old molecule
  lonePairs.clear();
  for (const arc of angleArc.children) arc.geometry.dispose();   // free its memory
  angleArc.clear();

  if (result.twoAtoms) {
    // Two atoms joined by one stick. Neither atom is central.
    const left = new THREE.Vector3(-BOND_LENGTH / 2, 0, 0);
    const right = new THREE.Vector3(BOND_LENGTH / 2, 0, 0);
    addBall(outerBall, outerColour, left);
    addBall(outerBall, outerColour, right);
    addBond(left, right, result.bond);
  } else if (!result.message) {
    const centre = new THREE.Vector3(0, 0, 0);
    addBall(centralBall, centralColour, centre);
    for (const [x, y, z] of outerPositions(result.shape, result.angle)) {
      const position = new THREE.Vector3(x, y, z).multiplyScalar(BOND_LENGTH);
      addBall(outerBall, outerColour, position);
      addBond(centre, position, result.bond);
    }
    for (const direction of lonePairDirections(result)) addLobe(direction);
    addArc(result);
  }
  updateSwitches();

  // Stop any glide from the last molecule, so it can't move the new one.
  stopGlide();

  // Go to the starting view for this shape.
  const view = START_VIEWS[result.shape] || START_VIEWS["linear"];
  camera.position.set(...view).setLength(6.3);
  controls.update();
  render();
}

// ---------- Start ----------
camera.position.set(...START_VIEWS["linear"]).setLength(6.3);
controls.update();
updateSwitches();
resize();
