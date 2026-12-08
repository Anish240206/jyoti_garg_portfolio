import * as THREE from 'three';
import { ARTIST_INFO, ArtworkPiece } from '../data/collection';

/**
 * Generates a warm travertine marble tile floor texture + roughness map.
 */
export function createTravertineTextures(): {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const size = 1024;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rctx = roughCanvas.getContext('2d')!;

  // Base warm museum limestone
  ctx.fillStyle = '#ddd3c4';
  ctx.fillRect(0, 0, size, size);

  rctx.fillStyle = '#5a5a5a';
  rctx.fillRect(0, 0, size, size);

  const tiles = 4;
  const tileSize = size / tiles;

  // Deterministic pseudo-random helper
  let seed = 42;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let ty = 0; ty < tiles; ty++) {
    for (let tx = 0; tx < tiles; tx++) {
      const x0 = tx * tileSize;
      const y0 = ty * tileSize;
      const shade = 216 + Math.floor((rand() - 0.5) * 14);
      ctx.fillStyle = `rgb(${shade}, ${shade - 10}, ${shade - 24})`;
      ctx.fillRect(x0 + 2, y0 + 2, tileSize - 4, tileSize - 4);

      // Subtle travertine mineral veins
      for (let v = 0; v < 14; v++) {
        const vx = x0 + rand() * tileSize;
        const vy = y0 + rand() * tileSize;
        const vw = 25 + rand() * 80;
        const vh = 2 + rand() * 5;
        ctx.fillStyle = rand() > 0.5 ? 'rgba(255,250,242,0.22)' : 'rgba(155,140,120,0.16)';
        ctx.fillRect(vx, vy, Math.min(vw, x0 + tileSize - vx - 4), vh);
      }

      // Slight per-tile polish variation in roughness
      const rVal = 68 + Math.floor((rand() - 0.5) * 24);
      rctx.fillStyle = `rgb(${rVal}, ${rVal}, ${rVal})`;
      rctx.fillRect(x0 + 2, y0 + 2, tileSize - 4, tileSize - 4);
    }
  }

  // Grout lines
  ctx.strokeStyle = 'rgba(120, 108, 94, 0.45)';
  ctx.lineWidth = 3;
  rctx.strokeStyle = '#d0d0d0';
  rctx.lineWidth = 3;
  for (let i = 0; i <= tiles; i++) {
    const p = i * tileSize;
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, p);
    ctx.lineTo(size, p);
    ctx.stroke();

    rctx.beginPath();
    rctx.moveTo(p, 0);
    rctx.lineTo(p, size);
    rctx.stroke();
    rctx.beginPath();
    rctx.moveTo(0, p);
    rctx.lineTo(size, p);
    rctx.stroke();
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(4, 24);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(4, 24);

  return { map, roughnessMap };
}

/**
 * Generates subtle venetian plaster texture for museum walls.
 */
export function createPlasterWallTexture(baseHex: string, repeatX = 4, repeatY = 2): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 650; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 8 + rand() * 36;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.035)' : 'rgba(40,32,26,0.025)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates a woven crimson & charcoal museum runner carpet texture.
 */
export function createRunnerTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Deep crimson field (inspired by portfolio palette)
  ctx.fillStyle = '#5c1414';
  ctx.fillRect(0, 0, 512, 512);

  // Charcoal outer borders + gold hairline
  ctx.fillStyle = '#232226';
  ctx.fillRect(0, 0, 52, 512);
  ctx.fillRect(460, 0, 52, 512);

  ctx.fillStyle = '#b99352';
  ctx.fillRect(54, 0, 5, 512);
  ctx.fillRect(453, 0, 5, 512);

  // Subtle woven linen grain
  for (let y = 0; y < 512; y += 3) {
    ctx.fillStyle = y % 6 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.05)';
    ctx.fillRect(0, y, 512, 1);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 22);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Helper to wrap text cleanly onto a canvas context.
 */
function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
): number {
  const words = text.split(' ');
  let line = '';
  let curY = y;

  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && line) {
      ctx.fillText(line, x, curY);
      line = words[i];
      curY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, curY);
    curY += lineHeight;
  }
  return curY;
}

