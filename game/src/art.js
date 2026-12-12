// art.js — every pixel of Thornledger is drawn here in code: the layered
// briar-tower backdrop, the botanist hero, nine kinds of briar beast, card
// window motifs and UI glyphs. No images, no emoji sprites, no network.

export const W = 1280;
export const H = 720;

export function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function text(ctx, str, x, y, size, color, align = 'center', weight = '700') {
  ctx.font = `${weight} ${size}px "Trebuchet MS", "Segoe UI", Verdana, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

export function shadowText(ctx, str, x, y, size, color, align = 'center', weight = '800') {
  ctx.font = `${weight} ${size}px "Trebuchet MS", "Segoe UI", Verdana, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillText(str, x + 2, y + 2);
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.max(0, Math.round(((n >> 16) & 255) * f)));
  const g = Math.min(255, Math.max(0, Math.round(((n >> 8) & 255) * f)));
  const b = Math.min(255, Math.max(0, Math.round((n & 255) * f)));
  return `rgb(${r},${g},${b})`;
}
export { shade };

// Deterministic scatter so the backdrop never flickers between frames.
function scatter(seed, count) {
  let s = seed >>> 0;
  const out = [];
  for (let i = 0; i < count; i++) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const a = s / 4294967296;
    s = (s * 1664525 + 1013904223) >>> 0;
    const b = s / 4294967296;
    s = (s * 1664525 + 1013904223) >>> 0;
    out.push([a, b, s / 4294967296]);
  }
  return out;
}

const STARS = scatter(12345, 90);
const SPORES = scatter(777, 46);
const VINES = scatter(4242, 14);

// Night sky, moon, far briar silhouettes, hanging vines, stone floor.
export function drawBackdrop(ctx, t, mood = 'combat') {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  if (mood === 'boss') {
    sky.addColorStop(0, '#1a0b2e'); sky.addColorStop(0.55, '#2d1b4e'); sky.addColorStop(1, '#12081f');
  } else if (mood === 'map') {
    sky.addColorStop(0, '#0b2530'); sky.addColorStop(0.6, '#10382f'); sky.addColorStop(1, '#081a14');
  } else {
    sky.addColorStop(0, '#0d2b26'); sky.addColorStop(0.55, '#14453a'); sky.addColorStop(1, '#0a1f1a');
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  for (const [x, y, s] of STARS) {
    ctx.globalAlpha = 0.25 + 0.55 * Math.abs(Math.sin(t * 0.7 + s * 9));
    ctx.fillStyle = '#e8f6df';
    ctx.beginPath();
    ctx.arc(x * W, y * 340, 1 + s * 1.8, 0, 6.29);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Moon with halo, upper left.
  const moonX = 150, moonY = 108;
  const halo = ctx.createRadialGradient(moonX, moonY, 10, moonX, moonY, 150);
  halo.addColorStop(0, 'rgba(250,240,200,0.5)');
  halo.addColorStop(1, 'rgba(250,240,200,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(moonX - 150, moonY - 150, 300, 300);
  ctx.fillStyle = '#f7ecc8';
  ctx.beginPath(); ctx.arc(moonX, moonY, 44, 0, 6.29); ctx.fill();
  ctx.fillStyle = 'rgba(190,170,120,0.5)';
  for (const [dx, dy, r] of [[-14, -8, 9], [12, 14, 7], [18, -16, 5], [-4, 20, 6]]) {
    ctx.beginPath(); ctx.arc(moonX + dx, moonY + dy, r, 0, 6.29); ctx.fill();
  }

  // Far tower of twisted briar trunks.
  ctx.fillStyle = 'rgba(6,26,20,0.85)';
  for (let i = 0; i < 7; i++) {
    const bx = 90 + i * 185 + Math.sin(i * 2.3) * 30;
    ctx.beginPath();
    ctx.moveTo(bx - 46, 560);
    ctx.quadraticCurveTo(bx - 18, 300, bx + Math.sin(i) * 26, 60 + (i % 3) * 46);
    ctx.quadraticCurveTo(bx + 30, 300, bx + 52, 560);
    ctx.closePath();
    ctx.fill();
  }
  // Thorn spikes on the trunks.
  ctx.strokeStyle = 'rgba(20,60,44,0.9)';
  ctx.lineWidth = 5;
  for (const [x, y, s] of VINES) {
    const vx = x * W, vy = 120 + y * 330;
    ctx.beginPath();
    ctx.moveTo(vx, vy);
    ctx.lineTo(vx + (s - 0.5) * 90, vy + 26 + s * 30);
    ctx.stroke();
  }

  // Drifting spores / fireflies.
  for (const [x, y, s] of SPORES) {
    const px = ((x * W + t * (6 + s * 14)) % (W + 40)) - 20;
    const py = 90 + y * 430 + Math.sin(t * 1.3 + s * 20) * 12;
    ctx.globalAlpha = 0.35 + 0.4 * Math.abs(Math.sin(t * 2 + s * 30));
    ctx.fillStyle = s > 0.7 ? '#ffe29a' : '#b7e4a8';
    ctx.beginPath(); ctx.arc(px, py, 2 + s * 2.4, 0, 6.29); ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Mossy stone floor.
  const floor = ctx.createLinearGradient(0, 500, 0, H);
  floor.addColorStop(0, '#1d3a2c');
  floor.addColorStop(1, '#0c1d15');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 500, W, H - 500);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 9; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 160 - 40, 500);
    ctx.lineTo(i * 160 - 130, H);
    ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(0, 500); ctx.lineTo(W, 500); ctx.stroke();
  ctx.strokeStyle = 'rgba(120,200,140,0.18)';
  ctx.lineWidth = 2;
  for (const [x, y, s] of scatter(99, 40)) {
    const gx = x * W, gy = 512 + y * 190;
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.quadraticCurveTo(gx + 4, gy - 12 - s * 10, gx + 9, gy - 16 - s * 12);
    ctx.stroke();
  }
}

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, 6.29);
  ctx.fill();
}

