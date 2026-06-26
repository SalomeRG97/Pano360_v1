// =======================
// CONTENEDORES
// =======================
const container = document.getElementById("viewer");
const hotspotContainer = document.getElementById("hotspots");

// =======================
// CONFIG CÁMARA
// =======================
let fov = 75;
const minFov = 30;
const maxFov = 100;

// =======================
// ESCENA
// =======================
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
  fov,
  container.clientWidth / container.clientHeight,
  0.1,
  1000,
);

camera.position.set(0, 0, 0);

// =======================
// RENDERER
// =======================
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(container.clientWidth, container.clientHeight);
container.appendChild(renderer.domElement);

renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;

// =======================
// ESFERA 360
// =======================
const geometry = new THREE.SphereGeometry(500, 60, 40);
geometry.scale(-1, 1, 1);

const texture = new THREE.TextureLoader().load("/assets/scene.jpg");
texture.colorSpace = THREE.SRGBColorSpace;

const material = new THREE.MeshBasicMaterial({ map: texture });
const sphere = new THREE.Mesh(geometry, material);
scene.add(sphere);

// =======================
// HOTSPOT DATA (ANTES DE USARLO)
// =======================
const hotspotData = [
  {
    id: "hs1",
    type: "info",
    position: new THREE.Vector3(200, 0, -200),
    title: "Sala principal",
    text: "Espacio amplio con iluminación natural",
    text: "Espacio amplio con iluminación natural",
  },
  {
    id: "hs2",
    type: "image",
    position: new THREE.Vector3(-150, 50, 300),
    title: "Cocina",
    image: "/assets/cocina-info.jpg",
  },
  {
    id: "hs3",
    type: "video",
    position: new THREE.Vector3(100, -50, -300),
    title: "Video del proyecto",
    video: "/assets/video.mp4",
  },
];

// =======================
// HOTSPOTS HTML
// =======================
const hotspots = [];

hotspotData.forEach((data) => {
  const el = document.createElement("div");

  // clase base (obligatoria)
  el.className = "hotspot";

  // 👇 AQUÍ VA ESTA LÍNEA
  if (data.type) {
    el.classList.add(`hotspot-${data.type}`);
  }

  el.title = data.title || "";

  el.addEventListener("click", () => {
    openModal(data);
  });

  hotspotContainer.appendChild(el);

  hotspots.push({
    element: el,
    position: data.position,
  });
});

// =======================
// CONTROLES MOUSE + ZOOM
// =======================
let isDragging = false;
let prevX = 0;
let prevY = 0;
let lon = 0;
let lat = 0;

container.addEventListener("mousedown", (e) => {
  isDragging = true;
  prevX = e.clientX;
  prevY = e.clientY;
});

window.addEventListener("mouseup", () => {
  isDragging = false;
});

window.addEventListener("mousemove", (e) => {
  if (!isDragging) return;

  lon += (prevX - e.clientX) * 0.1;
  lat += (e.clientY - prevY) * 0.1;

  lat = Math.max(-85, Math.min(85, lat));

  prevX = e.clientX;
  prevY = e.clientY;

  const phi = THREE.MathUtils.degToRad(90 - lat);
  const theta = THREE.MathUtils.degToRad(lon);

  const target = new THREE.Vector3(
    500 * Math.sin(phi) * Math.cos(theta),
    500 * Math.cos(phi),
    500 * Math.sin(phi) * Math.sin(theta),
  );

  camera.lookAt(target);
});

// Zoom
container.addEventListener(
  "wheel",
  (e) => {
    e.preventDefault();

    fov += e.deltaY * 0.05;
    fov = Math.max(minFov, Math.min(maxFov, fov));

    camera.fov = fov;
    camera.updateProjectionMatrix();
  },
  { passive: false },
);

// =======================
// HOTSPOTS UPDATE
// =======================
function updateHotspots() {
  hotspots.forEach((hs) => {
    const vector = hs.position.clone();
    vector.project(camera);

    const x = (vector.x * 0.5 + 0.5) * container.clientWidth;
    const y = (-vector.y * 0.5 + 0.5) * container.clientHeight;

    if (vector.z < 1) {
      hs.element.style.display = "block";
      hs.element.style.left = `${x}px`;
      hs.element.style.top = `${y}px`;
    } else {
      hs.element.style.display = "none";
    }
  });
}

// =======================
// RESIZE
// =======================
window.addEventListener("resize", () => {
  camera.aspect = container.clientWidth / container.clientHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(container.clientWidth, container.clientHeight);
});

// =======================
// LOOP
// =======================
function animate() {
  requestAnimationFrame(animate);
  updateHotspots();
  renderer.render(scene, camera);
}

animate();

const modal = document.getElementById("modal");
const modalTitle = document.getElementById("modalTitle");
const modalText = document.getElementById("modalText");
const modalImage = document.getElementById("modalImage");
const modalVideo = document.getElementById("modalVideo");
const closeModal = document.getElementById("closeModal");

function openModal(data) {
  modal.classList.remove("hidden");

  modalTitle.textContent = data.title || "";
  modalText.textContent = data.text || "";

  // Reset
  modalImage.style.display = "none";
  modalVideo.style.display = "none";
  modalVideo.pause();

  if (data.image) {
    modalImage.src = data.image;
    modalImage.style.display = "block";
  }

  if (data.video) {
    modalVideo.src = data.video;
    modalVideo.style.display = "block";
  }
}

closeModal.addEventListener("click", () => {
  modal.classList.add("hidden");
  modalVideo.pause();
});
