// Sets up the 3D picture: scene, camera, renderer, controls, resizing and rendering.

import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

export const box = document.getElementById("model");

// A 3D picture needs a scene (the objects), a camera (your eye)
// and a renderer (which draws what the camera sees).
export const scene = new THREE.Scene();
scene.background = new THREE.Color("#eeeeee");
export const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(window.devicePixelRatio);
box.append(renderer.domElement);

// OrbitControls lets you drag to rotate, and scroll or pinch to zoom.
export const controls = new OrbitControls(camera, renderer.domElement);
controls.enablePan = false;
controls.minDistance = 3;
controls.maxDistance = 15;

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

export function resize() {
  renderer.setSize(box.clientWidth, box.clientHeight);
  camera.aspect = box.clientWidth / box.clientHeight;
  camera.updateProjectionMatrix();
  render();
}
window.addEventListener("resize", resize);
