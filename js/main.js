import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const canvas = document.getElementById("scene");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x05060a, 0.035);

const camera = new THREE.PerspectiveCamera(
  60,
  window.innerWidth / window.innerHeight,
  0.1,
  100
);
camera.position.set(0, 1.2, 7);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.minDistance = 3;
controls.maxDistance = 20;

// Lighting
scene.add(new THREE.AmbientLight(0xffffff, 0.25));

const keyLight = new THREE.DirectionalLight(0xffffff, 1.4);
keyLight.position.set(4, 6, 5);
scene.add(keyLight);

const rimLight = new THREE.PointLight(0x7c6cff, 12, 30);
rimLight.position.set(-5, 2, -4);
scene.add(rimLight);

// Hero mesh with swappable geometries
const geometries = {
  torusknot: () => new THREE.TorusKnotGeometry(1.1, 0.34, 220, 36),
  icosahedron: () => new THREE.IcosahedronGeometry(1.5, 0),
  torus: () => new THREE.TorusGeometry(1.3, 0.42, 32, 96),
};

const material = new THREE.MeshStandardMaterial({
  color: 0x7c6cff,
  metalness: 0.55,
  roughness: 0.22,
});

const hero = new THREE.Mesh(geometries.torusknot(), material);
scene.add(hero);

function setShape(name) {
  const factory = geometries[name];
  if (!factory) return;
  hero.geometry.dispose();
  hero.geometry = factory();
  document
    .querySelectorAll("nav a")
    .forEach((a) => a.classList.toggle("active", a.dataset.shape === name));
}

document.querySelectorAll("nav a").forEach((link) => {
  link.addEventListener("click", (e) => {
    e.preventDefault();
    setShape(link.dataset.shape);
  });
});
setShape("torusknot");

// Click hero to recolor
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

window.addEventListener("pointerdown", (e) => {
  pointer.set(
    (e.clientX / window.innerWidth) * 2 - 1,
    -(e.clientY / window.innerHeight) * 2 + 1
  );
  raycaster.setFromCamera(pointer, camera);
  if (raycaster.intersectObject(hero).length > 0) {
    const hue = Math.random();
    material.color.setHSL(hue, 0.65, 0.6);
    rimLight.color.setHSL((hue + 0.5) % 1, 0.8, 0.55);
  }
});

// Starfield
const starCount = 1500;
const positions = new Float32Array(starCount * 3);
for (let i = 0; i < starCount; i++) {
  const radius = 20 + Math.random() * 40;
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.acos(2 * Math.random() - 1);
  positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
  positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
  positions[i * 3 + 2] = radius * Math.cos(phi);
}
const starGeometry = new THREE.BufferGeometry();
starGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
const stars = new THREE.Points(
  starGeometry,
  new THREE.PointsMaterial({ color: 0x9aa0b8, size: 0.08, sizeAttenuation: true })
);
scene.add(stars);

// Ground grid for depth
const grid = new THREE.GridHelper(60, 60, 0x2a2d45, 0x14162a);
grid.position.y = -2.6;
scene.add(grid);

// Resize
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// FPS meter
const fpsEl = document.getElementById("fps");
let frames = 0;
let lastFpsUpdate = performance.now();

// Animate
const clock = new THREE.Clock();
renderer.setAnimationLoop(() => {
  const elapsed = clock.getElapsedTime();

  hero.rotation.x = elapsed * 0.25;
  hero.rotation.y = elapsed * 0.4;
  hero.position.y = Math.sin(elapsed * 0.8) * 0.15;
  stars.rotation.y = elapsed * 0.008;

  controls.update();
  renderer.render(scene, camera);

  frames++;
  const now = performance.now();
  if (now - lastFpsUpdate >= 1000) {
    fpsEl.textContent = `${frames} FPS`;
    frames = 0;
    lastFpsUpdate = now;
  }
});
