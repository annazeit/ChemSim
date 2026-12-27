// The parts of a molecule: balls, sticks and lone pair lobes.

import * as THREE from "three";

// Shapes and colours used to build every molecule.
// MeshBasicMaterial gives a flat colour with no shading.
export const centralBall = new THREE.SphereGeometry(0.42, 48, 32);
export const outerBall = new THREE.SphereGeometry(0.3, 48, 32);
const stick = new THREE.CylinderGeometry(0.07, 0.07, 1, 24);
export const blue = new THREE.MeshBasicMaterial({ color: "#2b6cb0" });
export const lightGray = new THREE.MeshBasicMaterial({ color: "#bbbbbb" });
const darkGray = new THREE.MeshBasicMaterial({ color: "#666666" });

const lobeBlue = new THREE.MeshBasicMaterial({
  color: "#7fb2e5", transparent: true, opacity: 0.5, depthWrite: false
});
// "transparent" lets the dots be drawn after the lobe, so they stay dark.
const darkBlue = new THREE.MeshBasicMaterial({ color: "#12305a", transparent: true });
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

export function addStick(from, to) {
  const mesh = new THREE.Mesh(stick, darkGray);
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
  lobe.add(new THREE.Mesh(lobeShape, lobeBlue));
  for (const x of [-0.15, 0.15]) {              // the two electrons
    const electron = new THREE.Mesh(dot3D, darkBlue);
    electron.position.set(x, 0.85, 0);
    electron.renderOrder = 1;                   // draw after the lobes
    lobe.add(electron);
  }
  // The lobe starts off pointing up (the y direction), so turn it.
  lobe.quaternion.setFromUnitVectors(
    new THREE.Vector3(0, 1, 0), new THREE.Vector3(...direction));
  lonePairs.add(lobe);
}