function eye(ctx, x, y, r, color = '#ffd166') {
  ellipse(ctx, x, y, r, r * 1.15, '#10150f');
  ellipse(ctx, x, y, r * 0.55, r * 0.7, color);
  ellipse(ctx, x, y, r * 0.22, r * 0.4, '#10150f');
}

function spikes(ctx, cx, cy, radius, count, len, color, from = Math.PI, to = Math.PI * 2) {
  ctx.fillStyle = color;
  for (let i = 0; i < count; i++) {
    const a = from + ((to - from) * i) / Math.max(1, count - 1);
    const bx = cx + Math.cos(a) * radius;
    const by = cy + Math.sin(a) * radius * 0.82;
    const tx = cx + Math.cos(a) * (radius + len);
    const ty = cy + Math.sin(a) * (radius + len) * 0.82;
    const px = Math.cos(a + Math.PI / 2) * 7;
    const py = Math.sin(a + Math.PI / 2) * 7;
    ctx.beginPath();
    ctx.moveTo(bx + px, by + py);
    ctx.lineTo(tx, ty);
    ctx.lineTo(bx - px, by - py);
    ctx.closePath();
    ctx.fill();
  }
}

// The botanist-alchemist: hooded cloak, satchel of seeds, glowing staff.
export function drawHero(ctx, x, y, s, t, flash = 0) {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 2) * 3 * s);
  ctx.scale(s, s);
  ellipse(ctx, 0, 96, 58, 13, 'rgba(0,0,0,0.4)');
  // Cloak
  const cloak = ctx.createLinearGradient(0, -70, 0, 96);
  cloak.addColorStop(0, flash > 0 ? '#ff8fa3' : '#2f6f4f');
  cloak.addColorStop(1, flash > 0 ? '#c9184a' : '#173d2a');
  ctx.fillStyle = cloak;
  ctx.beginPath();
  ctx.moveTo(0, -78);
  ctx.quadraticCurveTo(52, -60, 46, 20);
  ctx.quadraticCurveTo(44, 70, 58, 94);
  ctx.lineTo(-58, 94);
  ctx.quadraticCurveTo(-44, 66, -46, 16);
  ctx.quadraticCurveTo(-52, -58, 0, -78);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 3;
  ctx.stroke();
  // Leaf trim
  ctx.fillStyle = '#57a773';
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.translate(i * 22, 88);
    ctx.rotate(i * 0.35);
    ctx.beginPath();
    ctx.ellipse(0, 0, 7, 15, 0, 0, 6.29);
    ctx.fill();
    ctx.restore();
  }
  // Hood + face in shadow, two kind eyes
  ellipse(ctx, 0, -52, 34, 36, flash > 0 ? '#ff8fa3' : '#245c3f');
  ellipse(ctx, 0, -46, 24, 26, '#f2c99a');
  ctx.fillStyle = '#245c3f';
  ctx.beginPath();
  ctx.ellipse(0, -64, 27, 17, 0, Math.PI, 6.29);
  ctx.fill();
  eye(ctx, -9, -46, 4.4, '#2b2118');
  eye(ctx, 9, -46, 4.4, '#2b2118');
  ctx.strokeStyle = '#8a5a33';
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(0, -34, 7, 0.25, Math.PI - 0.25); ctx.stroke();
  // Scarf
  ctx.fillStyle = '#e9c46a';
  rr(ctx, -26, -24, 52, 15, 7); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(16, -12); ctx.lineTo(34, 26); ctx.lineTo(18, 30); ctx.lineTo(6, -8);
  ctx.closePath(); ctx.fill();
  // Belt + seed satchel
  ctx.fillStyle = '#5b3a1e';
  rr(ctx, -40, 30, 80, 12, 5); ctx.fill();
  ctx.fillStyle = '#8a5a33';
  rr(ctx, -52, 40, 36, 34, 8); ctx.fill();
  ctx.fillStyle = '#a7c957';
  ellipse(ctx, -34, 52, 8, 11, '#a7c957');
  ctx.strokeStyle = '#386641';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-34, 42); ctx.quadraticCurveTo(-30, 34, -24, 34); ctx.stroke();
  // Arm + staff with glowing seed orb
  ctx.strokeStyle = flash > 0 ? '#ff8fa3' : '#245c3f';
  ctx.lineWidth = 15;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(30, -6); ctx.quadraticCurveTo(56, 8, 62, 30); ctx.stroke();
  ctx.strokeStyle = '#6f4518';
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(66, 92); ctx.lineTo(58, -84); ctx.stroke();
  const glow = ctx.createRadialGradient(57, -92, 2, 57, -92, 42);
  glow.addColorStop(0, 'rgba(190,242,160,0.95)');
  glow.addColorStop(1, 'rgba(190,242,160,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(12, -137, 90, 90);
  ellipse(ctx, 57, -92, 13, 16, '#d9f99d');
  ellipse(ctx, 53, -98, 4, 6, '#ffffff');
  ctx.restore();
}

