import * as THREE from 'three';
import { ARTIST_INFO, ARTWORKS, ArtworkPiece } from '../data/collection';
import {
  createArtistIntroCardTexture,
  createArtistStatementTexture,
  createHeaderSignTexture,
  createPlaqueTexture,
  createPlasterWallTexture,
  createRunnerTexture,
  createSanctuaryPanelTexture,
  createTravertineTextures,
} from './textures';

export interface ColliderBox {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface InteractableTarget {
  type: 'artwork' | 'artist' | 'sanctuary' | 'floor';
  artworkId?: string;
  label: string;
}

export interface BuiltMuseum {
  interactables: THREE.Object3D[];
  floorMesh: THREE.Mesh;
  colliders: ColliderBox[];
  artworkGroups: Map<string, THREE.Group>;
  dispose: () => void;
}

export function buildMuseum(scene: THREE.Scene): BuiltMuseum {
  const interactables: THREE.Object3D[] = [];
  const colliders: ColliderBox[] = [];
  const artworkGroups = new Map<string, THREE.Group>();
  const disposables: { dispose: () => void }[] = [];

  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  // Atmospheric museum background & soft depth fog
  scene.background = new THREE.Color('#141215');
  scene.fog = new THREE.FogExp2('#161417', 0.0115);

  const textureLoader = new THREE.TextureLoader();
  const loadPhotoTexture = (url: string): THREE.Texture => {
    const tex = track(textureLoader.load(url));
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
  };

  // ---------------------------------------------------------------------------
  // 1. SHARED MATERIALS
  // ---------------------------------------------------------------------------
  const { map: floorMap, roughnessMap: floorRough } = createTravertineTextures();
  track(floorMap);
  track(floorRough);

  const floorMat = track(
    new THREE.MeshStandardMaterial({
      map: floorMap,
      roughnessMap: floorRough,
      roughness: 0.48,
      metalness: 0.04,
    })
  );

  const runnerTex = track(createRunnerTexture());
  const runnerMat = track(
    new THREE.MeshStandardMaterial({
      map: runnerTex,
      roughness: 0.92,
      metalness: 0.02,
    })
  );

  const wing1WallTex = track(createPlasterWallTexture('#ede6da', 10, 2));
  const wing1WallMat = track(
    new THREE.MeshStandardMaterial({
      map: wing1WallTex,
      roughness: 0.88,
      metalness: 0.02,
    })
  );

  const wing2WallTex = track(createPlasterWallTexture('#dcd6cc', 10, 2));
  const wing2WallMat = track(
    new THREE.MeshStandardMaterial({
      map: wing2WallTex,
      roughness: 0.88,
      metalness: 0.03,
    })
  );

  const darkTrimMat = track(
    new THREE.MeshStandardMaterial({
      color: '#222125',
      roughness: 0.55,
      metalness: 0.15,
    })
  );

  const crimsonTrimMat = track(
    new THREE.MeshStandardMaterial({
      color: '#7e1919',
      roughness: 0.45,
      metalness: 0.12,
    })
  );

  const brassMat = track(
    new THREE.MeshStandardMaterial({
      color: '#c7a261',
      roughness: 0.3,
      metalness: 0.82,
    })
  );

  const ceilingMat = track(
    new THREE.MeshStandardMaterial({
      color: '#242226',
      roughness: 0.85,
      metalness: 0.05,
    })
  );

  const skylightMat = track(
    new THREE.MeshStandardMaterial({
      color: '#fff6e8',
      emissive: new THREE.Color('#ffeed6'),
      emissiveIntensity: 0.85,
      roughness: 0.3,
    })
  );

  // ---------------------------------------------------------------------------
  // 2. LIGHTING RIG (Balanced warm gallery light + zero shader overflow)
  // ---------------------------------------------------------------------------
  const hemiLight = new THREE.HemisphereLight('#fff5e6', '#584b3e', 1.15);
  scene.add(hemiLight);

  const dirLight = new THREE.DirectionalLight('#fff2df', 0.68);
  dirLight.position.set(4, 10, 8);
  scene.add(dirLight);

  // Evenly spaced warm gallery overhead lights down the Atrium & Promenade
  const ceilingLightZ = [8.5, 2.0, -6.0, -13.0, -20.0, -25.0, -34.0, -41.0, -48.0, -55.0];
  ceilingLightZ.forEach((zPos, idx) => {
    const isWing2 = zPos < -27;
    const isHero = zPos === -25.0;
    const pLight = new THREE.PointLight(
      isWing2 ? '#fff4e4' : '#ffefd8',
      isHero ? 15 : isWing2 ? 10.5 : 11.5,
      16,
      1.6
    );
    pLight.position.set(idx % 2 === 0 ? -0.4 : 0.4, 4.35, zPos);
    scene.add(pLight);
  });

  // ---------------------------------------------------------------------------
  // 3. FLOOR & RUNNER CARPET
  // ---------------------------------------------------------------------------
  const floorGeo = track(new THREE.PlaneGeometry(15, 75));
  const floorMesh = new THREE.Mesh(floorGeo, floorMat);
  floorMesh.rotation.x = -Math.PI / 2;
  floorMesh.position.set(0, 0, -23.5);
  floorMesh.userData.interactable = {
    type: 'floor',
    label: 'Walk Here',
  } satisfies InteractableTarget;
  scene.add(floorMesh);
  interactables.push(floorMesh);

  // Carpet runner split cleanly before/after the center partition
  const runner1Geo = track(new THREE.PlaneGeometry(2.15, 36.5));
  const runner1 = new THREE.Mesh(runner1Geo, runnerMat);
  runner1.rotation.x = -Math.PI / 2;
  runner1.position.set(0, 0.005, -6.2);
  scene.add(runner1);

  const runner2Geo = track(new THREE.PlaneGeometry(2.15, 26.5));
  const runner2 = new THREE.Mesh(runner2Geo, runnerMat);
  runner2.rotation.x = -Math.PI / 2;
  runner2.position.set(0, 0.005, -42.5);
  scene.add(runner2);

  // ---------------------------------------------------------------------------
  // 4. WALLS, CEILING, PORTALS & ARCHITECTURAL RHYTHM
  // ---------------------------------------------------------------------------
  const addWall = (
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
    mat: THREE.Material,
    rotY = 0,
    addCollider = true
  ) => {
    const geo = track(new THREE.BoxGeometry(w, h, d));
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    mesh.rotation.y = rotY;
    scene.add(mesh);

    // Architectural baseboard & subtle crimson reveal line
    const baseGeo = track(new THREE.BoxGeometry(w + 0.02, 0.22, d + 0.03));
    const base = new THREE.Mesh(baseGeo, darkTrimMat);
    base.position.set(x, 0.11, z);
    base.rotation.y = rotY;
    scene.add(base);

    const trimGeo = track(new THREE.BoxGeometry(w + 0.025, 0.035, d + 0.035));
    const trim = new THREE.Mesh(trimGeo, crimsonTrimMat);
    trim.position.set(x, 0.235, z);
    trim.rotation.y = rotY;
    scene.add(trim);

    if (addCollider && Math.abs(rotY) < 0.01) {
      colliders.push({
        minX: x - w / 2 - 0.38,
        maxX: x + w / 2 + 0.38,
        minZ: z - d / 2 - 0.38,
        maxZ: z + d / 2 + 0.38,
      });
    }
    return mesh;
  };

  // Entrance Atrium Enclosure (Z = +13.5 back wall, side walls at X = ±6.8)
  addWall(14.0, 5.4, 0.4, 0, 2.7, 13.5, wing1WallMat);
  addWall(0.4, 5.4, 14.0, -6.8, 2.7, 6.7, wing1WallMat);
  addWall(0.4, 5.4, 14.0, 6.8, 2.7, 6.7, wing1WallMat);

  // Atrium Transition Wing Walls narrowing cleanly from ±6.8 to ±5.2 at Z = 0
  addWall(2.1, 5.4, 0.4, -5.85, 2.7, -0.1, wing1WallMat);
  addWall(2.1, 5.4, 0.4, 5.85, 2.7, -0.1, wing1WallMat);

  // Grand Wing I Side Walls (Z = 0 to Z = -27)
  addWall(0.4, 5.0, 27.5, -5.3, 2.5, -13.7, wing1WallMat);
  addWall(0.4, 5.0, 27.5, 5.3, 2.5, -13.7, wing1WallMat);

  // Grand Wing II Side Walls (Z = -27 to Z = -58)
  addWall(0.4, 5.0, 31.5, -5.3, 2.5, -42.7, wing2WallMat);
  addWall(0.4, 5.0, 31.5, 5.3, 2.5, -42.7, wing2WallMat);

  // Far End Wall (Collector's Sanctuary at Z = -58.2)
  addWall(11.0, 5.0, 0.4, 0, 2.5, -58.2, wing2WallMat);

  // Atrium Portal Header Archway at Z = -0.1
  const archLintelGeo = track(new THREE.BoxGeometry(10.6, 1.05, 0.48));
  const archLintel = new THREE.Mesh(archLintelGeo, darkTrimMat);
  archLintel.position.set(0, 4.65, -0.1);
  scene.add(archLintel);

  const portalSignTex = track(createHeaderSignTexture('MAIN EXHIBITION HALL', 'Wing I · Pigment & Awakening'));
  const portalSignMat = track(new THREE.MeshBasicMaterial({ map: portalSignTex }));
  const portalSign = new THREE.Mesh(track(new THREE.PlaneGeometry(4.4, 0.88)), portalSignMat);
  portalSign.position.set(0, 4.65, 0.155);
  scene.add(portalSign);

  // Sculptural Crimson & Charcoal Columns framing the Atrium Entrance Portal (nod to portfolio chevron)
  [-3.85, 3.85].forEach((px) => {
    const pilaster = new THREE.Mesh(track(new THREE.BoxGeometry(0.42, 5.0, 0.52)), darkTrimMat);
    pilaster.position.set(px, 2.5, -0.1);
    scene.add(pilaster);

    const accent = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 5.0, 0.55)), crimsonTrimMat);
    accent.position.set(px + (px < 0 ? 0.22 : -0.22), 2.5, -0.1);
    scene.add(accent);

