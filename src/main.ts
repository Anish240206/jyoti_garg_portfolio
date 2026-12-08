import './styles/main.css';
import * as THREE from 'three';
import { ARTWORKS, ArtworkPiece, TOUR_STOPS } from './data/collection';
import { buildMuseum, InteractableTarget } from './museum/buildMuseum';
import { MuseumController } from './museum/MuseumController';
import { GalleryAudio } from './museum/audio';
import { drawFloorPlan, FloorPlanPin } from './museum/floorPlan';

// -----------------------------------------------------------------------------
// 1. RENDERER, SCENE & CAMERA SETUP
// -----------------------------------------------------------------------------
const canvas = document.getElementById('museum-canvas') as HTMLCanvasElement;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 110);

const museum = buildMuseum(scene);
const controller = new MuseumController(camera, canvas, scene, museum.colliders, museum.interactables);
const audio = new GalleryAudio();

// -----------------------------------------------------------------------------
// 2. DOM REFERENCES
// -----------------------------------------------------------------------------
const welcomeOverlay = document.getElementById('welcome-overlay')!;
const hudTop = document.getElementById('hud-top')!;
const hudBottom = document.getElementById('hud-bottom')!;
const wingIndicator = document.getElementById('wing-indicator')!;
const reticle = document.getElementById('reticle')!;
const reticleLabel = document.getElementById('reticle-label')!;

const proximityBanner = document.getElementById('proximity-banner')!;
const proximityMedium = document.getElementById('proximity-medium')!;
const proximityTitle = document.getElementById('proximity-title')!;
const btnProximityInspect = document.getElementById('btn-proximity-inspect')!;

const tourStopIndexEl = document.getElementById('tour-stop-index')!;
const tourStopTitleEl = document.getElementById('tour-stop-title')!;
const btnAutoTour = document.getElementById('btn-autotour')!;
const autotourLabel = document.getElementById('autotour-label')!;

// Inspect modal
const inspectModal = document.getElementById('inspect-modal')!;
const modalImageStage = document.getElementById('modal-image-stage')!;
const modalMainImage = document.getElementById('modal-main-image') as HTMLImageElement;
const modalTriptychStrip = document.getElementById('modal-triptych-strip')!;
const modalWing = document.getElementById('modal-wing')!;
const modalNumber = document.getElementById('modal-number')!;
const modalTitle = document.getElementById('modal-title')!;
const modalMedium = document.getElementById('modal-medium')!;
const modalSize = document.getElementById('modal-size')!;
const modalConcept = document.getElementById('modal-concept')!;
const modalPoem = document.getElementById('modal-poem')!;

// Other modals
const artistModal = document.getElementById('artist-modal')!;
const mapModal = document.getElementById('map-modal')!;
const helpModal = document.getElementById('help-modal')!;
const floorPlanCanvas = document.getElementById('floorplan-canvas') as HTMLCanvasElement;

// Audio icons
const iconAudioOff = document.getElementById('icon-audio-off')!;
const iconAudioOn = document.getElementById('icon-audio-on')!;
const audioLabel = document.getElementById('audio-label')!;
const btnAudio = document.getElementById('btn-audio')!;

// Touch controls
const touchControls = document.getElementById('touch-controls')!;

// -----------------------------------------------------------------------------
// 3. STATE
// -----------------------------------------------------------------------------
let currentTourIndex = 0;
let autoTourActive = false;
let autoTourTimer: number | null = null;
let activeModalArt: ArtworkPiece | null = null;
let nearbyArt: ArtworkPiece | null = null;
let currentFloorPins: FloorPlanPin[] = [];

// -----------------------------------------------------------------------------
// 4. WELCOME & ENTRY FLOW
// -----------------------------------------------------------------------------
function enterMuseum(startGuidedTour: boolean) {
  welcomeOverlay.classList.add('hidden');
  hudTop.classList.remove('hidden');
  hudBottom.classList.remove('hidden');
  controller.enabled = true;

  if ('ontouchstart' in window || navigator.maxTouchPoints > 0) {
    touchControls.classList.remove('hidden');
  }

  if (startGuidedTour) {
    goToTourStop(1, true); // Start right at Artist Portrait -> Statement -> Gallery
    setAutoTour(true);
  } else {
    updateTourReadout(0);
    // Gentle forward welcome glide into the Atrium center
    controller.glideTo([0, 1.72, 8.8], [0, 1.85, 2.5]);
  }
}

