import * as THREE from 'three';

// 1. Scene & Safe Sizing (Fixes Safari 0-height bug)
const canvas = document.querySelector('#webgl-canvas');
const container = canvas.parentElement;
const scene = new THREE.Scene();

const getSizes = () => ({
  width: container.clientWidth || window.innerWidth * 0.45,
  height: container.clientHeight || 520
});

let sizes = getSizes();
const camera = new THREE.PerspectiveCamera(45, sizes.width / sizes.height, 0.1, 100);
camera.position.z = 4.5;

const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
renderer.setSize(sizes.width, sizes.height);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

// 2. Group for Mouse Parallax
const reactorGroup = new THREE.Group();
scene.add(reactorGroup);

// Core Plutonium Crystal
const geometry = new THREE.IcosahedronGeometry(1.05, 1);
const material = new THREE.MeshStandardMaterial({
  color: 0x39FF14,
  roughness: 0.2,
  metalness: 0.85,
  flatShading: true
});
const coreMesh = new THREE.Mesh(geometry, material);
reactorGroup.add(coreMesh);

// Wireframe Containment Cage
const cageGeo = new THREE.IcosahedronGeometry(1.35, 0);
const cageMat = new THREE.MeshBasicMaterial({ color: 0x0A0A0A, wireframe: true });
const cageMesh = new THREE.Mesh(cageGeo, cageMat);
reactorGroup.add(cageMesh);

// Active Theory Orbital Rings
const ringGeo = new THREE.TorusGeometry(1.75, 0.012, 16, 100);
const ringMat = new THREE.MeshBasicMaterial({ color: 0x39FF14 });
const ring1 = new THREE.Mesh(ringGeo, ringMat);
const ring2 = new THREE.Mesh(ringGeo, ringMat);
ring1.rotation.x = Math.PI / 3;
ring2.rotation.y = Math.PI / 3;
reactorGroup.add(ring1, ring2);

// 800 Floating Isotope Particles
const particleCount = 800;
const positions = new Float32Array(particleCount * 3);
for (let i = 0; i < particleCount * 3; i++) {
  positions[i] = (Math.random() - 0.5) * 9;
}
const particleGeo = new THREE.BufferGeometry();
particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
const particleMat = new THREE.PointsMaterial({
  color: 0x39FF14,
  size: 0.03,
  transparent: true,
  opacity: 0.75
});
const particles = new THREE.Points(particleGeo, particleMat);
scene.add(particles);

// 3. Lights
scene.add(new THREE.AmbientLight(0xffffff, 1.4));
const dirLight = new THREE.DirectionalLight(0xffffff, 2.8);
dirLight.position.set(3, 4, 5);
scene.add(dirLight);

// 4. UI Controls & Theme Inversion
let spinSpeed = 1;
document.querySelector('#speed-slider')?.addEventListener('input', (e) => {
  spinSpeed = parseFloat(e.target.value);
});

document.querySelector('#wireframe-toggle')?.addEventListener('change', (e) => {
  material.wireframe = e.target.checked;
});

document.querySelector('#theme-toggle')?.addEventListener('click', () => {
  document.body.classList.toggle('dark-mode');
  const isDark = document.body.classList.contains('dark-mode');
  cageMat.color.setHex(isDark ? 0x39FF14 : 0x0A0A0A);
});

// 5. Mouse Parallax Tracking
const mouse = { x: 0, y: 0 };
window.addEventListener('mousemove', (e) => {
  mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
});

// 6. Web Audio Synth + Real Frequency Analyser
// 6. Bulletproof MP3 Audio Player + Bass Analyser
const tracks = [
  { title: '01 // FAKE_LIFE.MP3', src: './track1.mp3' }
];
let currentTrack = 0;

const audioEl = new Audio(tracks[currentTrack].src);
audioEl.loop = true;
audioEl.preload = 'auto';

