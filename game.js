import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

const stadium = document.getElementById('stadium');
const loading = document.getElementById('loading');

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bc9e8);
scene.fog = new THREE.Fog(0x9bc9e8, 70, 150);

const camera = new THREE.PerspectiveCamera(
  48,
  window.innerWidth / window.innerHeight,
  0.1,
  300
);

camera.position.set(0, 43, 57);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: 'high-performance'
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
stadium.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xffffff, 0x365b32, 2));

const sunlight = new THREE.DirectionalLight(0xffffff, 2.2);
sunlight.position.set(-25, 45, 20);
sunlight.castShadow = true;
scene.add(sunlight);

// الملعب
const field = new THREE.Mesh(
  new THREE.PlaneGeometry(105, 68),
  new THREE.MeshStandardMaterial({ color: 0x277c39, roughness: 1 })
);
field.rotation.x = -Math.PI / 2;
field.receiveShadow = true;
scene.add(field);

const lines = new THREE.Group();
const white = new THREE.MeshBasicMaterial({ color: 0xffffff });

function line(x1, z1, x2, z2, width = 0.12) {
  const length = Math.hypot(x2 - x1, z2 - z1);
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(length, 0.035, width),
    white
  );
  mesh.position.set((x1 + x2) / 2, 0.04, (z1 + z2) / 2);
  mesh.rotation.y = -Math.atan2(z2 - z1, x2 - x1);
  lines.add(mesh);
}

line(-52.5, -34, 52.5, -34);
line(-52.5, 34, 52.5, 34);
line(-52.5, -34, -52.5, 34);
line(52.5, -34, 52.5, 34);
line(0, -34, 0, 34);

function circle(radius, x, z) {
  const points = [];
  for (let i = 0; i <= 64; i++) {
    const angle = i / 64 * Math.PI * 2;
    points.push(new THREE.Vector3(
      x + Math.cos(angle) * radius,
      0.05,
      z + Math.sin(angle) * radius
    ));
  }
  const geometry = new THREE.BufferGeometry().setFromPoints(points);
  lines.add(new THREE.Line(geometry, white));
}

circle(9.15, 0, 0);

function boxLine(x, z, w, d) {
  line(x - w / 2, z - d / 2, x + w / 2, z - d / 2);
  line(x - w / 2, z + d / 2, x + w / 2, z + d / 2);
  line(x - w / 2, z - d / 2, x - w / 2, z + d / 2);
  line(x + w / 2, z - d / 2, x + w / 2, z + d / 2);
}

boxLine(-43, 0, 19, 40);
boxLine(43, 0, 19, 40);
boxLine(-48, 0, 5.5, 18);
boxLine(48, 0, 5.5, 18);

scene.add(lines);

// مرميان
function createGoal(x) {
  const group = new THREE.Group();
  const material = new THREE.MeshStandardMaterial({ color: 0xffffff });

  function post(px, py, pz, sx, sy, sz) {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(sx, sy, sz),
      material
    );
    mesh.position.set(px, py, pz);
    group.add(mesh);
  }

  const direction = x < 0 ? -1 : 1;
  post(0, 3.66, -3.66, 0.18, 7.32, 0.18);
  post(0, 3.66, 3.66, 0.18, 7.32, 0.18);
  post(0, 7.32, 0, 0.18, 0.18, 7.32);
  post(direction * 2.4, 3.66, 0, 0.1, 7.32, 7.32);
  group.position.x = x;
  scene.add(group);
}

createGoal(-52.5);
createGoal(52.5);

// مدرجات مبسطة
const standMaterial = new THREE.MeshStandardMaterial({
  color: 0x555d69,
  roughness: 0.9
});

for (const side of [-1, 1]) {
  const stand = new THREE.Mesh(
    new THREE.BoxGeometry(110, 8, 12),
    standMaterial
  );
  stand.position.set(0, 4, side * 42);
  scene.add(stand);
}

// لاعب
function createPlayer(color, x, z) {
  const group = new THREE.Group();
  const shirt = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.75
  });
  const skin = new THREE.MeshStandardMaterial({
    color: 0xd5a47c
  });

  const body = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.65, 1.05, 5, 8),
    shirt
  );
  body.position.y = 1.45;
  body.castShadow = true;
  group.add(body);

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.42, 12, 12),
    skin
  );
  head.position.y = 2.65;
  group.add(head);

  const legMaterial = new THREE.MeshStandardMaterial({
    color: 0x20232c
  });

  for (const side of [-1, 1]) {
    const leg = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.9, 0.35),
      legMaterial
    );
    leg.position.set(side * 0.3, 0.45, 0);
    group.add(leg);
  }

  group.position.set(x, 0, z);
  scene.add(group);
  return group;
}

// فريقان 11 ضد 11
const homePlayers = [];
const awayPlayers = [];

const formation = [
  [-46, 0],
  [-35, -20], [-35, -7], [-35, 7], [-35, 20],
  [-18, -23], [-18, -8], [-18, 8], [-18, 23],
  [-4, -9], [-4, 9]
];

