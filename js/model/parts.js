// The parts of a molecule: balls, sticks and lone pair lobes.

import * as THREE from "three";

// Shapes and colours used to build every molecule.
// MeshBasicMaterial gives a flat colour with no shading.
export const centralBall = new THREE.SphereGeometry(0.42, 48, 32);
export const outerBall = new THREE.SphereGeometry(0.3, 48, 32);
const stick = new THREE.CylinderGeometry(0.07, 0.07, 1, 24);
const thinStick = new THREE.CylinderGeometry(0.035, 0.035, 1, 24);   // double and triple bonds
export const centralColour = new THREE.MeshBasicMaterial({ color: "#1e2a4a" });
export const outerColour = new THREE.MeshBasicMaterial({ color: "#f5f3f0" });
const stickColour = new THREE.MeshBasicMaterial({ color: "#6b6b7b" });

const lobeColour = new THREE.MeshBasicMaterial({
  color: "#c9a9a6", transparent: true, opacity: 0.7, depthWrite: false
});
// "transparent" lets the dots be drawn after the lobe, so they stay dark.
const electronColour = new THREE.MeshBasicMaterial({ color: "#1e2a4a", transparent: true });
const dot3D = new THREE.SphereGeometry(0.06, 24, 16);

// A lone pair lobe: a curved outline spun around the y direction.
// It starts in a point at (0, 0, 0) and is rounded at the top.
const LOBE_LENGTH = 1.25;
const outline = [];
for (let i = 0; i <= 40; i++) {
  const a = Math.PI * i / 40;
  outline.push(new THREE.Vector2(
    0.5 * Math.sin(a) * Math.sin(a / 2),       // how wide it is here
    LOBE_LENGTH * (1 - Math.cos(a)) / 2));     // how far from the centre
}
const lobeShape = new THREE.LatheGeometry(outline, 48);

export const molecule = new THREE.Group();   // holds all the balls and sticks
export const lonePairs = new THREE.Group();
export const BOND_LENGTH = 1.5;              // same for every molecule

export function addBall(geometry, material, position) {
  const ball = new THREE.Mesh(geometry, material);
  ball.name = "atom";
  ball.position.copy(position);
  molecule.add(ball);
}

// Draws a bond between two atoms: 1, 2 or 3 sticks.
export function addBond(from, to, bond) {
  if (bond === "single") {
    addStick(from, to, stick);
    return;
  }
  // How far each thin stick is moved sideways from the line between the atoms.
  const offsets = bond === "double" ? [-0.07, 0.07] : [-0.14, 0, 0.14];

  // "sideways" is at 90° to the bond, in the x-y plane.
  const along = to.clone().sub(from);
  const sideways = new THREE.Vector3(-along.y, along.x, 0).normalize();
  for (const offset of offsets) {
    const move = sideways.clone().multiplyScalar(offset);
    addStick(from.clone().add(move), to.clone().add(move), thinStick);
  }
}

function addStick(from, to, geometry) {
  const mesh = new THREE.Mesh(geometry, stickColour);
  const direction = to.clone().sub(from);
  mesh.scale.y = direction.length();                    // make it long enough
  mesh.position.copy(from).add(to).multiplyScalar(0.5); // put it halfway between
  // A cylinder starts off pointing up (the y direction), so turn it.
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
  molecule.add(mesh);
}

// ---------- Lone pairs ----------
export function addLobe(direction) {
  const lobe = new THREE.Group();
  lobe.add(new THREE.Mesh(lobeShape, lobeColour));
  for (const x of [-0.15, 0.15]) {              // the two electrons
    const electron = new THREE.Mesh(dot3D, electronColour);
    electron.position.set(x, 0.85, 0);
    electron.renderOrder = 1;                   // draw after the lobes
    lobe.add(electron);
  }
  // The lobe starts off pointing up (the y direction), so turn it.
  lobe.quaternion.setFromUnitVectors(
    new THREE.Vector3(0, 1, 0), new THREE.Vector3(...direction));
  lonePairs.add(lobe);
}