document.getElementById('btn-enter-free')!.addEventListener('click', () => enterMuseum(false));
document.getElementById('btn-enter-tour')!.addEventListener('click', () => enterMuseum(true));

// -----------------------------------------------------------------------------
// 5. GUIDED TOUR & AUTO-TOUR
// -----------------------------------------------------------------------------
function updateTourReadout(idx: number) {
  currentTourIndex = idx;
  const stop = TOUR_STOPS[idx];
  if (stop.kind === 'atrium') {
    tourStopIndexEl.textContent = 'ATRIUM';
    tourStopTitleEl.textContent = stop.label;
  } else if (stop.kind === 'sanctuary') {
    tourStopIndexEl.textContent = 'FINALE';
    tourStopTitleEl.textContent = stop.label;
  } else {
    tourStopIndexEl.textContent = `EXHIBIT ${String(idx - 2).padStart(2, '0')} / ${ARTWORKS.length}`;
    tourStopTitleEl.textContent = stop.label.replace(/^\d+\s*\/\s*\d+\s*·\s*/, '');
  }
}

function goToTourStop(idx: number, fromAutoTour = false) {
  const wrapped = ((idx % TOUR_STOPS.length) + TOUR_STOPS.length) % TOUR_STOPS.length;
  updateTourReadout(wrapped);
  const stop = TOUR_STOPS[wrapped];

  if (!fromAutoTour && autoTourActive) {
    setAutoTour(false);
  }

  controller.glideTo(stop.camPos, stop.lookAt, () => {
    if (autoTourActive) {
      scheduleNextAutoStep();
    }
  });
}

function scheduleNextAutoStep() {
  clearAutoTimer();
  autoTourTimer = window.setTimeout(() => {
    if (!autoTourActive) return;
    const nextIdx = currentTourIndex + 1;
    if (nextIdx >= TOUR_STOPS.length) {
      setAutoTour(false);
      return;
    }
    goToTourStop(nextIdx, true);
  }, 4200);
}

function clearAutoTimer() {
  if (autoTourTimer !== null) {
    window.clearTimeout(autoTourTimer);
    autoTourTimer = null;
  }
}

function setAutoTour(active: boolean) {
  autoTourActive = active;
  btnAutoTour.classList.toggle('active', active);
  autotourLabel.textContent = active ? 'Touring…' : 'Auto Tour';
  if (active) {
    if (!controller.isGliding()) {
      scheduleNextAutoStep();
    }
  } else {
    clearAutoTimer();
  }
}

document.getElementById('btn-prev-stop')!.addEventListener('click', () => goToTourStop(currentTourIndex - 1));
document.getElementById('btn-next-stop')!.addEventListener('click', () => goToTourStop(currentTourIndex + 1));
btnAutoTour.addEventListener('click', () => setAutoTour(!autoTourActive));

document.getElementById('btn-current-stop')!.addEventListener('click', () => {
  const stop = TOUR_STOPS[currentTourIndex];
  if (stop.artworkId) {
    const art = ARTWORKS.find((a) => a.id === stop.artworkId);
    if (art) openInspectModal(art);
  } else {
    openArtistModal();
  }
});

// -----------------------------------------------------------------------------
// 6. INTERACTION HANDLING (RAYCAST CLICKS & HOVER)
// -----------------------------------------------------------------------------
controller.onHoverChange = (target: InteractableTarget | null) => {
  if (target && target.type !== 'floor') {
    reticle.classList.add('visible');
    reticleLabel.textContent = target.label;
  } else {
    reticle.classList.remove('visible');
  }
};