for (const [x, z] of formation) {
  homePlayers.push(createPlayer(0xe62b36, x, z));
  awayPlayers.push(createPlayer(0x246be0, -x, -z));
}

// الكرة
const ball = new THREE.Mesh(
  new THREE.SphereGeometry(0.65, 20, 20),
  new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.5
  })
);
ball.position.set(0, 0.65, 0);
ball.castShadow = true;
scene.add(ball);

// تحكم اللاعب
let activePlayer = homePlayers[9];
const keys = {};
const velocity = new THREE.Vector3();

window.addEventListener('keydown', event => {
  keys[event.key.toLowerCase()] = true;
});

window.addEventListener('keyup', event => {
  keys[event.key.toLowerCase()] = false;
});

const directions = {
  up: 'arrowup',
  down: 'arrowdown',
  left: 'arrowleft',
  right: 'arrowright'
};

document.querySelectorAll('[data-key]').forEach(button => {
  const key = directions[button.dataset.key];

  button.addEventListener('pointerdown', event => {
    event.preventDefault();
    keys[key] = true;
  });

  const release = () => keys[key] = false;
  button.addEventListener('pointerup', release);
  button.addEventListener('pointerleave', release);
  button.addEventListener('pointercancel', release);
});

let ballVelocity = new THREE.Vector3();

function kick(power) {
  const direction = new THREE.Vector3(
    Math.sin(activePlayer.rotation.y),
    0,
    Math.cos(activePlayer.rotation.y)
  );

  ballVelocity.add(direction.multiplyScalar(power));
  ballVelocity.y += power * 0.12;
}

document.getElementById('shoot').addEventListener('pointerdown', () => kick(1.5));
document.getElementById('pass').addEventListener('pointerdown', () => kick(0.75));

let sprint = false;
const sprintButton = document.getElementById('sprint');

sprintButton.addEventListener('pointerdown', () => sprint = true);
sprintButton.addEventListener('pointerup', () => sprint = false);
sprintButton.addEventListener('pointerleave', () => sprint = false);
sprintButton.addEventListener('pointercancel', () => sprint = false);

// تحريك الفريق المنافس
const clock = new THREE.Clock();

function updatePlayers(delta) {
  const speed = sprint ? 15 : 9;

  const forward =
    (keys.arrowup ? 1 : 0) - (keys.arrowdown ? 1 : 0);
  const side =
    (keys.arrowright ? 1 : 0) - (keys.arrowleft ? 1 : 0);

  const direction = new THREE.Vector3(side, 0, -forward);

  if (direction.length() > 0) {
    direction.normalize();
    activePlayer.position.addScaledVector(direction, speed * delta);
    activePlayer.rotation.y = Math.atan2(direction.x, direction.z);
  }

  activePlayer.position.x = THREE.MathUtils.clamp(activePlayer.position.x, -50, 50);
  activePlayer.position.z = THREE.MathUtils.clamp(activePlayer.position.z, -32, 32);

  for (const player of awayPlayers) {
    const target = ball.position.clone();
    target.y = 0;
    const move = target.sub(player.position);
    if (move.length() > 2.5) {
      move.normalize();
      player.position.addScaledVector(move, delta * 3);
      player.rotation.y = Math.atan2(move.x, move.z);
    }
  }
}

function updateBall(delta) {
  const distance = activePlayer.position.distanceTo(ball.position);

  if (distance < 2.3 && ballVelocity.length() < 0.8) {
    ball.position.x += (activePlayer.position.x - ball.position.x) * delta * 5;
    ball.position.z += (activePlayer.position.z - ball.position.z) * delta * 5;
  }

  ballVelocity.y -= 9.8 * delta;
  ball.position.addScaledVector(ballVelocity, delta);

  if (ball.position.y < 0.65) {
    ball.position.y = 0.65;
    ballVelocity.y *= -0.45;
    if (Math.abs(ballVelocity.y) < 0.7) ballVelocity.y = 0;
  }

  ballVelocity.multiplyScalar(Math.pow(0.985, delta * 60));

  if (Math.abs(ball.position.x) > 52) ballVelocity.x *= -0.7;
  if (Math.abs(ball.position.z) > 33) ballVelocity.z *= -0.7;

  ball.position.x = THREE.MathUtils.clamp(ball.position.x, -52, 52);
  ball.position.z = THREE.MathUtils.clamp(ball.position.z, -33, 33);
}

function animate() {
  requestAnimationFrame(animate);
  const delta = Math.min(clock.getDelta(), 0.04);

  updatePlayers(delta);
  updateBall(delta);

  const target = new THREE.Vector3(
    activePlayer.position.x * 0.35,
    0,
    activePlayer.position.z * 0.35
  );

  camera.position.lerp(
    new THREE.Vector3(target.x, 43, target.z + 57),
    delta * 2
  );
  camera.lookAt(target);

  renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

loading.style.display = 'none';
animate();
      