let audioCtx, analyser, dataArray, sourceNode, isPlaying = false;
const statusText = document.querySelector('#track-status');
const freqReadout = document.querySelector('#freq-readout');
const volumeSlider = document.querySelector('#pitch-slider');

if (volumeSlider) {
  volumeSlider.min = 0;
  volumeSlider.max = 1;
  volumeSlider.step = 0.05;
  volumeSlider.value = 0.75;
}
audioEl.volume = 0.75;

// Log if file path is wrong
audioEl.addEventListener('error', () => {
  console.error('Audio load error: Check that public/track1.mp3 exists!');
  if (statusText) statusText.textContent = 'ERR // MISSING_MP3';
});

document.querySelector('#play-synth')?.addEventListener('click', async () => {
  try {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AudioContextClass();
      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 64;
      dataArray = new Uint8Array(analyser.frequencyBinCount);

      sourceNode = audioCtx.createMediaElementSource(audioEl);
      sourceNode.connect(analyser);
      analyser.connect(audioCtx.destination);
    }

    if (audioCtx.state === 'suspended') {
      await audioCtx.resume();
    }

    await audioEl.play();
    isPlaying = true;
    if (statusText) statusText.textContent = tracks[currentTrack].title;
    if (freqReadout) freqReadout.textContent = 'LIVE';
  } catch (err) {
    console.error('Playback failed:', err);
    if (statusText) statusText.textContent = 'ERR // CLICK_AGAIN';
  }
});

document.querySelector('#stop-synth')?.addEventListener('click', () => {
  audioEl.pause();
  isPlaying = false;
  if (statusText) statusText.textContent = 'PAUSED // READY';
  if (freqReadout) freqReadout.textContent = '00 Hz';
});

volumeSlider?.addEventListener('input', (e) => {
  audioEl.volume = parseFloat(e.target.value);
  if (isPlaying && freqReadout) {
    freqReadout.textContent = `VOL ${Math.round(e.target.value * 100)}%`;
  }
});

// 7. Modern THREE.Timer Animation Loop
const timer = new THREE.Timer();
timer.connect(document);

function animate(timestamp) {
  timer.update(timestamp);
  const elapsed = timer.getElapsed();

  // Core & Ring Rotation
  coreMesh.rotation.y = elapsed * 0.4 * spinSpeed;
  coreMesh.rotation.x = elapsed * 0.2 * spinSpeed;
  cageMesh.rotation.y = -elapsed * 0.25 * spinSpeed;
  ring1.rotation.z = elapsed * 0.35 * spinSpeed;
  ring2.rotation.z = -elapsed * 0.3 * spinSpeed;
  particles.rotation.y = elapsed * 0.05;

  // Smooth Cursor Parallax (Lerp)
  reactorGroup.rotation.y += (mouse.x * 0.5 - reactorGroup.rotation.y) * 0.05;
  reactorGroup.rotation.x += (mouse.y * 0.5 - reactorGroup.rotation.x) * 0.05;

  // Real Audio-Reactive Scaling
  if (isPlaying && analyser) {
    analyser.getByteFrequencyData(dataArray);
    const bassEnergy = dataArray[2] / 255; // Normalized 0.0 - 1.0
    const scale = 1 + bassEnergy * 0.25;
    coreMesh.scale.set(scale, scale, scale);
  } else {
    coreMesh.scale.lerp(new THREE.Vector3(1, 1, 1), 0.1);
  }

  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}
requestAnimationFrame(animate);

// Responsive Resize
window.addEventListener('resize', () => {
  sizes = getSizes();
  camera.aspect = sizes.width / sizes.height;
  camera.updateProjectionMatrix();
  renderer.setSize(sizes.width, sizes.height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});

// Press 'H' to hide/show all UI overlays for clean screenshots or demo mode
window.addEventListener('keydown', (e) => {
  if (e.key.toLowerCase() === 'h') document.body.classList.toggle('hide-ui');
});