controller.onInteract = (target: InteractableTarget, hitPoint: THREE.Vector3) => {
  setAutoTour(false);

  if (target.type === 'floor') {
    const clampedX = THREE.MathUtils.clamp(hitPoint.x, -5.8, 5.8);
    const clampedZ = THREE.MathUtils.clamp(hitPoint.z, -56.8, 12.4);
    const dx = clampedX - camera.position.x;
    const dz = clampedZ - camera.position.z;
    const lookTarget: [number, number, number] =
      Math.hypot(dx, dz) > 0.3
        ? [clampedX + dx * 0.5, 1.72, clampedZ + dz * 0.5]
        : [clampedX - Math.sin(controller.yaw) * 4, 1.72, clampedZ - Math.cos(controller.yaw) * 4];
    controller.glideTo([clampedX, 1.72, clampedZ], lookTarget);
    return;
  }

  if (target.type === 'artist' || target.type === 'sanctuary') {
    openArtistModal();
    return;
  }

  if (target.type === 'artwork' && target.artworkId) {
    const art = ARTWORKS.find((a) => a.id === target.artworkId);
    if (!art) return;
    const tourIdx = TOUR_STOPS.findIndex((s) => s.artworkId === art.id);
    if (tourIdx >= 0) updateTourReadout(tourIdx);

    // Glide to ideal viewing spot and open the exhibition plaque modal
    controller.glideTo(
      [art.placement.viewX, 1.72, art.placement.viewZ],
      [art.placement.x, art.placement.y + (art.placement.lookOffsetY ?? 0), art.placement.z],
      () => openInspectModal(art)
    );
  }
};

// -----------------------------------------------------------------------------
// 7. MODALS (INSPECT ARTWORK, ARTIST BIO, FLOOR MAP, HELP)
// -----------------------------------------------------------------------------
function closeAllModals() {
  inspectModal.classList.add('hidden');
  artistModal.classList.add('hidden');
  mapModal.classList.add('hidden');
  helpModal.classList.add('hidden');
  modalImageStage.classList.remove('zoomed');
  activeModalArt = null;
  if (welcomeOverlay.classList.contains('hidden')) {
    controller.enabled = true;
  }
}

function openInspectModal(art: ArtworkPiece) {
  closeAllModals();
  setAutoTour(false);
  controller.enabled = false;
  activeModalArt = art;

  modalWing.textContent = art.wingLabel.toUpperCase();
  modalNumber.textContent = `${String(art.index).padStart(2, '0')} / ${ARTWORKS.length}`;
  modalTitle.textContent = art.displayTitle;
  modalMedium.textContent = art.medium;
  modalSize.textContent = art.size;
  modalConcept.textContent = art.concept;
  modalPoem.textContent = art.poem.join('\n');

  const setActiveImage = (idx: number) => {
    const imgObj = art.images[idx];
    modalMainImage.src = imgObj.src;
    modalMainImage.alt = imgObj.label ? `${art.title} — ${imgObj.label}` : art.title;
    modalImageStage.classList.remove('zoomed');
    Array.from(modalTriptychStrip.children).forEach((el, i) => {
      el.classList.toggle('active', i === idx);
    });
  };

  if (art.images.length > 1) {
    modalTriptychStrip.innerHTML = '';
    modalTriptychStrip.classList.remove('hidden');
    art.images.forEach((imgObj, i) => {
      const btn = document.createElement('button');
      btn.className = 'triptych-thumb';
      btn.innerHTML = `<img src="${imgObj.src}" alt="" /><span>${imgObj.label ?? `Panel ${i + 1}`}</span>`;
      btn.addEventListener('click', () => setActiveImage(i));
      modalTriptychStrip.appendChild(btn);
    });
    setActiveImage(1); // Center piece first
  } else {
    modalTriptychStrip.classList.add('hidden');
    modalTriptychStrip.innerHTML = '';
    setActiveImage(0);
  }

  inspectModal.classList.remove('hidden');
}

modalImageStage.addEventListener('click', () => {
  modalImageStage.classList.toggle('zoomed');
});

document.getElementById('btn-modal-prev')!.addEventListener('click', () => {
  if (!activeModalArt) return;
  const idx = ARTWORKS.findIndex((a) => a.id === activeModalArt!.id);
  const prev = ARTWORKS[(idx - 1 + ARTWORKS.length) % ARTWORKS.length];
  const tourIdx = TOUR_STOPS.findIndex((s) => s.artworkId === prev.id);
  if (tourIdx >= 0) updateTourReadout(tourIdx);
  controller.glideTo(
    [prev.placement.viewX, 1.72, prev.placement.viewZ],
    [prev.placement.x, prev.placement.y, prev.placement.z]
  );
  openInspectModal(prev);
});