// One briar beast, drawn by kind. (x, y) is the ground point under it.
export function drawEnemy(ctx, enemy, x, y, t) {
  const s = enemy.scale * 1.06;
  const bob = Math.sin(t * 2.2 + enemy.wobble) * 4;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(s, s);
  ellipse(ctx, 0, 6, 62, 13, 'rgba(0,0,0,0.42)');
  const c = enemy.flash > 0 ? '#ff5d73' : enemy.hue;
  const dark = enemy.flash > 0 ? '#c9184a' : shade(enemy.hue, 0.55);
  const light = enemy.flash > 0 ? '#ffb3c1' : shade(enemy.hue, 1.45);
  ctx.lineCap = 'round';

  if (enemy.art === 'pup') {
    spikes(ctx, 0, -52, 40, 9, 26, dark);
    ellipse(ctx, 0, -48, 46, 40, c);
    ellipse(ctx, -34, -78, 13, 20, dark); // ears
    ellipse(ctx, 34, -78, 13, 20, dark);
    ellipse(ctx, 0, -30, 24, 17, light); // muzzle
    ellipse(ctx, 0, -38, 8, 6, '#1b2118');
    eye(ctx, -17, -58, 6); eye(ctx, 17, -58, 6);
    ctx.fillStyle = '#fff8e7';
    for (const dx of [-12, 12]) {
      ctx.beginPath(); ctx.moveTo(dx - 4, -22); ctx.lineTo(dx, -10); ctx.lineTo(dx + 4, -22); ctx.fill();
    }
    ctx.strokeStyle = dark; ctx.lineWidth = 11;
    ctx.beginPath(); ctx.moveTo(-30, -14); ctx.lineTo(-34, 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(30, -14); ctx.lineTo(34, 2); ctx.stroke();
  } else if (enemy.art === 'toad') {
    ellipse(ctx, 0, -42, 58, 44, c);
    ellipse(ctx, 0, -24, 38, 24, light);
    for (const [dx, dy, r] of [[-34, -66, 12], [30, -72, 14], [2, -80, 11], [-48, -40, 9], [50, -44, 10]]) {
      ellipse(ctx, dx, dy, r, r * 0.8, dark);
      ellipse(ctx, dx, dy - r * 0.5, r * 0.4, r * 0.3, '#e9c46a');
    }
    eye(ctx, -22, -70, 8, '#f4d35e'); eye(ctx, 22, -70, 8, '#f4d35e');
    ctx.strokeStyle = '#3a2410'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, -38, 26, 0.3, Math.PI - 0.3); ctx.stroke();
    ellipse(ctx, -52, -8, 17, 10, dark);
    ellipse(ctx, 52, -8, 17, 10, dark);
  } else if (enemy.art === 'ape') {
    ctx.strokeStyle = dark; ctx.lineWidth = 17;
    ctx.beginPath(); ctx.moveTo(-38, -88); ctx.quadraticCurveTo(-72, -50, -64, -4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(38, -88); ctx.quadraticCurveTo(72, -50, 64, -4); ctx.stroke();
    ellipse(ctx, -64, -2, 15, 11, c); ellipse(ctx, 64, -2, 15, 11, c);
    spikes(ctx, 0, -86, 42, 11, 24, dark);
    ellipse(ctx, 0, -58, 48, 52, c);
    ellipse(ctx, 0, -44, 30, 34, light);
    ellipse(ctx, 0, -102, 30, 28, c);
    ellipse(ctx, 0, -94, 21, 18, '#e8c39e');
    eye(ctx, -9, -102, 5, '#ff5964'); eye(ctx, 9, -102, 5, '#ff5964');
    ctx.fillStyle = '#fff8e7';
    for (const dx of [-9, 9]) {
      ctx.beginPath(); ctx.moveTo(dx - 4, -84); ctx.lineTo(dx, -72); ctx.lineTo(dx + 4, -84); ctx.fill();
    }
    ctx.strokeStyle = dark; ctx.lineWidth = 14;
    ctx.beginPath(); ctx.moveTo(-22, -14); ctx.lineTo(-26, 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(22, -14); ctx.lineTo(26, 2); ctx.stroke();
  } else if (enemy.art === 'wasp') {
    const flap = Math.sin(t * 26 + enemy.wobble) * 0.5;
    ctx.save();
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = '#e0fbfc';
    ctx.save(); ctx.translate(-14, -86); ctx.rotate(-0.7 - flap); ellipse(ctx, -30, 0, 38, 13, '#e0fbfc'); ctx.restore();
    ctx.save(); ctx.translate(14, -86); ctx.rotate(0.7 + flap); ellipse(ctx, 30, 0, 38, 13, '#e0fbfc'); ctx.restore();
    ctx.restore();
    ellipse(ctx, 0, -52, 30, 44, c);
    ctx.fillStyle = '#22223b';
    for (const dy of [-66, -48, -30]) { rr(ctx, -29, dy, 58, 10, 5); ctx.fill(); }
    ctx.beginPath(); // stinger
    ctx.moveTo(-8, -12); ctx.lineTo(0, 12); ctx.lineTo(8, -12); ctx.closePath();
    ctx.fillStyle = '#e9ecef'; ctx.fill();
    ellipse(ctx, 0, -98, 22, 20, dark);
    eye(ctx, -9, -100, 6, '#ff5964'); eye(ctx, 9, -100, 6, '#ff5964');
    ctx.strokeStyle = '#22223b'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-8, -114); ctx.quadraticCurveTo(-20, -132, -30, -130); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(8, -114); ctx.quadraticCurveTo(20, -132, 30, -130); ctx.stroke();
  } else if (enemy.art === 'golem') {
    ctx.fillStyle = dark;
    rr(ctx, -56, -118, 112, 104, 26); ctx.fill();
    ctx.fillStyle = c;
    rr(ctx, -48, -110, 96, 90, 22); ctx.fill();
    // moss cap + sprout
    ellipse(ctx, 0, -112, 50, 20, '#57a773');
    ctx.strokeStyle = '#57a773'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(10, -126); ctx.quadraticCurveTo(16, -142, 28, -144); ctx.stroke();
    ellipse(ctx, 32, -146, 11, 6, '#80ed99');
    // cracks
    ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-30, -70); ctx.lineTo(-18, -48); ctx.lineTo(-30, -30); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(34, -84); ctx.lineTo(24, -60); ctx.stroke();
    eye(ctx, -17, -84, 6.5, '#ffe29a'); eye(ctx, 17, -84, 6.5, '#ffe29a');
    ctx.strokeStyle = '#14261a'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-16, -44); ctx.lineTo(16, -44); ctx.stroke();
    ctx.fillStyle = dark;
    rr(ctx, -84, -104, 30, 78, 14); ctx.fill();
    rr(ctx, 54, -104, 30, 78, 14); ctx.fill();
    rr(ctx, -42, -16, 32, 20, 8); ctx.fill();
    rr(ctx, 10, -16, 32, 20, 8); ctx.fill();
  } else if (enemy.art === 'moth') {
    const flap = Math.sin(t * 7 + enemy.wobble) * 0.28;
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(side * 10, -78);
      ctx.rotate(side * (0.5 + flap));
      const wing = ctx.createLinearGradient(0, 0, side * 92, 30);
      wing.addColorStop(0, light); wing.addColorStop(1, dark);
      ctx.fillStyle = wing;
      ctx.beginPath();
      ctx.ellipse(side * 48, 6, 52, 30, side * 0.35, 0, 6.29);
      ctx.fill();
      ellipse(ctx, side * 62, -2, 13, 13, '#f1fa8c');
      ellipse(ctx, side * 62, -2, 6, 6, '#1b2118');
      ctx.restore();
    }
    ellipse(ctx, 0, -58, 24, 46, c);
    ellipse(ctx, 0, -58, 13, 34, light);
    ellipse(ctx, 0, -108, 19, 18, dark);
    eye(ctx, -8, -110, 5.5, '#f15bb5'); eye(ctx, 8, -110, 5.5, '#f15bb5');
    ctx.strokeStyle = dark; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-6, -122); ctx.quadraticCurveTo(-24, -142, -38, -138); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(6, -122); ctx.quadraticCurveTo(24, -142, 38, -138); ctx.stroke();
    ellipse(ctx, -38, -138, 5, 5, light); ellipse(ctx, 38, -138, 5, 5, light);
  } else if (enemy.art === 'serpent') {
    ctx.strokeStyle = c; ctx.lineWidth = 30;
    ctx.beginPath();
    ctx.moveTo(-58, -6);
    ctx.bezierCurveTo(-20, -34, 34, -16, 26, -58);
    ctx.bezierCurveTo(20, -92, -16, -96, -6, -124);
    ctx.stroke();
    ctx.strokeStyle = light; ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(-50, -2);
    ctx.bezierCurveTo(-18, -26, 26, -12, 20, -52);
    ctx.stroke();
    spikes(ctx, -6, -128, 20, 7, 16, dark, Math.PI * 0.9, Math.PI * 2.05);
    ellipse(ctx, -2, -128, 27, 22, c);
    ellipse(ctx, 16, -120, 15, 11, light);
    eye(ctx, -8, -134, 5.5, '#ffe29a');
    ctx.strokeStyle = '#e4572e'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(30, -118); ctx.lineTo(46, -114); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(46, -114); ctx.lineTo(54, -120); ctx.moveTo(46, -114); ctx.lineTo(55, -108); ctx.stroke();
    ctx.fillStyle = '#fff8e7';
    ctx.beginPath(); ctx.moveTo(12, -110); ctx.lineTo(16, -98); ctx.lineTo(21, -110); ctx.fill();
  } else if (enemy.art === 'bramble_king') {
    spikes(ctx, 0, -78, 58, 15, 40, dark);
    ellipse(ctx, 0, -70, 62, 60, c);
    ellipse(ctx, 0, -46, 38, 32, light);
    // crown of thorns
    ctx.fillStyle = '#e9c46a';
    ctx.beginPath();
    ctx.moveTo(-30, -126); ctx.lineTo(-30, -152); ctx.lineTo(-14, -134); ctx.lineTo(0, -158);
    ctx.lineTo(14, -134); ctx.lineTo(30, -152); ctx.lineTo(30, -126); ctx.closePath(); ctx.fill();
    eye(ctx, -19, -88, 7.5, '#ff5964'); eye(ctx, 19, -88, 7.5, '#ff5964');
    ctx.strokeStyle = '#10150f'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(0, -52, 24, 0.25, Math.PI - 0.25); ctx.stroke();
    ctx.fillStyle = '#fff8e7';
    for (const dx of [-16, -5, 6, 17]) {
      ctx.beginPath(); ctx.moveTo(dx - 4, -38); ctx.lineTo(dx, -24); ctx.lineTo(dx + 4, -38); ctx.fill();
    }
    ctx.strokeStyle = dark; ctx.lineWidth = 15;
    ctx.beginPath(); ctx.moveTo(-48, -44); ctx.quadraticCurveTo(-84, -30, -80, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(48, -44); ctx.quadraticCurveTo(84, -30, 80, 0); ctx.stroke();
  } else {
    // The Verdant Creditor: a towering ledger-keeper of bark and gold.
    const robe = ctx.createLinearGradient(0, -190, 0, 0);
    robe.addColorStop(0, enemy.flash > 0 ? '#ff8fa3' : '#1f5138');
    robe.addColorStop(1, enemy.flash > 0 ? '#c9184a' : '#0e2a1c');
    ctx.fillStyle = robe;
    ctx.beginPath();
    ctx.moveTo(0, -196);
    ctx.quadraticCurveTo(66, -176, 58, -80);
    ctx.quadraticCurveTo(56, -30, 72, 2);
    ctx.lineTo(-72, 2);
    ctx.quadraticCurveTo(-56, -30, -58, -80);
    ctx.quadraticCurveTo(-66, -176, 0, -196);
    ctx.fill();
    ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-58, -84); ctx.quadraticCurveTo(0, -64, 58, -84); ctx.stroke();
    // Antler branches
    ctx.strokeStyle = '#5b3a1e'; ctx.lineWidth = 9;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(side * 20, -196);
      ctx.quadraticCurveTo(side * 58, -226, side * 74, -262);
      ctx.stroke();
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(side * 48, -220); ctx.lineTo(side * 78, -228); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(side * 62, -240); ctx.lineTo(side * 88, -240); ctx.stroke();
      ctx.lineWidth = 9;
      ellipse(ctx, side * 74, -266, 9, 13, '#a7c957');
      ellipse(ctx, side * 88, -242, 7, 10, '#a7c957');
    }
    // Bark mask face
    ellipse(ctx, 0, -168, 36, 42, '#e8dcc0');
    ctx.strokeStyle = 'rgba(90,60,30,0.55)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-20, -196); ctx.lineTo(-14, -150); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(22, -192); ctx.lineTo(16, -146); ctx.stroke();
    eye(ctx, -13, -172, 6, '#ffb703'); eye(ctx, 13, -172, 6, '#ffb703');
    ctx.strokeStyle = '#5b3a1e'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-12, -142); ctx.lineTo(12, -142); ctx.stroke();
    // The great ledger it carries
    ctx.save();
    ctx.translate(64, -96); ctx.rotate(-0.14);
    ctx.fillStyle = '#6d28d9';
    rr(ctx, -34, -46, 68, 92, 7); ctx.fill();
    ctx.fillStyle = '#f5ecd7';
    rr(ctx, -27, -39, 54, 78, 4); ctx.fill();
    ctx.strokeStyle = '#9a8c6a'; ctx.lineWidth = 3;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath(); ctx.moveTo(-19, -24 + i * 15); ctx.lineTo(19, -24 + i * 15); ctx.stroke();
    }
    ellipse(ctx, 0, 30, 9, 9, '#c9184a');
    ctx.restore();
    // Coin pouch + pointing claw
    ellipse(ctx, -56, -52, 20, 24, '#b07d2b');
    text(ctx, '¢', -56, -52, 26, '#ffe29a');
    ctx.strokeStyle = '#123524'; ctx.lineWidth = 16;
    ctx.beginPath(); ctx.moveTo(-44, -130); ctx.quadraticCurveTo(-84, -118, -92, -92); ctx.stroke();
    ctx.strokeStyle = '#e8dcc0'; ctx.lineWidth = 5;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.moveTo(-92, -92); ctx.lineTo(-104 - i * 4, -80 + i * 9); ctx.stroke();
    }
  }
  ctx.restore();
}