/**
 * High-DPI museum plaque texture mounted beside each painting.
 */
export function createPlaqueTexture(art: ArtworkPiece): THREE.CanvasTexture {
  const w = 640;
  const h = 420;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Parchment card
  ctx.fillStyle = '#f5efe5';
  ctx.fillRect(0, 0, w, h);

  // Thin crimson & brass inset border
  ctx.strokeStyle = '#8f1d1d';
  ctx.lineWidth = 6;
  ctx.strokeRect(14, 14, w - 28, h - 28);

  ctx.strokeStyle = '#c59f5c';
  ctx.lineWidth = 2;
  ctx.strokeRect(24, 24, w - 48, h - 48);

  // Header metadata
  ctx.fillStyle = '#8f1d1d';
  ctx.font = '600 18px Inter, sans-serif';
  ctx.fillText(`EXHIBIT ${String(art.index).padStart(2, '0')} · ${art.medium.toUpperCase()}`, 44, 66);

  // Title
  ctx.fillStyle = '#1b1714';
  ctx.font = '700 38px "Cormorant Garamond", Georgia, serif';
  let y = drawWrappedText(ctx, art.title, 44, 114, w - 88, 42);

  // Dimensions
  ctx.fillStyle = '#6c6156';
  ctx.font = '500 20px Inter, sans-serif';
  ctx.fillText(`Size: ${art.size}`, 44, y + 6);

  // Divider
  ctx.fillStyle = '#c59f5c';
  ctx.fillRect(44, y + 24, 90, 2);

  // Short poetic excerpt
  ctx.fillStyle = '#2d2621';
  ctx.font = 'italic 24px "Cormorant Garamond", Georgia, serif';
  let py = y + 60;
  for (const line of art.poem.slice(0, 3)) {
    py = drawWrappedText(ctx, line, 44, py, w - 88, 30);
  }

  // Footer prompt
  ctx.fillStyle = '#8f1d1d';
  ctx.font = '600 16px Inter, sans-serif';
  ctx.fillText('CLICK TO READ FULL STORY & POEM →', 44, h - 44);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Large illuminated Artist Statement mural texture for the Entrance Atrium right wall.
 */
export function createArtistStatementTexture(): THREE.CanvasTexture {
  const w = 1400;
  const h = 1100;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#f6f0e6';
  ctx.fillRect(0, 0, w, h);

  // Signature crimson & charcoal left architectural ribbon echoing the portfolio PDF
  ctx.fillStyle = '#2b2b2f';
  ctx.fillRect(0, 0, 22, h);
  ctx.fillStyle = '#8f1d1d';
  ctx.fillRect(22, 0, 14, h);

  // Gold hairline frame
  ctx.strokeStyle = '#c59f5c';
  ctx.lineWidth = 3;
  ctx.strokeRect(58, 38, w - 96, h - 76);

  ctx.fillStyle = '#8f1d1d';
  ctx.font = '600 22px Inter, sans-serif';
  ctx.fillText('ARTIST STATEMENT', 96, 98);

  ctx.fillStyle = '#1d1815';
  ctx.font = '700 54px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('Precision Meets Intuition', 96, 162);

  ctx.fillStyle = '#c59f5c';
  ctx.fillRect(96, 186, 140, 3);

  ctx.fillStyle = '#2c2520';
  ctx.font = '400 28px Inter, sans-serif';
  let y = 248;
  for (const para of ARTIST_INFO.statementParagraphs) {
    y = drawWrappedText(ctx, para, 96, y, w - 180, 38);
    y += 20;
  }

  ctx.fillStyle = '#8f1d1d';
  ctx.font = 'italic 700 40px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(ARTIST_INFO.signOff, 96, h - 86);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Artist Intro plaque beneath/beside Jyoti Garg's portrait on the Entrance Atrium left wall.
 */
export function createArtistIntroCardTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = 420;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#1b191c';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = '#c7a261';
  ctx.lineWidth = 4;
  ctx.strokeRect(18, 18, w - 36, h - 36);

  ctx.fillStyle = '#c7a261';
  ctx.font = '600 22px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('THE ARTIST', w / 2, 74);

  ctx.fillStyle = '#f6f0e6';
  ctx.font = '700 78px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('Jyoti Garg', w / 2, 166);

  ctx.fillStyle = '#8f1d1d';
  ctx.fillRect(w / 2 - 90, 196, 180, 4);

  ctx.fillStyle = '#dfd6c8';
  ctx.font = 'italic 30px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('Pencil  ·  Charcoal  ·  Acrylic  ·  Oil on Canvas', w / 2, 256);

  ctx.fillStyle = '#b4aa9c';
  ctx.font = '400 22px Inter, sans-serif';
  ctx.fillText('Agriculture Engineer by Education · Artist by Instinct', w / 2, 314);

  ctx.fillStyle = '#c7a261';
  ctx.font = '600 18px Inter, sans-serif';
  ctx.fillText('CLICK TO READ FULL BIOGRAPHY & CONTACT', w / 2, 372);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Architectural header frieze above portals (e.g., Wing I, Wing II).
 */
export function createHeaderSignTexture(eyebrow: string, title: string): THREE.CanvasTexture {
  const w = 1280;
  const h = 260;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#1b1a1e';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = '#c7a261';
  ctx.lineWidth = 4;
  ctx.strokeRect(14, 14, w - 28, h - 28);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#c7a261';
  ctx.font = '600 24px Inter, sans-serif';
  ctx.fillText(eyebrow.toUpperCase(), w / 2, 78);

  ctx.fillStyle = '#f6f0e6';
  ctx.font = '600 68px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(title, w / 2, 174);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Collector's Sanctuary panel at the far end of the museum (Email, Instagram, QR code).
 */
export function createSanctuaryPanelTexture(qrImage?: HTMLImageElement): THREE.CanvasTexture {
  const w = 1400;
  const h = 920;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#f6f0e6';
  ctx.fillRect(0, 0, w, h);

  // Crimson & charcoal ribbon on left
  ctx.fillStyle = '#2b2b2f';
  ctx.fillRect(0, 0, 26, h);
  ctx.fillStyle = '#8f1d1d';
  ctx.fillRect(26, 0, 16, h);

  ctx.strokeStyle = '#c59f5c';
  ctx.lineWidth = 3;
  ctx.strokeRect(64, 42, w - 106, h - 84);

  ctx.fillStyle = '#8f1d1d';
  ctx.font = '600 24px Inter, sans-serif';
  ctx.fillText("THE COLLECTOR'S SANCTUARY", 110, 114);

  ctx.fillStyle = '#1b1714';
  ctx.font = '700 72px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('Jyoti Garg', 110, 198);

  ctx.fillStyle = '#5c5248';
  ctx.font = 'italic 34px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('Pencil Art  |  Charcoal Art  |  Acrylic on Canvas  |  Oil on Canvas', 110, 254);

  ctx.fillStyle = '#c59f5c';
  ctx.fillRect(110, 286, 160, 3);

  ctx.fillStyle = '#2b2520';
  ctx.font = '400 28px Inter, sans-serif';
  drawWrappedText(
    ctx,
    'Thank you for walking through this virtual exhibition. For original artworks, commissions, or gallery inquiries, please connect directly with the artist.',
    110,
    346,
    780,
    40
  );

  ctx.fillStyle = '#1c1815';
  ctx.font = '600 30px Inter, sans-serif';
  ctx.fillText('Email:  jyotigarg64@gmail.com', 110, 540);
  ctx.fillText('Instagram:  @visualjourneywith_jyoti', 110, 594);

  ctx.fillStyle = '#8f1d1d';
  ctx.font = 'italic 700 42px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('“Forever learning, forever creating.”', 110, 740);

  if (qrImage) {
    // Frame around QR code
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(960, 260, 320, 360);
    ctx.strokeStyle = '#c59f5c';
    ctx.lineWidth = 3;
    ctx.strokeRect(960, 260, 320, 360);
    ctx.drawImage(qrImage, 985, 280, 270, 270);
    ctx.fillStyle = '#1b1714';
    ctx.font = '600 18px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('@VISUALJOURNEYWITH_JYOTI', 1120, 594);
    ctx.textAlign = 'left';
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}