document.getElementById('btn-modal-next')!.addEventListener('click', () => {
  if (!activeModalArt) return;
  const idx = ARTWORKS.findIndex((a) => a.id === activeModalArt!.id);
  const next = ARTWORKS[(idx + 1) % ARTWORKS.length];
  const tourIdx = TOUR_STOPS.findIndex((s) => s.artworkId === next.id);
  if (tourIdx >= 0) updateTourReadout(tourIdx);
  controller.glideTo(
    [next.placement.viewX, 1.72, next.placement.viewZ],
    [next.placement.x, next.placement.y, next.placement.z]
  );
  openInspectModal(next);
});

function openArtistModal() {
  closeAllModals();
  setAutoTour(false);
  controller.enabled = false;
  artistModal.classList.remove('hidden');
}

function openMapModal() {
  closeAllModals();
  setAutoTour(false);
  controller.enabled = false;
  currentFloorPins = drawFloorPlan(floorPlanCanvas, camera.position.x, camera.position.z, controller.yaw);
  mapModal.classList.remove('hidden');
}

function openHelpModal() {
  closeAllModals();
  controller.enabled = false;
  helpModal.classList.remove('hidden');
}

document.getElementById('btn-close-modal')!.addEventListener('click', closeAllModals);
document.getElementById('inspect-backdrop')!.addEventListener('click', closeAllModals);

document.getElementById('btn-artist-bio')!.addEventListener('click', openArtistModal);
document.getElementById('btn-close-artist')!.addEventListener('click', closeAllModals);
document.getElementById('artist-backdrop')!.addEventListener('click', closeAllModals);
document.getElementById('btn-walk-wing1')!.addEventListener('click', () => {
  closeAllModals();
  goToTourStop(3); // First artwork in Wing I
});

document.getElementById('btn-map')!.addEventListener('click', openMapModal);
document.getElementById('btn-close-map')!.addEventListener('click', closeAllModals);
document.getElementById('map-backdrop')!.addEventListener('click', closeAllModals);

document.getElementById('btn-help')!.addEventListener('click', openHelpModal);
document.getElementById('btn-close-help')!.addEventListener('click', closeAllModals);
document.getElementById('help-backdrop')!.addEventListener('click', closeAllModals);

btnProximityInspect.addEventListener('click', () => {
  if (nearbyArt) openInspectModal(nearbyArt);
});

floorPlanCanvas.addEventListener('click', (e) => {
  const rect = floorPlanCanvas.getBoundingClientRect();
  const scaleX = floorPlanCanvas.width / rect.width;
  const scaleY = floorPlanCanvas.height / rect.height;
  const cx = (e.clientX - rect.left) * scaleX;
  const cy = (e.clientY - rect.top) * scaleY;

  let best: FloorPlanPin | null = null;
  let bestDist = 26;
  for (const pin of currentFloorPins) {
    const d = Math.hypot(cx - pin.x, cy - pin.y);
    if (d < bestDist) {
      bestDist = d;
      best = pin;
    }
  }
  if (best) {
    closeAllModals();
    if (best.artworkId) {
      const idx = TOUR_STOPS.findIndex((s) => s.artworkId === best!.artworkId);
      if (idx >= 0) updateTourReadout(idx);
    } else if (best.id === 'atrium') {
      updateTourReadout(0);
    } else if (best.id === 'sanctuary') {
      updateTourReadout(TOUR_STOPS.length - 1);
    }
    controller.glideTo(best.worldPos, best.lookAt);
  }
});

// Audio toggle
btnAudio.addEventListener('click', () => {
  const on = audio.toggle();
  btnAudio.classList.toggle('active', on);
  iconAudioOff.classList.toggle('hidden', on);
  iconAudioOn.classList.toggle('hidden', !on);
  audioLabel.textContent = on ? 'Ambience On' : 'Sound Off';
});