    colliders.push({
      minX: px - 0.55,
      maxX: px + 0.55,
      minZ: -0.65,
      maxZ: 0.45,
    });
  });

  // Grand Center Partition Wall at Z = -26.45 (Separates Wing I from Wing II; hosts Kurukshetra)
  addWall(4.7, 4.55, 0.56, 0, 2.275, -26.45, wing1WallMat);
  // Brass trim on edges of the partition
  [-2.36, 2.36].forEach((ex) => {
    const edge = new THREE.Mesh(track(new THREE.BoxGeometry(0.05, 4.55, 0.59)), brassMat);
    edge.position.set(ex, 2.275, -26.45);
    scene.add(edge);
  });

  // Wing II Sign on back of Center Partition (facing -Z into Wing II)
  const wing2SignTex = track(createHeaderSignTexture('CURATED MONOCHROME GALLERY', 'Wing II · Shadow & Soul'));
  const wing2SignMat = track(new THREE.MeshBasicMaterial({ map: wing2SignTex }));
  const wing2Sign = new THREE.Mesh(track(new THREE.PlaneGeometry(3.8, 0.78)), wing2SignMat);
  wing2Sign.position.set(0, 2.5, -26.74);
  wing2Sign.rotation.y = Math.PI;
  scene.add(wing2Sign);

  // Architectural dividing pilasters along the gallery bays
  const bayZ = [-2.5, -9.5, -16.5, -23.5, -30.5, -37.5, -44.5, -51.5];
  bayZ.forEach((z) => {
    [-5.06, 5.06].forEach((x) => {
      const pier = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 5.0, 0.36)), darkTrimMat);
      pier.position.set(x, 2.5, z);
      scene.add(pier);
    });

    // Overhead coffered ceiling beam
    const beam = new THREE.Mesh(track(new THREE.BoxGeometry(10.6, 0.28, 0.36)), ceilingMat);
    beam.position.set(0, 4.86, z);
    scene.add(beam);
  });

  // Gallery Ceiling + Skylight Diffuser Spine
  const leftCeil = new THREE.Mesh(track(new THREE.PlaneGeometry(5.6, 73)), ceilingMat);
  leftCeil.rotation.x = Math.PI / 2;
  leftCeil.position.set(-4.1, 5.0, -23);
  scene.add(leftCeil);

  const rightCeil = new THREE.Mesh(track(new THREE.PlaneGeometry(5.6, 73)), ceilingMat);
  rightCeil.rotation.x = Math.PI / 2;
  rightCeil.position.set(4.1, 5.0, -23);
  scene.add(rightCeil);

  const skylight = new THREE.Mesh(track(new THREE.PlaneGeometry(2.6, 73)), skylightMat);
  skylight.rotation.x = Math.PI / 2;
  skylight.position.set(0, 5.12, -23);
  scene.add(skylight);

  // Track lighting rails running down both sides
  [-3.25, 3.25].forEach((rx) => {
    const rail = new THREE.Mesh(track(new THREE.BoxGeometry(0.06, 0.06, 56)), darkTrimMat);
    rail.position.set(rx, 4.65, -28);
    scene.add(rail);
  });

  // ---------------------------------------------------------------------------
  // 5. ENTRANCE ATRIUM: ARTIST PORTRAIT MONUMENT & STATEMENT MURAL
  // ---------------------------------------------------------------------------
  // Left angled exhibition partition (Portrait + Intro Card)
  const leftWingGroup = new THREE.Group();
  leftWingGroup.position.set(-3.45, 0, 5.6);
  leftWingGroup.rotation.y = 0.44;
  scene.add(leftWingGroup);

  const partitionMat = wing1WallMat;
  const wingWallGeo = track(new THREE.BoxGeometry(3.2, 4.2, 0.32));
  const leftPartition = new THREE.Mesh(wingWallGeo, partitionMat);
  leftPartition.position.set(0, 2.1, 0);
  leftWingGroup.add(leftPartition);

  const leftBase = new THREE.Mesh(track(new THREE.BoxGeometry(3.24, 0.22, 0.36)), darkTrimMat);
  leftBase.position.set(0, 0.11, 0);
  leftWingGroup.add(leftBase);

  const leftCrimson = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 4.2, 0.34)), crimsonTrimMat);
  leftCrimson.position.set(-1.55, 2.1, 0);
  leftWingGroup.add(leftCrimson);

  // Portrait frame on left wing
  const portraitTex = loadPhotoTexture(ARTIST_INFO.portrait);
  const portraitFrame = buildFramedCanvas(
    portraitTex,
    1.18,
    1.36,
    'heritage-gold',
    track
  );
  portraitFrame.position.set(0, 2.68, 0.17);
  portraitFrame.traverse((c) => {
    c.userData.interactable = {
      type: 'artist',
      label: 'Read Artist Biography',
    } satisfies InteractableTarget;
    interactables.push(c);
  });
  leftWingGroup.add(portraitFrame);

  // Intro title plaque below portrait
  const introCardTex = track(createArtistIntroCardTexture());
  const introCard = new THREE.Mesh(
    track(new THREE.PlaneGeometry(2.15, 0.88)),
    track(new THREE.MeshStandardMaterial({ map: introCardTex, roughness: 0.4, emissive: '#ffffff', emissiveMap: introCardTex, emissiveIntensity: 0.16 }))
  );
  introCard.position.set(0, 1.18, 0.175);
  introCard.userData.interactable = {
    type: 'artist',
    label: 'About Jyoti Garg',
  } satisfies InteractableTarget;
  leftWingGroup.add(introCard);
  interactables.push(introCard);

  colliders.push({ minX: -5.1, maxX: -1.8, minZ: 4.3, maxZ: 6.9 });

  // Right angled exhibition partition (Artist Statement Mural)
  const rightWingGroup = new THREE.Group();
  rightWingGroup.position.set(3.45, 0, 5.6);
  rightWingGroup.rotation.y = -0.44;
  scene.add(rightWingGroup);

  const rightPartition = new THREE.Mesh(track(new THREE.BoxGeometry(3.5, 4.2, 0.32)), partitionMat);
  rightPartition.position.set(0, 2.1, 0);
  rightWingGroup.add(rightPartition);

  const rightBase = new THREE.Mesh(track(new THREE.BoxGeometry(3.54, 0.22, 0.36)), darkTrimMat);
  rightBase.position.set(0, 0.11, 0);
  rightWingGroup.add(rightBase);

  const rightCrimson = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 4.2, 0.34)), crimsonTrimMat);
  rightCrimson.position.set(1.7, 2.1, 0);
  rightWingGroup.add(rightCrimson);

  const statementTex = track(createArtistStatementTexture());
  const statementFrame = buildFramedCanvas(
    statementTex,
    2.75,
    2.16,
    'walnut-gold',
    track,
    0.15
  );
  statementFrame.position.set(0, 2.15, 0.17);
  statementFrame.traverse((c) => {
    c.userData.interactable = {
      type: 'artist',
      label: 'Read Artist Statement',
    } satisfies InteractableTarget;
    interactables.push(c);
  });
  rightWingGroup.add(statementFrame);

  colliders.push({ minX: 1.8, maxX: 5.1, minZ: 4.3, maxZ: 6.9 });

  // ---------------------------------------------------------------------------
  // 6. GALLERY BENCHES
  // ---------------------------------------------------------------------------
  const addBench = (x: number, z: number, rotY = 0) => {
    const bench = new THREE.Group();
    bench.position.set(x, 0, z);
    bench.rotation.y = rotY;

    const cushionMat = track(
      new THREE.MeshStandardMaterial({ color: '#2b282b', roughness: 0.72, metalness: 0.08 })
    );
    const woodMat = track(
      new THREE.MeshStandardMaterial({ color: '#3b281c', roughness: 0.45, metalness: 0.1 })
    );

    const seat = new THREE.Mesh(track(new THREE.BoxGeometry(2.1, 0.12, 0.72)), cushionMat);
    seat.position.y = 0.48;
    bench.add(seat);

    const frame = new THREE.Mesh(track(new THREE.BoxGeometry(2.14, 0.06, 0.76)), woodMat);
    frame.position.y = 0.39;
    bench.add(frame);

    [-0.85, 0.85].forEach((lx) => {
      const leg = new THREE.Mesh(track(new THREE.BoxGeometry(0.1, 0.38, 0.64)), brassMat);
      leg.position.set(lx, 0.19, 0);
      bench.add(leg);
    });

    scene.add(bench);

    const halfW = rotY === 0 ? 1.25 : 0.6;
    const halfD = rotY === 0 ? 0.6 : 1.25;
    colliders.push({
      minX: x - halfW,
      maxX: x + halfW,
      minZ: z - halfD,
      maxZ: z + halfD,
    });
  };

  addBench(0, -9.5);
  addBench(0, -21.0);
  addBench(0, -37.5);
  addBench(0, -53.8);

  // ---------------------------------------------------------------------------
  // 7. HANG ALL 13 CURATED EXHIBITS (15 FRAMED CANVASES) + PLAQUES + SPOTLIGHTS
  // ---------------------------------------------------------------------------
  for (const art of ARTWORKS) {
    const exhibitGroup = new THREE.Group();
    exhibitGroup.position.set(art.placement.x, art.placement.y, art.placement.z);
    exhibitGroup.rotation.y = art.placement.rotY;
    scene.add(exhibitGroup);
    artworkGroups.set(art.id, exhibitGroup);

    const interactTag: InteractableTarget = {
      type: 'artwork',
      artworkId: art.id,
      label: `${art.title} — Inspect`,
    };

    if (art.images.length === 1) {
      const imgSpec = art.images[0];
      const w = imgSpec.scaleHeight * imgSpec.aspect;
      const h = imgSpec.scaleHeight;
      const tex = loadPhotoTexture(imgSpec.src);
      const framed = buildFramedCanvas(tex, w, h, art.frameStyle, track, 0.12);
      framed.traverse((child) => {
        child.userData.interactable = interactTag;
        interactables.push(child);
      });
      exhibitGroup.add(framed);

      // Wall plaque mounted neatly beside or beneath Kurukshetra
      const plaqueTex = track(createPlaqueTexture(art));
      const plaqueMesh = buildPlaqueMesh(plaqueTex, brassMat, track);
      if (art.wing === 'centerpiece') {
        plaqueMesh.position.set(w / 2 + 0.55, -0.58, 0.02);
      } else {
        plaqueMesh.position.set(w / 2 + 0.48, -0.35, 0.02);
      }
      plaqueMesh.traverse((child) => {
        child.userData.interactable = interactTag;
        interactables.push(child);
      });
      exhibitGroup.add(plaqueMesh);

      addSpotlightFixture(exhibitGroup, 0, 2.48 - (art.placement.y - 2.05), 1.35, track, brassMat, darkTrimMat);
    } else {
      // Triptych salon cluster for "Whispers of the Winged"
      const offsets = [
        { x: -1.16, y: 0.22 },
        { x: 0.0, y: 0.04 },
        { x: 1.16, y: 0.22 },
      ];
      art.images.forEach((imgSpec, idx) => {
        const w = imgSpec.scaleHeight * imgSpec.aspect;
        const h = imgSpec.scaleHeight;
        const tex = loadPhotoTexture(imgSpec.src);
        const framed = buildFramedCanvas(tex, w, h, art.frameStyle, track, 0.12);
        framed.position.set(offsets[idx].x, offsets[idx].y, 0);
        framed.traverse((child) => {
          child.userData.interactable = interactTag;
          interactables.push(child);
        });
        exhibitGroup.add(framed);
      });

      const plaqueTex = track(createPlaqueTexture(art));
      const plaqueMesh = buildPlaqueMesh(plaqueTex, brassMat, track);
      plaqueMesh.position.set(0, -0.95, 0.02);
      plaqueMesh.traverse((child) => {
        child.userData.interactable = interactTag;
        interactables.push(child);
      });
      exhibitGroup.add(plaqueMesh);

      addSpotlightFixture(exhibitGroup, -0.8, 2.45, 1.35, track, brassMat, darkTrimMat);
      addSpotlightFixture(exhibitGroup, 0.8, 2.45, 1.35, track, brassMat, darkTrimMat);
    }
  }

  // ---------------------------------------------------------------------------
  // 8. COLLECTOR'S SANCTUARY PANEL (Z = -57.95)
  // ---------------------------------------------------------------------------
  const sanctuaryGroup = new THREE.Group();
  sanctuaryGroup.position.set(0, 2.1, -57.95);
  scene.add(sanctuaryGroup);

  const sanctuaryMat = track(
    new THREE.MeshStandardMaterial({
      color: '#ffffff',
      roughness: 0.42,
      emissive: '#ffffff',
      emissiveIntensity: 0.14,
    })
  );
  const initialSanctuaryTex = track(createSanctuaryPanelTexture());
  sanctuaryMat.map = initialSanctuaryTex;
  sanctuaryMat.emissiveMap = initialSanctuaryTex;

  // Load QR code image and refresh the Sanctuary panel texture cleanly once loaded
  const qrImg = new Image();
  qrImg.onload = () => {
    const updatedTex = track(createSanctuaryPanelTexture(qrImg));
    sanctuaryMat.map = updatedTex;
    sanctuaryMat.emissiveMap = updatedTex;
    sanctuaryMat.needsUpdate = true;
  };
  qrImg.src = ARTIST_INFO.qrCode;

  const sanctuaryFrame = buildFramedMeshWithMat(sanctuaryMat, 3.6, 2.36, 'heritage-gold', track);
  sanctuaryFrame.traverse((c) => {
    c.userData.interactable = {
      type: 'sanctuary',
      label: 'Artist Contact & Instagram',
    } satisfies InteractableTarget;
    interactables.push(c);
  });
  sanctuaryGroup.add(sanctuaryFrame);

  return {
    interactables,
    floorMesh,
    colliders,
    artworkGroups,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}