// Small motif painted in a card's art window. (cx, cy) centre, r radius.
export function drawCardArt(ctx, art, hue, cx, cy, r) {
  ctx.save();
  ctx.translate(cx, cy);
  const dark = shade(hue, 0.55);
  const light = shade(hue, 1.5);
  ctx.lineCap = 'round';
  switch (art) {
    case 'thorn': case 'needles': case 'bramble': {
      ctx.strokeStyle = dark; ctx.lineWidth = r * 0.16;
      ctx.beginPath(); ctx.moveTo(-r * 0.7, r * 0.7); ctx.quadraticCurveTo(0, -r * 0.2, r * 0.55, -r * 0.75); ctx.stroke();
      ctx.fillStyle = hue;
      for (const [dx, dy, a] of [[-0.35, 0.25, -0.7], [0.05, -0.15, -0.4], [0.4, -0.5, -0.2]]) {
        ctx.save(); ctx.translate(dx * r, dy * r); ctx.rotate(a);
        ctx.beginPath(); ctx.moveTo(0, -r * 0.42); ctx.lineTo(r * 0.16, r * 0.1); ctx.lineTo(-r * 0.16, r * 0.1); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
      break;
    }
    case 'bark': case 'heartwood': case 'canopy': {
      ctx.fillStyle = hue;
      rr(ctx, -r * 0.55, -r * 0.8, r * 1.1, r * 1.6, r * 0.4); ctx.fill();
      ctx.strokeStyle = dark; ctx.lineWidth = r * 0.1;
      for (const dx of [-0.3, 0, 0.3]) {
        ctx.beginPath(); ctx.moveTo(dx * r, -r * 0.7);
        ctx.bezierCurveTo(dx * r + r * 0.12, -r * 0.2, dx * r - r * 0.12, r * 0.2, dx * r, r * 0.7); ctx.stroke();
      }
      ellipse(ctx, 0, 0, r * 0.2, r * 0.3, light);
      break;
    }
    case 'seed': case 'sap': case 'pollen': {
      ellipse(ctx, 0, r * 0.15, r * 0.48, r * 0.62, hue);
      ellipse(ctx, -r * 0.16, -r * 0.1, r * 0.15, r * 0.24, light);
      ctx.strokeStyle = dark; ctx.lineWidth = r * 0.11;
      ctx.beginPath(); ctx.moveTo(0, -r * 0.45); ctx.quadraticCurveTo(r * 0.1, -r * 0.8, r * 0.42, -r * 0.85); ctx.stroke();
      ellipse(ctx, r * 0.5, -r * 0.82, r * 0.3, r * 0.16, '#57a773');
      break;
    }
    case 'spore': case 'bloom': case 'wrath': {
      for (const [dx, dy, rr2] of [[-0.4, 0.3, 0.34], [0.35, 0.35, 0.4], [0, -0.25, 0.5], [-0.5, -0.4, 0.24], [0.55, -0.35, 0.26]]) {
        ellipse(ctx, dx * r, dy * r, rr2 * r, rr2 * r, hue);
        ellipse(ctx, dx * r - rr2 * r * 0.3, dy * r - rr2 * r * 0.3, rr2 * r * 0.35, rr2 * r * 0.35, light);
      }
      break;
    }
    case 'vine': case 'root': case 'graft': {
      ctx.strokeStyle = hue; ctx.lineWidth = r * 0.18;
      ctx.beginPath(); ctx.moveTo(-r * 0.75, r * 0.75);
      ctx.bezierCurveTo(-r * 0.1, r * 0.75, -r * 0.6, -r * 0.5, r * 0.1, -r * 0.55);
      ctx.bezierCurveTo(r * 0.6, -r * 0.6, r * 0.45, r * 0.1, r * 0.75, -r * 0.15); ctx.stroke();
      for (const [dx, dy] of [[-0.45, 0.35], [0.15, -0.6], [0.55, -0.05]]) {
        ellipse(ctx, dx * r, dy * r, r * 0.26, r * 0.14, light);
      }
      break;
    }
    case 'sun': {
      ctx.strokeStyle = hue; ctx.lineWidth = r * 0.14;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55);
        ctx.lineTo(Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9);
        ctx.stroke();
      }
      ellipse(ctx, 0, 0, r * 0.48, r * 0.48, hue);
      ellipse(ctx, 0, 0, r * 0.32, r * 0.32, light);
      break;
    }
    case 'flask': {
      ctx.fillStyle = hue;
      ctx.beginPath();
      ctx.moveTo(-r * 0.18, -r * 0.85); ctx.lineTo(r * 0.18, -r * 0.85);
      ctx.lineTo(r * 0.18, -r * 0.3); ctx.lineTo(r * 0.6, r * 0.55);
      ctx.quadraticCurveTo(r * 0.62, r * 0.85, r * 0.3, r * 0.85);
      ctx.lineTo(-r * 0.3, r * 0.85);
      ctx.quadraticCurveTo(-r * 0.62, r * 0.85, -r * 0.6, r * 0.55);
      ctx.lineTo(-r * 0.18, -r * 0.3); ctx.closePath(); ctx.fill();
      ellipse(ctx, -r * 0.15, r * 0.45, r * 0.13, r * 0.13, light);
      ellipse(ctx, r * 0.18, r * 0.62, r * 0.1, r * 0.1, light);
      ellipse(ctx, r * 0.05, -r * 0.55, r * 0.09, r * 0.09, light);
      break;
    }
    case 'spear': {
      ctx.strokeStyle = dark; ctx.lineWidth = r * 0.15;
      ctx.beginPath(); ctx.moveTo(-r * 0.6, r * 0.85); ctx.lineTo(r * 0.35, -r * 0.35); ctx.stroke();
      ctx.fillStyle = hue;
      ctx.save(); ctx.translate(r * 0.48, -r * 0.52); ctx.rotate(0.78);
      ctx.beginPath(); ctx.moveTo(0, -r * 0.55); ctx.lineTo(r * 0.22, r * 0.25); ctx.lineTo(-r * 0.22, r * 0.25); ctx.closePath(); ctx.fill();
      ctx.restore();
      ellipse(ctx, -r * 0.62, r * 0.82, r * 0.16, r * 0.2, '#57a773');
      break;
    }
    case 'ledger': {
      ctx.fillStyle = hue;
      rr(ctx, -r * 0.6, -r * 0.8, r * 1.2, r * 1.6, r * 0.12); ctx.fill();
      ctx.fillStyle = '#f5ecd7';
      rr(ctx, -r * 0.45, -r * 0.65, r * 0.9, r * 1.3, r * 0.08); ctx.fill();
      ctx.strokeStyle = '#9a8c6a'; ctx.lineWidth = r * 0.07;
      for (let i = 0; i < 4; i++) {
        ctx.beginPath(); ctx.moveTo(-r * 0.32, -r * 0.4 + i * r * 0.28); ctx.lineTo(r * 0.32, -r * 0.4 + i * r * 0.28); ctx.stroke();
      }
      ellipse(ctx, 0, r * 0.45, r * 0.16, r * 0.16, '#c9184a');
      break;
    }
    case 'muscle': {
      ellipse(ctx, -r * 0.25, r * 0.25, r * 0.45, r * 0.6, hue);
      ellipse(ctx, r * 0.3, -r * 0.3, r * 0.42, r * 0.5, hue);
      ellipse(ctx, r * 0.42, -r * 0.72, r * 0.3, r * 0.3, light);
      break;
    }
    case 'trap': {
      ctx.strokeStyle = dark; ctx.lineWidth = r * 0.13;
      ctx.beginPath(); ctx.moveTo(0, r * 0.9); ctx.quadraticCurveTo(r * 0.1, r * 0.3, 0, -r * 0.1); ctx.stroke();
      for (const side of [-1, 1]) {
        ctx.save(); ctx.translate(0, -r * 0.15); ctx.rotate(side * 0.65);
        ellipse(ctx, side * r * 0.38, 0, r * 0.42, r * 0.3, hue);
        ctx.fillStyle = '#fff0f3';
        for (let i = 0; i < 4; i++) {
          const dx = side * (r * 0.12 + i * r * 0.18);
          ctx.beginPath(); ctx.moveTo(dx - r * 0.05, -r * 0.24); ctx.lineTo(dx, -r * 0.48); ctx.lineTo(dx + r * 0.05, -r * 0.24); ctx.fill();
        }
        ctx.restore();
      }
      break;
    }
    case 'rain': {
      ellipse(ctx, -r * 0.3, -r * 0.45, r * 0.45, r * 0.3, '#caf0f8');
      ellipse(ctx, r * 0.3, -r * 0.5, r * 0.5, r * 0.34, '#ade8f4');
      ctx.strokeStyle = hue; ctx.lineWidth = r * 0.13;
      for (const dx of [-0.55, -0.2, 0.15, 0.5]) {
        ctx.beginPath(); ctx.moveTo(dx * r, -r * 0.05); ctx.lineTo(dx * r - r * 0.18, r * 0.75); ctx.stroke();
      }
      break;
    }
    default: { // leaf
      ctx.save(); ctx.rotate(-0.6);
      ellipse(ctx, 0, 0, r * 0.42, r * 0.8, hue);
      ctx.strokeStyle = dark; ctx.lineWidth = r * 0.09;
      ctx.beginPath(); ctx.moveTo(0, -r * 0.75); ctx.lineTo(0, r * 0.95); ctx.stroke();
      ctx.restore();
      break;
    }
  }
  ctx.restore();
}

