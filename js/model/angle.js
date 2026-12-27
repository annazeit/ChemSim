// The bond angle arc and its label.

import * as THREE from "three";
import { arcPoints } from "./geometry.js";
import { box, camera } from "./scene.js";
import { centralColour, BOND_LENGTH } from "./parts.js";

export const angleArc = new THREE.Group();

// ---------- Bond angle ----------
const ARC_RADIUS = BOND_LENGTH / 2;
const angleLabel = document.getElementById("angleLabel");
let arcMiddle = new THREE.Vector3();   // the label goes beside this point

export function addArc(result) {
  const points = arcPoints(result).map(
    p => new THREE.Vector3(...p).multiplyScalar(ARC_RADIUS));
  // A very thin tube along the curve, because plain lines can be hard to see.
  const curve = new THREE.CatmullRomCurve3(points);
  angleArc.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 60, 0.018, 8), centralColour));
  arcMiddle = points[30];
  angleLabel.textContent = result.angleText;
}

// The label is ordinary text on top of the picture, so it always faces you,
// stays the same size, and can't be hidden behind an atom.
export function placeAngleLabel() {
  angleLabel.hidden = !angleArc.visible;
  if (angleLabel.hidden) return;

  // Find where the middle of the arc and the central atom are on the screen.
  const middle = toScreen(arcMiddle);
  const centre = toScreen(new THREE.Vector3(0, 0, 0));

  // Move outwards from the central atom, far enough to clear the arc.
  const x = middle.x - centre.x;
  const y = middle.y - centre.y;
  const length = Math.hypot(x, y) || 1;   // "|| 1" avoids dividing by zero
  angleLabel.style.left = middle.x + x / length * (angleLabel.offsetWidth / 2 + 8) + "px";
  angleLabel.style.top = middle.y + y / length * (angleLabel.offsetHeight / 2 + 8) + "px";
}

// Turns a 3D point into a position in pixels on the picture.
function toScreen(point) {
  const p = point.clone().project(camera);   // gives values from -1 to 1
  return { x: (p.x + 1) / 2 * box.clientWidth, y: (1 - p.y) / 2 * box.clientHeight };
}
