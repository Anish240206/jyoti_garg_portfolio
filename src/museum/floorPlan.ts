import { ARTWORKS, ArtworkPiece } from '../data/collection';

export interface FloorPlanPin {
  id: string;
  title: string;
  x: number; // canvas px
  y: number; // canvas px
  worldPos: [number, number, number];
  lookAt: [number, number, number];
  kind: 'atrium' | 'wing1' | 'hero' | 'wing2' | 'sanctuary';
  artworkId?: string;
}

/**
 * Maps world (X, Z) into horizontal floor-plan canvas coordinates.
 * Z goes from +13.5 (left, Entrance Atrium) to -58.2 (right, Sanctuary).
 * X goes from -6.8 (top) to +6.8 (bottom).
 */
export function worldToMap(worldX: number, worldZ: number, width: number, height: number): [number, number] {
  const padX = 36;
  const minZ = -59.5;
  const maxZ = 14.5;
  const px = padX + ((maxZ - worldZ) / (maxZ - minZ)) * (width - padX * 2);
  const py = height / 2 + (worldX / 7.5) * (height * 0.42);
  return [px, py];
}

export function buildFloorPlanPins(width: number, height: number): FloorPlanPin[] {
  const pins: FloorPlanPin[] = [];

  const [ax, ay] = worldToMap(0, 9.0, width, height);
  pins.push({
    id: 'atrium',
    title: 'Entrance Atrium · Artist Intro',
    x: ax,
    y: ay,
    worldPos: [0, 1.72, 9.6],
    lookAt: [0, 1.9, 3.0],
    kind: 'atrium',
  });

  ARTWORKS.forEach((art: ArtworkPiece) => {
    const [px, py] = worldToMap(art.placement.x * 0.88, art.placement.z, width, height);
    pins.push({
      id: art.id,
      title: `${art.index}. ${art.title}`,
      x: px,
      y: py,
      worldPos: [art.placement.viewX, 1.72, art.placement.viewZ],
      lookAt: [art.placement.x, art.placement.y, art.placement.z],
      kind: art.wing === 'centerpiece' ? 'hero' : art.wing === 'wing1' ? 'wing1' : 'wing2',
      artworkId: art.id,
    });
  });

  const [sx, sy] = worldToMap(0, -56.0, width, height);
  pins.push({
    id: 'sanctuary',
    title: "Collector's Sanctuary · Contact",
    x: sx,
    y: sy,
    worldPos: [0, 1.72, -52.2],
    lookAt: [0, 1.95, -57.6],
    kind: 'sanctuary',
  });

  return pins;
}

export function drawFloorPlan(
  canvas: HTMLCanvasElement,
  visitorX: number,
  visitorZ: number,
  visitorYaw: number
): FloorPlanPin[] {
  const ctx = canvas.getContext('2d')!;
  const w = canvas.width;
  const h = canvas.height;

  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#111014';
  ctx.fillRect(0, 0, w, h);

  // Draw museum architectural shell
  const [xAtriumL, yTopA] = worldToMap(-6.8, 13.5, w, h);
  const [xAtriumR, yBotA] = worldToMap(6.8, 0, w, h);
  const [xGalL, yTopG] = worldToMap(-5.2, 0, w, h);
  const [xGalR, yBotG] = worldToMap(5.2, -58.2, w, h);

  // Atrium box
  ctx.fillStyle = '#242024';
  ctx.strokeStyle = '#6e5c42';
  ctx.lineWidth = 2;
  ctx.fillRect(xAtriumL, yTopA, xAtriumR - xAtriumL, yBotA - yTopA);
  ctx.strokeRect(xAtriumL, yTopA, xAtriumR - xAtriumL, yBotA - yTopA);

  // Wing I + Wing II Gallery Promenade
  const [xMid] = worldToMap(0, -26.45, w, h);
  ctx.fillStyle = '#1f1c20';
  ctx.fillRect(xGalL, yTopG, xMid - xGalL, yBotG - yTopG);
  ctx.fillStyle = '#19191d';
  ctx.fillRect(xMid, yTopG, xGalR - xMid, yBotG - yTopG);
  ctx.strokeRect(xGalL, yTopG, xGalR - xGalL, yBotG - yTopG);

  // Center Crimson Carpet Runner
  const [rx1, ry1] = worldToMap(-1.0, 12.0, w, h);
  const [rx2, ry2] = worldToMap(1.0, -56.0, w, h);
  ctx.fillStyle = 'rgba(143, 29, 29, 0.35)';
  ctx.fillRect(rx1, ry1, rx2 - rx1, ry2 - ry1);

  // Center Partition Wall (Kurukshetra)
  const [px1, py1] = worldToMap(-2.35, -26.15, w, h);
  const [px2, py2] = worldToMap(2.35, -26.75, w, h);
  ctx.fillStyle = '#c7a261';
  ctx.fillRect(px1, py1, px2 - px1, py2 - py1);

  // Wing Labels
  ctx.fillStyle = 'rgba(244, 239, 230, 0.45)';
  ctx.font = '600 11px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('ATRIUM', (xAtriumL + xAtriumR) / 2, yTopA + 20);
  ctx.fillText('WING I · ACRYLIC & OIL', (xGalL + xMid) / 2, yTopG + 20);
  ctx.fillText('WING II · CHARCOAL & PENCIL', (xMid + xGalR) / 2, yTopG + 20);

  // Pins
  const pins = buildFloorPlanPins(w, h);
  pins.forEach((pin, idx) => {
    ctx.beginPath();
    ctx.arc(pin.x, pin.y, pin.kind === 'hero' ? 8 : 6.5, 0, Math.PI * 2);
    ctx.fillStyle =
      pin.kind === 'hero'
        ? '#e5b85c'
        : pin.kind === 'wing1'
          ? '#d98245'
          : pin.kind === 'wing2'
            ? '#b5bec9'
            : '#8f1d1d';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#111014';
    ctx.stroke();

    if (idx > 0 && idx <= 13) {
      ctx.fillStyle = '#111014';
      ctx.font = '700 9px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(idx), pin.x, pin.y + 0.5);
    }
  });

  // Visitor position & gaze cone
  const [vx, vy] = worldToMap(visitorX, visitorZ, w, h);
  // Forward in world is (-sin(yaw), -cos(yaw))
  // Map X increases as worldZ decreases (-cos(yaw)), Map Y increases as worldX increases (-sin(yaw))
  const dirMapX = Math.cos(visitorYaw);
  const dirMapY = -Math.sin(visitorYaw);
  const angle = Math.atan2(dirMapY, dirMapX);

  ctx.save();
  ctx.translate(vx, vy);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, 26, -0.45, 0.45);
  ctx.closePath();
  ctx.fillStyle = 'rgba(78, 227, 156, 0.25)';
  ctx.fill();
  ctx.restore();

  ctx.beginPath();
  ctx.arc(vx, vy, 6, 0, Math.PI * 2);
  ctx.fillStyle = '#4ee39c';
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.stroke();

  return pins;
}