// Tiny glyphs for map nodes, relics, intents and status pips.
export function drawGlyph(ctx, glyph, x, y, r, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(2, r * 0.22);
  ctx.lineCap = 'round';
  switch (glyph) {
    case 'swords':
      for (const side of [-1, 1]) {
        ctx.save(); ctx.rotate(side * 0.7);
        ctx.beginPath(); ctx.moveTo(0, r); ctx.lineTo(0, -r * 0.9); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-r * 0.4, r * 0.45); ctx.lineTo(r * 0.4, r * 0.45); ctx.stroke();
        ctx.restore();
      }
      break;
    case 'horns':
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(side * r * 0.25, r * 0.5);
        ctx.quadraticCurveTo(side * r * 1.05, r * 0.1, side * r * 0.8, -r * 0.95);
        ctx.stroke();
      }
      ellipse(ctx, 0, r * 0.35, r * 0.42, r * 0.5, color);
      break;
    case 'camp':
      ctx.beginPath(); ctx.moveTo(0, -r); ctx.lineTo(r, r * 0.8); ctx.lineTo(-r, r * 0.8); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.beginPath(); ctx.moveTo(0, -r * 0.15); ctx.lineTo(r * 0.42, r * 0.8); ctx.lineTo(-r * 0.42, r * 0.8); ctx.closePath(); ctx.fill();
      break;
    case 'coin':
      ellipse(ctx, 0, 0, r * 0.85, r * 0.85, color);
      ctx.strokeStyle = 'rgba(120,80,0,0.8)';
      ctx.lineWidth = Math.max(1.6, r * 0.14);
      ctx.beginPath(); ctx.arc(0, 0, r * 0.55, 0, 6.29); ctx.stroke();
      break;
    case 'question':
      text(ctx, '?', 0, 1, r * 1.9, color, 'center', '900');
      break;
    case 'chest':
      rr(ctx, -r, -r * 0.35, r * 2, r * 1.15, r * 0.18); ctx.fill();
      ctx.beginPath(); ctx.ellipse(0, -r * 0.35, r, r * 0.55, 0, Math.PI, 6.29); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.4)';
      rr(ctx, -r * 0.16, -r * 0.5, r * 0.32, r * 0.62, r * 0.1); ctx.fill();
      break;
    case 'skull':
      ellipse(ctx, 0, -r * 0.15, r * 0.8, r * 0.85, color);
      rr(ctx, -r * 0.45, r * 0.45, r * 0.9, r * 0.5, r * 0.12); ctx.fill();
      ellipse(ctx, -r * 0.32, -r * 0.2, r * 0.2, r * 0.26, 'rgba(0,0,0,0.75)');
      ellipse(ctx, r * 0.32, -r * 0.2, r * 0.2, r * 0.26, 'rgba(0,0,0,0.75)');
      break;
    case 'heart':
      ctx.beginPath();
      ctx.moveTo(0, r * 0.85);
      ctx.bezierCurveTo(-r * 1.25, -r * 0.1, -r * 0.55, -r * 1.05, 0, -r * 0.4);
      ctx.bezierCurveTo(r * 0.55, -r * 1.05, r * 1.25, -r * 0.1, 0, r * 0.85);
      ctx.fill();
      break;
    case 'shield':
      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.quadraticCurveTo(r * 0.85, -r * 0.75, r * 0.8, -r * 0.1);
      ctx.quadraticCurveTo(r * 0.75, r * 0.65, 0, r);
      ctx.quadraticCurveTo(-r * 0.75, r * 0.65, -r * 0.8, -r * 0.1);
      ctx.quadraticCurveTo(-r * 0.85, -r * 0.75, 0, -r);
      ctx.fill();
      break;
    case 'fang':
      ctx.beginPath();
      ctx.moveTo(-r * 0.5, -r * 0.9); ctx.quadraticCurveTo(r * 0.4, -r * 0.2, r * 0.05, r);
      ctx.quadraticCurveTo(-r * 0.35, r * 0.1, -r * 0.5, -r * 0.9); ctx.fill();
      break;
    case 'vial': case 'flask':
      rr(ctx, -r * 0.28, -r, r * 0.56, r * 0.5, r * 0.1); ctx.fill();
      ellipse(ctx, 0, r * 0.35, r * 0.72, r * 0.65, color);
      break;
    case 'crown':
      ctx.beginPath();
      ctx.moveTo(-r, r * 0.7); ctx.lineTo(-r, -r * 0.5); ctx.lineTo(-r * 0.4, r * 0.05);
      ctx.lineTo(0, -r * 0.9); ctx.lineTo(r * 0.4, r * 0.05); ctx.lineTo(r, -r * 0.5);
      ctx.lineTo(r, r * 0.7); ctx.closePath(); ctx.fill();
      break;
    case 'pouch':
      ellipse(ctx, 0, r * 0.3, r * 0.8, r * 0.72, color);
      rr(ctx, -r * 0.35, -r * 0.85, r * 0.7, r * 0.5, r * 0.15); ctx.fill();
      break;
    case 'flame':
      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.bezierCurveTo(r * 0.75, -r * 0.25, r * 0.8, r * 0.45, 0, r * 0.95);
      ctx.bezierCurveTo(-r * 0.8, r * 0.45, -r * 0.7, -r * 0.3, 0, -r);
      ctx.fill();
      break;
    case 'lens':
      ctx.beginPath(); ctx.arc(-r * 0.15, -r * 0.15, r * 0.68, 0, 6.29); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(r * 0.35, r * 0.35); ctx.lineTo(r * 0.95, r * 0.95); ctx.stroke();
      break;
    case 'vine':
      ctx.beginPath(); ctx.moveTo(-r * 0.8, r * 0.85);
      ctx.bezierCurveTo(r * 0.7, r * 0.6, -r * 0.7, -r * 0.5, r * 0.55, -r * 0.85); ctx.stroke();
      ellipse(ctx, r * 0.62, -r * 0.82, r * 0.34, r * 0.2, color);
      break;
    case 'seed':
      ellipse(ctx, 0, r * 0.1, r * 0.55, r * 0.75, color);
      ctx.beginPath(); ctx.moveTo(0, -r * 0.6); ctx.quadraticCurveTo(r * 0.15, -r, r * 0.5, -r); ctx.stroke();
      break;
    case 'drop':
      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.bezierCurveTo(r * 0.8, r * 0.15, r * 0.65, r * 0.85, 0, r * 0.9);
      ctx.bezierCurveTo(-r * 0.65, r * 0.85, -r * 0.8, r * 0.15, 0, -r);
      ctx.fill();
      break;
    case 'bolt':
      ctx.beginPath();
      ctx.moveTo(r * 0.25, -r); ctx.lineTo(-r * 0.55, r * 0.15); ctx.lineTo(-r * 0.02, r * 0.15);
      ctx.lineTo(-r * 0.25, r); ctx.lineTo(r * 0.55, -r * 0.15); ctx.lineTo(r * 0.02, -r * 0.15);
      ctx.closePath(); ctx.fill();
      break;
    case 'arrowUp':
      ctx.beginPath();
      ctx.moveTo(0, -r); ctx.lineTo(r * 0.75, r * 0.05); ctx.lineTo(r * 0.3, r * 0.05);
      ctx.lineTo(r * 0.3, r); ctx.lineTo(-r * 0.3, r); ctx.lineTo(-r * 0.3, r * 0.05);
      ctx.lineTo(-r * 0.75, r * 0.05); ctx.closePath(); ctx.fill();
      break;
    case 'arrowDown':
      ctx.rotate(Math.PI);
      ctx.beginPath();
      ctx.moveTo(0, -r); ctx.lineTo(r * 0.75, r * 0.05); ctx.lineTo(r * 0.3, r * 0.05);
      ctx.lineTo(r * 0.3, r); ctx.lineTo(-r * 0.3, r); ctx.lineTo(-r * 0.3, r * 0.05);
      ctx.lineTo(-r * 0.75, r * 0.05); ctx.closePath(); ctx.fill();
      break;
    default:
      ellipse(ctx, 0, 0, r * 0.7, r * 0.7, color);
      break;
  }
  ctx.restore();
}