function getFrameColors(style: ArtworkPiece['frameStyle']) {
  if (style === 'heritage-gold') {
    return { outer: '#2c1f14', inner: '#d1ac63' };
  }
  if (style === 'ebony-silver') {
    return { outer: '#18181b', inner: '#a5aab2' };
  }
  return { outer: '#2f1e14', inner: '#c7a261' };
}

function buildFramedCanvas(
  tex: THREE.Texture,
  width: number,
  height: number,
  style: ArtworkPiece['frameStyle'],
  track: <T extends { dispose: () => void }>(item: T) => T,
  emissiveBoost = 0.1
): THREE.Group {
  const mat = track(
    new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.56,
      metalness: 0.02,
      emissive: new THREE.Color('#ffffff'),
      emissiveMap: tex,
      emissiveIntensity: emissiveBoost,
    })
  );
  return buildFramedMeshWithMat(mat, width, height, style, track);
}

function buildFramedMeshWithMat(
  canvasMat: THREE.Material,
  width: number,
  height: number,
  style: ArtworkPiece['frameStyle'],
  track: <T extends { dispose: () => void }>(item: T) => T
): THREE.Group {
  const group = new THREE.Group();
  const colors = getFrameColors(style);

  const outerMat = track(
    new THREE.MeshStandardMaterial({ color: colors.outer, roughness: 0.42, metalness: 0.16 })
  );
  const innerMat = track(
    new THREE.MeshStandardMaterial({ color: colors.inner, roughness: 0.3, metalness: 0.78 })
  );

  // Canvas backing & face
  const canvasPlane = new THREE.Mesh(track(new THREE.PlaneGeometry(width, height)), canvasMat);
  canvasPlane.position.z = 0.032;
  group.add(canvasPlane);

  const backBoard = new THREE.Mesh(
    track(new THREE.BoxGeometry(width + 0.06, height + 0.06, 0.028)),
    outerMat
  );
  backBoard.position.z = 0.014;
  group.add(backBoard);

  // Outer 4 frame rails
  const border = 0.068;
  const depth = 0.075;
  const topBottomGeo = track(new THREE.BoxGeometry(width + border * 2, border, depth));
  const leftRightGeo = track(new THREE.BoxGeometry(border, height, depth));

  const top = new THREE.Mesh(topBottomGeo, outerMat);
  top.position.set(0, height / 2 + border / 2, depth / 2);
  const bottom = new THREE.Mesh(topBottomGeo, outerMat);
  bottom.position.set(0, -height / 2 - border / 2, depth / 2);
  const left = new THREE.Mesh(leftRightGeo, outerMat);
  left.position.set(-width / 2 - border / 2, 0, depth / 2);
  const right = new THREE.Mesh(leftRightGeo, outerMat);
  right.position.set(width / 2 + border / 2, 0, depth / 2);
  group.add(top, bottom, left, right);

  // Metallic inner fillet lip
  const fillet = 0.016;
  const fDepth = 0.048;
  const fTB = track(new THREE.BoxGeometry(width + fillet * 2, fillet, fDepth));
  const fLR = track(new THREE.BoxGeometry(fillet, height, fDepth));

  const ft = new THREE.Mesh(fTB, innerMat);
  ft.position.set(0, height / 2 + fillet / 2, fDepth / 2);
  const fb = new THREE.Mesh(fTB, innerMat);
  fb.position.set(0, -height / 2 - fillet / 2, fDepth / 2);
  const fl = new THREE.Mesh(fLR, innerMat);
  fl.position.set(-width / 2 - fillet / 2, 0, fDepth / 2);
  const fr = new THREE.Mesh(fLR, innerMat);
  fr.position.set(width / 2 + fillet / 2, 0, fDepth / 2);
  group.add(ft, fb, fl, fr);

  return group;
}

