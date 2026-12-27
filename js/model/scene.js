// Sets up the 3D picture: scene, camera, renderer, controls, resizing and rendering.

import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

export const box = document.getElementById("model");

// A 3D picture needs a scene (the objects), a camera (your eye)
// and a renderer (which draws what the camera sees).
export const scene = new THREE.Scene();
scene.background = new THREE.Color("#c8d4de");
export const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(window.devicePixelRatio);
box.append(renderer.domElement);

// OrbitControls lets you drag to rotate, and scroll or pinch to zoom.
export const controls = new OrbitControls(camera, renderer.domElement);
controls.enablePan = false;
controls.minDistance = 3;
controls.maxDistance = 15;

// Damping makes the molecule glide to a stop after dragging. It is kept off for
// people who have asked for reduced motion.
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
controls.enableDamping = !reducedMotion.matches;
controls.dampingFactor = 0.05;

// A function to call after every render. draw.js uses this to move the angle label.
let afterRender = () => {};
export function setAfterRender(action) {
  afterRender = action;
}

// Only redraw when something changes.
export function render() {
  renderer.render(scene, camera);
  afterRender();
}
controls.addEventListener("change", render);

// The glide only moves on when update() is called, so call it on every frame.
// It doesn't draw anything itself: "change" does that, only if the view moved.
function glide() {
  controls.update();
  requestAnimationFrame(glide);
}
glide();

// Cancels any leftover glide. With damping off, update() uses up the movement
// that is left, so a new molecule isn't pushed away from its starting view.
export function stopGlide() {
  controls.enableDamping = false;
  controls.update();
  controls.enableDamping = !reducedMotion.matches;
}

export function resize() {
  renderer.setSize(box.clientWidth, box.clientHeight);
  camera.aspect = box.clientWidth / box.clientHeight;
  camera.updateProjectionMatrix();
  render();
}
window.addEventListener("resize", resize);
