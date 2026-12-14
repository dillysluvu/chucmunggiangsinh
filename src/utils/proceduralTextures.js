import * as THREE from 'three';

const cache = new Map();

function memoTexture(key, factory) {
  if (cache.has(key)) return cache.get(key);
  const tex = factory();
  cache.set(key, tex);
  return tex;
}

export function getSnowTexture() {
  return memoTexture('snow-surface', () => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 256, 256);

    for (let i = 0; i < 1600; i += 1) {
      const x = Math.random() * 256;
      const y = Math.random() * 256;
      const r = Math.random() * 2.1 + 0.4;
      const shade = Math.random() > 0.35 ? 'rgba(255,255,255,0.75)' : 'rgba(203,213,225,0.45)';
      ctx.fillStyle = shade;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(6, 6);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  });
}

export function getWoodTexture(baseHex = '#6b4423', grainHex = '#4a2e16') {
  return memoTexture(`wood-${baseHex}-${grainHex}`, () => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 256);

    ctx.strokeStyle = grainHex;
    for (let i = 0; i < 36; i += 1) {
      ctx.globalAlpha = 0.25 + Math.random() * 0.3;
      ctx.lineWidth = 1 + Math.random() * 2.5;
      const x = (i / 36) * 256;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.bezierCurveTo(x + 8, 85, x - 8, 170, x + 2, 256);
      ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  });
}

export function getCandyStripeTexture() {
  return memoTexture('candy-stripe', () => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 256, 256);

    ctx.fillStyle = '#e11d48';
    for (let i = -256; i < 512; i += 64) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + 28, 0);
      ctx.lineTo(i + 28 + 256, 256);
      ctx.lineTo(i + 256, 256);
      ctx.closePath();
      ctx.fill();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 3);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  });
}

export function getIceTexture() {
  return memoTexture('ice-surface', () => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 130);
    grad.addColorStop(0, '#dbeafe');
    grad.addColorStop(0.65, '#bae6fd');
    grad.addColorStop(1, '#93c5fd');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    for (let i = 0; i < 28; i += 1) {
      ctx.lineWidth = 0.8 + Math.random() * 1.1;
      ctx.beginPath();
      const cx = 128 + (Math.random() - 0.5) * 140;
      const cy = 128 + (Math.random() - 0.5) * 140;
      ctx.ellipse(cx, cy, 18 + Math.random() * 34, 8 + Math.random() * 20, Math.random() * Math.PI, 0, Math.PI * 1.4);
      ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  });
}

export function getKnitBumpTexture() {
  return memoTexture('knit-bump', () => {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 128, 128);

    ctx.strokeStyle = '#d4d4d4';
    ctx.lineWidth = 2;
    for (let y = 0; y < 128; y += 8) {
      for (let x = 0; x < 128; x += 8) {
        ctx.beginPath();
        ctx.moveTo(x, y + 6);
        ctx.lineTo(x + 4, y + 1);
        ctx.lineTo(x + 8, y + 6);
        ctx.stroke();
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4, 4);
    return tex;
  });
}
