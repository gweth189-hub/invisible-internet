import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import {
  CSS2DRenderer,
  CSS2DObject,
} from "three/addons/renderers/CSS2DRenderer.js";

const simulationEl = document.getElementById("simulation");
const container = document.getElementById("scene-container");
const startButton = document.getElementById("start-button");
const pauseButton = document.getElementById("pause-button");
const resetButton = document.getElementById("reset-button");
const stageTitle = document.getElementById("stage-title");
const stageDescription = document.getElementById("stage-description");

const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
  36,
  container.clientWidth / container.clientHeight,
  0.1,
  100,
);

camera.position.set(10.5, 9.2, 14.5);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  alpha: true,
});

renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.setSize(container.clientWidth, container.clientHeight);
renderer.setClearColor(0x000000, 0);
container.appendChild(renderer.domElement);

const labelRenderer = new CSS2DRenderer();
labelRenderer.setSize(container.clientWidth, container.clientHeight);
labelRenderer.domElement.className = "label-layer";
container.appendChild(labelRenderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.minDistance = 7;
controls.maxDistance = 24;
controls.target.set(0.6, 0.45, 0);
controls.update();

scene.add(new THREE.HemisphereLight(0xfffdf7, 0x52635b, 1.9));

const keyLight = new THREE.DirectionalLight(0xfff8eb, 1.85);
keyLight.position.set(6, 12, 8);
scene.add(keyLight);

const caseMaterial = new THREE.MeshStandardMaterial({
  color: 0xd8d0bf,
  roughness: 0.82,
});

const darkMaterial = new THREE.MeshStandardMaterial({
  color: 0x1f2a27,
  roughness: 0.68,
});

const screenMaterial = new THREE.MeshStandardMaterial({
  color: 0x14746f,
  emissive: 0x063b36,
  emissiveIntensity: 0.45,
  roughness: 0.35,
});

const inkEdgeMaterial = new THREE.LineBasicMaterial({
  color: 0x18211f,
  transparent: true,
  opacity: 0.48,
});

const cableIdleMaterial = new THREE.MeshStandardMaterial({
  color: 0x7a8780,
  roughness: 0.72,
});

const SIGNALS = {
  request: {
    hex: 0xd4542d,
    emissive: 0xa93f1f,
    css: "var(--accent)",
  },
  dns: {
    hex: 0xb87a00,
    emissive: 0x7a5000,
    css: "var(--signal-dns)",
  },
  fiber: {
    hex: 0x14746f,
    emissive: 0x063b36,
    css: "var(--signal-fiber)",
  },
};

const nodes = new Map();
const clickableMeshes = [];
const linkMeshes = new Map();

function linkKey(a, b) {
  return [a, b].sort().join("::");
}

function addNode(config) {
  const group = new THREE.Group();
  group.position.set(...config.position);
  scene.add(group);

  const ledMaterial = new THREE.MeshStandardMaterial({
    color: 0x525f5b,
    emissive: 0x000000,
    emissiveIntensity: 0,
  });

  const ringMaterial = new THREE.MeshBasicMaterial({
    color: 0x1f2a27,
    transparent: true,
    opacity: 0.22,
    side: THREE.DoubleSide,
  });

  const baseRing = new THREE.Mesh(
    new THREE.RingGeometry(0.66, 0.72, 32),
    ringMaterial,
  );

  baseRing.rotation.x = -Math.PI / 2;
  baseRing.position.y = 0.01;
  group.add(baseRing);

  const node = {
    ...config,
    group,
    ledMaterial,
    ringMaterial,
    baseRing,
    pulse: 0,
  };

  function track(mesh) {
    mesh.userData.node = node;
    group.add(mesh);
    clickableMeshes.push(mesh);
    return mesh;
  }

  function addBox(size, position, material, outline = true) {
    const geometry = new THREE.BoxGeometry(...size);
    const mesh = track(new THREE.Mesh(geometry, material));
    mesh.position.set(...position);

    if (outline) {
      const edges = new THREE.LineSegments(
        new THREE.EdgesGeometry(geometry),
        inkEdgeMaterial,
      );

      edges.position.copy(mesh.position);
      group.add(edges);
    }
  }

  if (config.type === "computer") {
    addBox([0.96, 0.64, 0.11], [0, 0.66, 0], darkMaterial);
    addBox([0.82, 0.48, 0.02], [0, 0.66, 0.068], screenMaterial, false);
    addBox([0.13, 0.22, 0.12], [0, 0.22, -0.02], caseMaterial);
    addBox([0.52, 0.05, 0.3], [0, 0.08, 0], darkMaterial);
    addBox([0.07, 0.03, 0.02], [0.34, 0.39, 0.068], ledMaterial, false);
  }

  if (config.type === "phone") {
    addBox([0.4, 0.76, 0.09], [0, 0.42, 0], darkMaterial);
    addBox([0.33, 0.58, 0.02], [0, 0.42, 0.056], screenMaterial, false);
    addBox([0.09, 0.02, 0.02], [0, 0.75, 0.056], ledMaterial, false);
  }

  if (config.type === "router") {
    addBox([0.92, 0.22, 0.58], [0, 0.15, 0], darkMaterial);
    addBox([0.84, 0.03, 0.5], [0, 0.275, 0], caseMaterial);

    for (const x of [-0.28, 0, 0.28]) {
      const antenna = track(
        new THREE.Mesh(
          new THREE.CylinderGeometry(0.022, 0.028, 0.5, 10),
          darkMaterial,
        ),
      );

      antenna.position.set(x, 0.52, -0.19);
    }

    for (const x of [-0.24, -0.08, 0.08, 0.24]) {
      addBox([0.065, 0.035, 0.02], [x, 0.16, 0.3], ledMaterial, false);
    }
  }

  if (config.type === "server") {
    addBox([0.76, 1.24, 0.62], [0, 0.62, 0], darkMaterial);

    for (const y of [0.24, 0.58, 0.92]) {
      addBox([0.6, 0.22, 0.03], [0, y, 0.32], caseMaterial);
      addBox([0.08, 0.035, 0.02], [0.2, y, 0.345], ledMaterial, false);
    }
  }

  const label = document.createElement("div");
  label.className = "node-label";
  label.textContent = config.label;

  const labelObject = new CSS2DObject(label);
  labelObject.position.set(0, config.type === "server" ? 1.48 : 1.18, 0);
  group.add(labelObject);

  nodes.set(config.id, node);
}

const networkNodes = [
  {
    id: "browser",
    label: "BROWSER",
    type: "computer",
    position: [-5, 0, 0],
    description: "Your browser creates a request when you visit a website.",
  },
  {
    id: "phone",
    label: "MOBILE DEVICE",
    type: "phone",
    position: [-4.3, 0, -2.8],
    description: "Mobile devices can connect through a wireless network.",
  },
  {
    id: "home",
    label: "HOME ROUTER",
    type: "router",
    position: [-2.7, 0, 0],
    description: "The router forwards traffic from your local network.",
  },
  {
    id: "isp",
    label: "ISP ROUTER",
    type: "router",
    position: [0, 0, 0],
    description:
      "Your internet provider carries traffic toward other networks.",
  },
  {
    id: "dns",
    label: "DNS SERVER",
    type: "server",
    position: [2, 0, -2.5],
    description: "DNS helps find the IP address associated with a domain.",
  },
  {
    id: "backbone",
    label: "BACKBONE ROUTER",
    type: "router",
    position: [2.5, 0, 2.2],
    description: "Large network routers forward traffic between networks.",
  },
  {
    id: "edge",
    label: "EDGE ROUTER",
    type: "router",
    position: [5, 0, 0],
    description: "An edge router connects a network to another network.",
  },
  {
    id: "server",
    label: "WEB SERVER",
    type: "server",
    position: [6.5, 0, 2.5],
    description: "The web server receives the request and prepares a response.",
  },
  {
    id: "cloud",
    label: "DATA CENTRE",
    type: "server",
    position: [5, 0, -2.8],
    description: "Data centres host servers and network services.",
  },
];

networkNodes.forEach(addNode);

function buildCableCurve(firstId, secondId) {
  const start = nodes.get(firstId).group.position.clone();
  const end = nodes.get(secondId).group.position.clone();

  start.y = 0.24;
  end.y = 0.24;

  const mid = start.clone().lerp(end, 0.5);
  const distance = start.distanceTo(end);

  mid.y = Math.max(0.05, 0.24 - distance * 0.045);

  return new THREE.QuadraticBezierCurve3(start, mid, end);
}

function connect(first, second) {
  const curve = buildCableCurve(first, second);

  const geometry = new THREE.TubeGeometry(curve, 24, 0.026, 8, false);

  const material = cableIdleMaterial.clone();
  const mesh = new THREE.Mesh(geometry, material);

  scene.add(mesh);

  linkMeshes.set(linkKey(first, second), {
    mesh,
    curve,
    material,
    from: first,
  });
}

const connections = [
  ["browser", "home"],
  ["phone", "home"],
  ["home", "isp"],
  ["isp", "dns"],
  ["isp", "backbone"],
  ["dns", "cloud"],
  ["backbone", "edge"],
  ["edge", "server"],
  ["backbone", "cloud"],
  ["cloud", "edge"],
];

connections.forEach(([first, second]) => connect(first, second));

const hops = [
  {
    from: "browser",
    to: "home",
    signal: "request",
    title: "Local gateway",
    description: "Your browser hands the request to your home router.",
  },
  {
    from: "home",
    to: "isp",
    signal: "request",
    title: "ISP handoff",
    description:
      "Your internet provider picks up the packet and checks where it belongs.",
  },
  {
    from: "isp",
    to: "dns",
    signal: "dns",
    title: "DNS lookup",
    description: "The resolver asks DNS which IP address owns the domain name.",
  },
  {
    from: "dns",
    to: "isp",
    signal: "dns",
    title: "IP resolved",
    description: "DNS returns the numeric address so routing can continue.",
  },
  {
    from: "isp",
    to: "backbone",
    signal: "request",
    title: "Core transit",
    description:
      "Packets cross high-capacity backbone routers toward the destination network.",
  },
  {
    from: "backbone",
    to: "edge",
    signal: "request",
    title: "Destination edge",
    description:
      "The remote network's edge router directs traffic into its rack.",
  },
  {
    from: "edge",
    to: "server",
    signal: "request",
    title: "Origin hit",
    description:
      "The web server reads the request and builds the page payload.",
  },
  {
    from: "server",
    to: "edge",
    signal: "fiber",
    title: "Response leaves server",
    description:
      "HTML, styles, and scripts head back out as ordered response packets.",
  },
  {
    from: "edge",
    to: "backbone",
    signal: "fiber",
    title: "Return transit",
    description:
      "Return packets travel across optical fiber links back toward your provider.",
  },
  {
    from: "backbone",
    to: "isp",
    signal: "fiber",
    title: "Provider ingress",
    description: "Your ISP routes the incoming stream down to your local loop.",
  },
  {
    from: "isp",
    to: "home",
    signal: "fiber",
    title: "Home delivery",
    description:
      "Your router forwards the response packets onto your local network.",
  },
  {
    from: "home",
    to: "browser",
    signal: "fiber",
    title: "Browser reassembly",
    description:
      "Your browser puts the packets back in order and paints the page.",
  },
];

const pulseMaterial = new THREE.MeshStandardMaterial({
  color: SIGNALS.request.hex,
  emissive: SIGNALS.request.emissive,
  emissiveIntensity: 0.9,
  roughness: 0.25,
});

const pulseBeads = [0.105, 0.078, 0.052].map((radius) => {
  const bead = new THREE.Mesh(
    new THREE.OctahedronGeometry(radius, 1),
    pulseMaterial,
  );

  bead.visible = false;
  scene.add(bead);

  return bead;
});

let hopIndex = 0;
let progress = 0;
let running = false;
let completed = false;
let activeCable = null;
let selectedNode = null;

function applySignal(key) {
  const signal = SIGNALS[key] || SIGNALS.request;

  pulseMaterial.color.setHex(signal.hex);
  pulseMaterial.emissive.setHex(signal.emissive);

  simulationEl.style.setProperty("--active-signal", signal.css);

  return signal;
}

function triggerNodePulse(id, key) {
  const node = nodes.get(id);
  const signal = SIGNALS[key] || SIGNALS.request;

  if (!node) return;

  node.pulse = 1;
  node.ledMaterial.color.setHex(signal.hex);
  node.ledMaterial.emissive.setHex(signal.emissive);
  node.ringMaterial.color.setHex(signal.hex);
}

function setActiveCable(hop) {
  if (activeCable) {
    activeCable.material.color.setHex(0x7a8780);
  }

  const link = linkMeshes.get(linkKey(hop.from, hop.to));

  if (link) {
    const signal = SIGNALS[hop.signal] || SIGNALS.request;
    link.material.color.setHex(signal.hex);
    activeCable = link;
  }
}

function sampleHop(hop, t, out) {
  const link = linkMeshes.get(linkKey(hop.from, hop.to));

  if (!link) return out;

  const forward = link.from === hop.from;
  const position = THREE.MathUtils.clamp(t, 0, 1);

  link.curve.getPoint(forward ? position : 1 - position, out);
  out.y += 0.08;

  return out;
}

function showStage(title, description, signalKey = "request") {
  stageTitle.textContent = title;
  stageDescription.textContent = description;
  applySignal(signalKey);
}

function resetSimulation() {
  running = false;
  completed = false;
  hopIndex = 0;
  progress = 0;
  selectedNode = null;

  if (activeCable) {
    activeCable.material.color.setHex(0x7a8780);
    activeCable = null;
  }

  pulseBeads.forEach((bead) => {
    bead.visible = false;
  });

  for (const node of nodes.values()) {
    node.pulse = 0;
    node.ledMaterial.emissiveIntensity = 0;
    node.ringMaterial.opacity = 0.22;
    node.baseRing.scale.set(1, 1, 1);
  }

  startButton.disabled = false;
  startButton.textContent = "Start Simulation";
  pauseButton.disabled = true;

  showStage(
    "Ready to trace",
    "Run the round-trip to watch DNS lookup, outbound routing, and the return response.",
    "request",
  );
}

startButton.addEventListener("click", () => {
  if (running) return;

  if (completed) resetSimulation();

  running = true;
  startButton.disabled = true;
  startButton.textContent = "Tracing...";
  pauseButton.disabled = false;

  const hop = hops[hopIndex];

  setActiveCable(hop);
  triggerNodePulse(hop.from, hop.signal);
  showStage(hop.title, hop.description, hop.signal);
});

pauseButton.addEventListener("click", () => {
  if (!running) return;

  running = false;
  startButton.disabled = false;
  startButton.textContent = "Resume Trace";
  pauseButton.disabled = true;

  showStage(
    "Trace paused",
    "Resume to finish following the packet back to your browser.",
    hops[hopIndex]?.signal ?? "request",
  );
});

resetButton.addEventListener("click", resetSimulation);

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

let downX = 0;
let downY = 0;

renderer.domElement.addEventListener("pointerdown", (event) => {
  downX = event.clientX;
  downY = event.clientY;
});

renderer.domElement.addEventListener("pointerup", (event) => {
  if (Math.hypot(event.clientX - downX, event.clientY - downY) > 5) return;

  const rect = renderer.domElement.getBoundingClientRect();

  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

  raycaster.setFromCamera(pointer, camera);

  const hits = raycaster.intersectObjects(clickableMeshes);

  if (hits.length) {
    const node = hits[0].object.userData.node;
    selectedNode = node;

    const key =
      node.id === "dns"
        ? "dns"
        : node.id === "server" || node.id === "cloud"
          ? "fiber"
          : "request";

    triggerNodePulse(node.id, key);
    showStage(node.label, node.description, key);
  }
});

window.addEventListener("resize", () => {
  const width = container.clientWidth;
  const height = container.clientHeight;

  if (!width || !height) return;

  camera.aspect = width / height;
  camera.updateProjectionMatrix();

  renderer.setSize(width, height);
  labelRenderer.setSize(width, height);
});

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const delta = Math.min(clock.getDelta(), 0.05);

  for (const node of nodes.values()) {
    node.pulse = Math.max(0, node.pulse - delta * 1.4);

    const isSelected = node === selectedNode;

    node.ledMaterial.emissiveIntensity = node.pulse * 1.3;

    node.ringMaterial.opacity = Math.max(
      isSelected ? 0.68 : 0.2,
      node.pulse * 0.85,
    );

    const scale = 1 + node.pulse * 0.22;
    node.baseRing.scale.set(scale, scale, 1);
  }

  if (running) {
    progress += delta * 0.92;

    if (progress >= 1) {
      const finishedHop = hops[hopIndex];

      triggerNodePulse(finishedHop.to, finishedHop.signal);

      progress = 0;
      hopIndex++;

      if (hopIndex >= hops.length) {
        running = false;
        completed = true;

        pulseBeads.forEach((bead) => {
          bead.visible = false;
        });

        if (activeCable) {
          activeCable.material.color.setHex(0x7a8780);
          activeCable = null;
        }

        startButton.disabled = false;
        startButton.textContent = "Replay Trace";
        pauseButton.disabled = true;

        showStage(
          "Round-trip complete",
          "The browser received and assembled the response. This is an educational route, not a live traceroute.",
          "fiber",
        );
      } else {
        const nextHop = hops[hopIndex];

        setActiveCable(nextHop);
        showStage(nextHop.title, nextHop.description, nextHop.signal);
      }
    }

    if (running) {
      const hop = hops[hopIndex];
      const eased = progress * progress * (3 - 2 * progress);

      pulseBeads.forEach((bead, index) => {
        bead.visible = true;

        sampleHop(hop, eased - index * 0.085, bead.position);

        bead.rotation.y += delta * 2.4;
      });
    }
  }

  controls.update();
  renderer.render(scene, camera);
  labelRenderer.render(scene, camera);
}

resetSimulation();
animate();
