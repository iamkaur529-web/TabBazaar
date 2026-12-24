import * as THREE from 'three';

export interface ScreenTextureOptions {
  brand: string;
  model: string;
  accentHex: string;
  priceText: string;
  storageText: string;
  displayText: string;
  maxAnisotropy: number;
}

export function createScreenTexture(opts: ScreenTextureOptions): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 720;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    grad.addColorStop(0, '#0f172a');
    grad.addColorStop(0.45, opts.accentHex || '#1d4ed8');
    grad.addColorStop(1, '#ea580c');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle geometric studio wallpaper layers
    ctx.save();
    ctx.globalAlpha = 0.2;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(820, 140, 240, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = 0.14;
    ctx.beginPath();
    ctx.arc(210, 610, 290, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = 0.1;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.arc(512, 360, 150 + i * 75, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();

    // Clean top status bar
    ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
    ctx.fillRect(0, 0, canvas.width, 46);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.font = '600 20px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillText('10:08 IST', 32, 23);
    ctx.textAlign = 'right';
    ctx.fillText('Wi-Fi 6 · 96%', canvas.width - 32, 23);

    // Subtle translucent central card on display
    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.42)';
    roundRect(ctx, 84, 150, 856, 410, 28);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();

    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
    ctx.font = '600 22px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(`TABBAZAAR · ${opts.brand.toUpperCase()}`, 132, 230);

    ctx.fillStyle = '#ffffff';
    ctx.font = '700 54px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(truncateText(ctx, opts.model, 740), 132, 305);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.86)';
    ctx.font = '500 26px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(`${opts.displayText}  ·  ${opts.storageText}`, 132, 366);

    ctx.fillStyle = '#fdba74';
    ctx.font = '700 44px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(opts.priceText, 132, 468);

    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.font = '500 20px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('DEMO 3D STUDIO PREVIEW', 892, 468);

    // Subtle home indicator bar
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    roundRect(ctx, canvas.width / 2 - 90, canvas.height - 28, 180, 7, 4);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = opts.maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

export function createBrushedMetalRoughness(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#484848';
    ctx.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y++) {
      const shade = 52 + Math.floor(Math.sin(y * 0.45) * 10 + (Math.random() - 0.5) * 24);
      const v = Math.max(30, Math.min(110, shade));
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(0, y, 512, 1);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createPcbTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#0f3d32';
    ctx.fillRect(0, 0, 512, 384);

    // Subtle copper trace lines
    ctx.strokeStyle = 'rgba(217, 164, 65, 0.55)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 24; i++) {
      const y = 18 + i * 15;
      ctx.beginPath();
      ctx.moveTo(20, y);
      ctx.lineTo(140 + (i % 5) * 35, y);
      ctx.lineTo(175 + (i % 5) * 35, y + (i % 2 === 0 ? 10 : -10));
      ctx.lineTo(490, y + (i % 2 === 0 ? 10 : -10));
      ctx.stroke();
    }

    // Main SoC chip silkscreen
    ctx.fillStyle = '#1f2937';
    roundRect(ctx, 195, 130, 120, 120, 10);
    ctx.fill();
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '600 18px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('SoC', 255, 180);
    ctx.font = '500 11px monospace';
    ctx.fillText('DEMO PCB', 255, 206);

    // Gold contact pads
    ctx.fillStyle = '#d9a441';
    for (let i = 0; i < 12; i++) {
      ctx.fillRect(40 + i * 38, 12, 14, 8);
      ctx.fillRect(40 + i * 38, 364, 14, 8);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(256, 256, 18, 256, 256, 240);
    grad.addColorStop(0, 'rgba(15, 23, 42, 0.42)');
    grad.addColorStop(0.55, 'rgba(15, 23, 42, 0.16)');
    grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function truncateText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let result = text;
  while (result.length > 4 && ctx.measureText(`${result}…`).width > maxWidth) {
    result = result.slice(0, -1);
  }
  return `${result}…`;
}