function buildPlaqueMesh(
  tex: THREE.Texture,
  brassMat: THREE.Material,
  track: <T extends { dispose: () => void }>(item: T) => T
): THREE.Group {
  const g = new THREE.Group();
  const w = 0.54;
  const h = 0.355;

  const backing = new THREE.Mesh(track(new THREE.BoxGeometry(w + 0.03, h + 0.03, 0.018)), brassMat);
  g.add(backing);

  const faceMat = track(
    new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.45,
      emissive: new THREE.Color('#ffffff'),
      emissiveMap: tex,
      emissiveIntensity: 0.14,
    })
  );
  const face = new THREE.Mesh(track(new THREE.PlaneGeometry(w, h)), faceMat);
  face.position.z = 0.011;
  g.add(face);

  return g;
}

function addSpotlightFixture(
  parent: THREE.Group,
  localX: number,
  localY: number,
  localZ: number,
  track: <T extends { dispose: () => void }>(item: T) => T,
  brassMat: THREE.Material,
  darkMat: THREE.Material
) {
  const can = new THREE.Group();
  can.position.set(localX, localY, localZ);
  can.rotation.x = 0.55;

  const body = new THREE.Mesh(track(new THREE.CylinderGeometry(0.055, 0.07, 0.18, 12)), darkMat);
  can.add(body);

  const ring = new THREE.Mesh(track(new THREE.CylinderGeometry(0.072, 0.072, 0.02, 12)), brassMat);
  ring.position.y = -0.085;
  can.add(ring);

  const bulbMat = track(
    new THREE.MeshBasicMaterial({
      color: '#fff1d0',
    })
  );
  const bulb = new THREE.Mesh(track(new THREE.CircleGeometry(0.058, 12)), bulbMat);
  bulb.rotation.x = Math.PI / 2;
  bulb.position.y = -0.096;
  can.add(bulb);

  // Subtle volumetric light wash cone
  const coneMat = track(
    new THREE.MeshBasicMaterial({
      color: '#ffe6bc',
      transparent: true,
      opacity: 0.042,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    })
  );
  const cone = new THREE.Mesh(track(new THREE.ConeGeometry(1.15, 2.6, 18, 1, true)), coneMat);
  cone.position.y = -1.4;
  can.add(cone);

  parent.add(can);
}