// Touch pad bindings
document.querySelectorAll<HTMLButtonElement>('#touch-move-pad button').forEach((btn) => {
  const dir = btn.dataset.dir as 'forward' | 'backward' | 'left' | 'right';
  const start = (e: Event) => {
    e.preventDefault();
    controller.setTouchDirection(dir, true);
  };
  const end = (e: Event) => {
    e.preventDefault();
    controller.setTouchDirection(dir, false);
  };
  btn.addEventListener('pointerdown', start);
  btn.addEventListener('pointerup', end);
  btn.addEventListener('pointerleave', end);
  btn.addEventListener('pointercancel', end);
});

// Global keyboard shortcuts
window.addEventListener('keydown', (e) => {
  if (!welcomeOverlay.classList.contains('hidden')) return;

  if (e.key === 'Escape') {
    closeAllModals();
    return;
  }
  if (e.key === 'm' || e.key === 'M') {
    if (mapModal.classList.contains('hidden')) openMapModal();
    else closeAllModals();
    return;
  }
  if (e.key === '?') {
    if (helpModal.classList.contains('hidden')) openHelpModal();
    else closeAllModals();
    return;
  }
  if (e.key === ']' || (e.code === 'Space' && !activeModalArt && artistModal.classList.contains('hidden'))) {
    e.preventDefault();
    goToTourStop(currentTourIndex + 1);
  } else if (e.key === '[') {
    e.preventDefault();
    goToTourStop(currentTourIndex - 1);
  } else if ((e.key === 'e' || e.key === 'E') && nearbyArt && !activeModalArt) {
    openInspectModal(nearbyArt);
  }
});

// -----------------------------------------------------------------------------
// 8. WING INDICATOR & PROXIMITY DETECTION
// -----------------------------------------------------------------------------
function updateSpatialUI() {
  const z = camera.position.z;
  if (z > 0) {
    wingIndicator.textContent = 'Entrance Atrium · About the Artist';
  } else if (z > -24.5) {
    wingIndicator.textContent = 'Wing I · Pigment & Awakening (Acrylic & Oil)';
  } else if (z > -27.2) {
    wingIndicator.textContent = 'Grand Rotunda · Kurukshetra Centerpiece';
  } else if (z > -52.0) {
    wingIndicator.textContent = 'Wing II · Shadow & Soul (Charcoal & Pencil)';
  } else {
    wingIndicator.textContent = "Collector's Sanctuary · Connect";
  }

  // Check nearest artwork within 3.55 meters
  let closest: ArtworkPiece | null = null;
  let closestDist = 3.55;
  for (const art of ARTWORKS) {
    const d = Math.hypot(camera.position.x - art.placement.x, camera.position.z - art.placement.z);
    if (d < closestDist) {
      closestDist = d;
      closest = art;
    }
  }

  nearbyArt = closest;
  if (closest && !activeModalArt && welcomeOverlay.classList.contains('hidden')) {
    proximityMedium.textContent = `${closest.medium} · ${closest.size}`;
    proximityTitle.textContent = closest.title;
    proximityBanner.classList.remove('hidden');
  } else {
    proximityBanner.classList.add('hidden');
  }
}

// -----------------------------------------------------------------------------
// 9. RESIZE & ANIMATION LOOP
// -----------------------------------------------------------------------------
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

const clock = new THREE.Clock();
let introAngle = 0;

function animate() {
  requestAnimationFrame(animate);
  const dt = clock.getDelta();

  // Gentle cinematic breath while on welcome card
  if (!welcomeOverlay.classList.contains('hidden')) {
    introAngle += dt * 0.35;
    camera.position.set(Math.sin(introAngle) * 0.45, 1.78, 10.4 + Math.cos(introAngle) * 0.25);
    const look = controller.lookAtPoint(
      [camera.position.x, camera.position.y, camera.position.z],
      [0, 1.95, 2.0]
    );
    camera.rotation.y = look.yaw;
    camera.rotation.x = look.pitch;
  } else {
    controller.update(dt);
    updateSpatialUI();
  }

  renderer.render(scene, camera);
}

animate();
