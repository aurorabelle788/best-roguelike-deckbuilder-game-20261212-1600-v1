// render.js — draws every screen of Thornledger on one 1280×720 canvas:
// title, the branching tower map, combat (hand, energy orb, draw/discard
// piles, enemy intent badges), card rewards, shop, rest, events, treasure,
// deck view, help, defeat and victory. While drawing it registers click
// hit-regions into run.hits for input.js; layout lives only here.

import { W, H, rr, text, shadowText, shade, drawBackdrop, drawHero, drawEnemy, drawCardArt, drawGlyph } from './art.js';
import { CARDS, RARITY_COLORS, TYPE_LABELS, cardView } from './cards.js';
import { NODE_KINDS } from './mapgen.js';
import { RELICS } from './relics.js';
import { POTIONS } from './combat.js';
import { intentLabel, intentDetail } from './enemies.js';

export const HERO_POS = { x: 218, y: 440 };
const ENEMY_X = { 1: [830], 2: [710, 990], 3: [630, 840, 1050], 4: [570, 740, 910, 1080] };
export function enemyPos(index, count) {
  const xs = ENEMY_X[Math.min(4, Math.max(1, count))] || ENEMY_X[3];
  return { x: xs[index] || 830, y: 440 };
}

function hit(run, id, x, y, w, h, data = null) {
  run.hits.push({ id, x, y, w, h, data });
}
function hovered(run, x, y, w, h) {
  return run.mouse.x >= x && run.mouse.x <= x + w && run.mouse.y >= y && run.mouse.y <= y + h;
}

export function wrapText(ctx, str, maxWidth, size, weight = '600') {
  ctx.font = `${weight} ${size}px "Trebuchet MS", "Segoe UI", Verdana, sans-serif`;
  const words = String(str).split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = trial;
  }
  if (line) lines.push(line);
  return lines;
}

function panel(ctx, x, y, w, h, fill = 'rgba(10,32,24,0.92)', stroke = '#c9a227') {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;
  rr(ctx, x, y, w, h, 16);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.restore();
  rr(ctx, x, y, w, h, 16);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 2.5;
  ctx.stroke();
}

function button(ctx, run, id, x, y, w, h, label, opts = {}) {
  const hov = hovered(run, x, y, w, h) && !opts.disabled;
  const grad = ctx.createLinearGradient(0, y, 0, y + h);
  if (opts.disabled) { grad.addColorStop(0, '#3a4a42'); grad.addColorStop(1, '#26332c'); }
  else if (opts.primary) { grad.addColorStop(0, hov ? '#ffd166' : '#f2b544'); grad.addColorStop(1, hov ? '#f2a541' : '#d98e1f'); }
  else { grad.addColorStop(0, hov ? '#2f6f4f' : '#245c3f'); grad.addColorStop(1, hov ? '#245c3f' : '#173d2a'); }
  rr(ctx, x, y, w, h, 12);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = opts.primary ? '#7a4d00' : '#0c2418';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, opts.size || 21, opts.disabled ? '#8fa398' : opts.primary ? '#3a2600' : '#f5ecd7');
  if (!opts.disabled) hit(run, id, x, y, w, h, opts.data ?? null);
  return hov;
}

// ---------------------------------------------------------------- cards
// One playing card: cost orb, name, art window, type line, rules text,
// rarity frame. (cx, cy) is the centre; w the width (height = w * 1.4).
export function drawCard(ctx, card, cx, cy, w, opts = {}) {
  const view = cardView(card);
  const h = w * 1.4;
  const x = cx - w / 2;
  const y = cy - h / 2;
  const rarity = RARITY_COLORS[view.rarity];
  ctx.save();
  if (opts.rotation) {
    ctx.translate(cx, cy);
    ctx.rotate(opts.rotation);
    ctx.translate(-cx, -cy);
  }
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = opts.lifted ? 26 : 12;
  ctx.shadowOffsetY = opts.lifted ? 14 : 6;
  const body = ctx.createLinearGradient(0, y, 0, y + h);
  if (view.type === 'attack') { body.addColorStop(0, '#f7e3c3'); body.addColorStop(1, '#eecfa3'); }
  else if (view.type === 'power') { body.addColorStop(0, '#e6dcf5'); body.addColorStop(1, '#cdbcec'); }
  else { body.addColorStop(0, '#e3f0d8'); body.addColorStop(1, '#c4dcb0'); }
  rr(ctx, x, y, w, h, w * 0.07);
  ctx.fillStyle = body;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = opts.selected ? '#ffd166' : shade(view.rarity === 'rare' ? '#f2b544' : '#5b3a1e', 0.9);
  ctx.lineWidth = opts.selected ? 5 : 3;
  ctx.stroke();
  // Rarity band across the top
  ctx.save();
  rr(ctx, x, y, w, h, w * 0.07);
  ctx.clip();
  ctx.fillStyle = rarity;
  ctx.fillRect(x, y, w, h * 0.055);
  ctx.restore();

  // Name
  let nameSize = Math.max(13, w * 0.108);
  ctx.font = `700 ${nameSize}px "Trebuchet MS", "Segoe UI", Verdana, sans-serif`;
  const nameWidth = ctx.measureText(view.displayName).width;
  if (nameWidth > w * 0.6) nameSize *= (w * 0.6) / nameWidth;
  text(ctx, view.displayName, cx + w * 0.08, y + h * 0.115, nameSize, '#2b2118');
  // Art window
  const aw = w * 0.84, ah = h * 0.34;
  const ax = cx - aw / 2, ay = y + h * 0.165;
  const win = ctx.createLinearGradient(0, ay, 0, ay + ah);
  win.addColorStop(0, '#173d2a');
  win.addColorStop(1, '#0a2016');
  rr(ctx, ax, ay, aw, ah, 8);
  ctx.fillStyle = win;
  ctx.fill();
  ctx.save();
  rr(ctx, ax, ay, aw, ah, 8);
  ctx.clip();
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = view.hue;
  ctx.beginPath();
  ctx.arc(cx, ay + ah * 0.55, ah * 0.62, 0, 6.29);
  ctx.fill();
  ctx.globalAlpha = 1;
  drawCardArt(ctx, view.art, view.hue, cx, ay + ah / 2, ah * 0.42);
  ctx.restore();
  rr(ctx, ax, ay, aw, ah, 8);
  ctx.strokeStyle = 'rgba(43,33,24,0.65)';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Type line
  text(ctx, `${TYPE_LABELS[view.type]} · ${view.rarity[0].toUpperCase() + view.rarity.slice(1)}`,
    cx, y + h * 0.545, Math.max(11, w * 0.082), '#5b4a2f');
  // Rules text
  const rulesSize = Math.max(12.5, w * 0.094);
  const lines = wrapText(ctx, view.text, w * 0.86, rulesSize);
  lines.slice(0, 5).forEach((line, i) => {
    text(ctx, line, cx, y + h * 0.635 + i * rulesSize * 1.22, rulesSize, '#2b2118', 'center', '600');
  });
  // Cost orb
  const orbR = w * 0.145;
  const orbX = x + orbR * 0.92, orbY = y + orbR * 0.92;
  const orb = ctx.createRadialGradient(orbX - orbR * 0.35, orbY - orbR * 0.35, 2, orbX, orbY, orbR);
  orb.addColorStop(0, '#fff3c4');
  orb.addColorStop(0.55, '#f2b544');
  orb.addColorStop(1, '#b97a12');
  ctx.beginPath(); ctx.arc(orbX, orbY, orbR, 0, 6.29);
  ctx.fillStyle = orb; ctx.fill();
  ctx.strokeStyle = '#7a4d00'; ctx.lineWidth = 2.5; ctx.stroke();
  text(ctx, String(view.cost), orbX, orbY + 1, orbR * 1.15, '#3a2600', 'center', '900');
  if (opts.keyHint) {
    ctx.beginPath(); ctx.arc(x + w - 15, y + 15, 12, 0, 6.29);
    ctx.fillStyle = 'rgba(10,32,24,0.85)'; ctx.fill();
    text(ctx, opts.keyHint, x + w - 15, y + 16, 14, '#ffe29a', 'center', '800');
  }
  if (opts.dim) {
    rr(ctx, x, y, w, h, w * 0.07);
    ctx.fillStyle = 'rgba(8,18,14,0.55)';
    ctx.fill();
  }
  ctx.restore();
}

function drawCardBack(ctx, cx, cy, w, count, label) {
  const h = w * 1.4;
  rr(ctx, cx - w / 2, cy - h / 2, w, h, 10);
  const grad = ctx.createLinearGradient(0, cy - h / 2, 0, cy + h / 2);
  grad.addColorStop(0, '#2f6f4f');
  grad.addColorStop(1, '#173d2a');
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  drawGlyph(ctx, 'seed', cx, cy - 8, w * 0.3, '#a7c957');
  text(ctx, String(count), cx, cy + h / 2 - 20, 24, '#ffe29a', 'center', '900');
  text(ctx, label, cx, cy + h / 2 + 16, 16, '#d8e8cf', 'center', '800');
}

// ---------------------------------------------------------------- top bar
function drawTopBar(ctx, run, t) {
  ctx.fillStyle = 'rgba(6,22,16,0.88)';
  ctx.fillRect(0, 0, W, 56);
  ctx.fillStyle = '#c9a227';
  ctx.fillRect(0, 56, W, 2.5);
  drawGlyph(ctx, 'heart', 34, 28, 15, '#ff5964');
  text(ctx, `${run.hp} / ${run.maxHp}`, 58, 29, 23, '#ffe3e3', 'left', '900');
  // HP bar
  rr(ctx, 168, 18, 150, 20, 10);
  ctx.fillStyle = '#3a1d22'; ctx.fill();
  const frac = Math.max(0, run.hp / run.maxHp);
  if (frac > 0) {
    rr(ctx, 168, 18, Math.max(20, 150 * frac), 20, 10);
    ctx.fillStyle = frac > 0.35 ? '#e63946' : '#ff8fa3';
    ctx.fill();
  }
  drawGlyph(ctx, 'coin', 352, 28, 14, '#ffd166');
  text(ctx, `${run.gold}`, 376, 29, 23, '#ffe29a', 'left', '900');
  text(ctx, `Floor ${run.floor} / 15`, 470, 29, 21, '#d8e8cf', 'left', '800');
  // Potions
  for (let i = 0; i < 3; i++) {
    const px = 648 + i * 46;
    ctx.beginPath(); ctx.arc(px, 28, 19, 0, 6.29);
    ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 1.8; ctx.stroke();
    const potion = run.potions[i];
    if (potion) {
      drawGlyph(ctx, POTIONS[potion].glyph, px, 28, 12, POTIONS[potion].hue);
      hit(run, 'potion', px - 20, 8, 40, 40, i);
      if (hovered(run, px - 20, 8, 40, 40)) {
        run.tooltip = `${POTIONS[potion].name}: ${POTIONS[potion].text} (click in combat to drink)`;
      }
    }
  }
  // Relics
  run.relics.forEach((id, i) => {
    const px = 806 + i * 40;
    if (px > 1050) return;
    ctx.beginPath(); ctx.arc(px, 28, 17, 0, 6.29);
    ctx.fillStyle = 'rgba(201,162,39,0.18)'; ctx.fill();
    ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 1.8; ctx.stroke();
    drawGlyph(ctx, RELICS[id].glyph, px, 28, 11, RELICS[id].hue);
    if (hovered(run, px - 18, 10, 36, 36)) run.tooltip = `${RELICS[id].name}: ${RELICS[id].text}`;
  });
  button(ctx, run, 'deck', 1086, 9, 86, 38, `Deck ${run.deck.length}`, { size: 17 });
  button(ctx, run, 'help', 1180, 9, 40, 38, 'H', { size: 18 });
  button(ctx, run, 'mute', 1226, 9, 40, 38, run.muted ? '✕' : '♪', { size: 18 });
}

// Status pips under a combatant: Block shield, Poison drop, etc.
function statusPips(ctx, x, y, list) {
  const active = list.filter(([, v]) => v > 0);
  if (!active.length) return;
  const totalW = active.length * 62;
  active.forEach(([glyph, value, color, label], i) => {
    const px = x - totalW / 2 + i * 62 + 29;
    rr(ctx, px - 29, y - 15, 58, 30, 9);
    ctx.fillStyle = 'rgba(6,22,16,0.88)';
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.8;
    ctx.stroke();
    drawGlyph(ctx, glyph, px - 14, y, 9, color);
    text(ctx, String(value), px + 9, y + 1, 19, '#ffffff', 'center', '900');
    void label;
  });
}

function hpBar(ctx, cx, y, w, hp, maxHp, color = '#e63946') {
  rr(ctx, cx - w / 2, y, w, 17, 8);
  ctx.fillStyle = 'rgba(0,0,0,0.62)';
  ctx.fill();
  const frac = Math.max(0, Math.min(1, hp / maxHp));
  if (frac > 0) {
    rr(ctx, cx - w / 2, y, Math.max(17, w * frac), 17, 8);
    ctx.fillStyle = color;
    ctx.fill();
  }
  rr(ctx, cx - w / 2, y, w, 17, 8);
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  text(ctx, `${hp} / ${maxHp}`, cx, y + 9.5, 15, '#ffffff', 'center', '900');
}

// ---------------------------------------------------------------- combat
function drawIntentBadge(ctx, run, enemy, x, y, t) {
  const label = intentLabel(enemy);
  if (!label) return;
  const kind = enemy.intent.kind;
  const colors = { attack: '#e63946', block: '#457b9d', buff: '#f2b544', debuff: '#9b5de5', summon: '#06d6a0' };
  const glyphs = { attack: 'swords', block: 'shield', buff: 'arrowUp', debuff: 'arrowDown', summon: 'horns' };
  const pulse = kind === 'attack' ? 1 + Math.sin(t * 5) * 0.05 : 1;
  const w = Math.max(96, label.length * 15 + 44) * pulse;
  const h = 40 * pulse;
  rr(ctx, x - w / 2, y - h / 2, w, h, 12);
  ctx.fillStyle = 'rgba(10,16,12,0.92)';
  ctx.fill();
  ctx.strokeStyle = colors[kind];
  ctx.lineWidth = 3;
  ctx.stroke();
  drawGlyph(ctx, glyphs[kind], x - w / 2 + 24, y, 12, colors[kind]);
  text(ctx, label, x + 14, y + 1, 23, '#ffffff', 'center', '900');
  if (hovered(run, x - w / 2, y - h / 2, w, h)) {
    run.tooltip = `${enemy.name} intends: ${intentDetail(enemy)}`;
  }
}

function drawCombat(ctx, run, t) {
  const combat = run.combat;
  drawBackdrop(ctx, t, combat.kind === 'boss' ? 'boss' : 'combat');
  drawTopBar(ctx, run, t);

  const shakeX = combat.shake > 0 ? (Math.random() - 0.5) * 14 * combat.shake : 0;
  const shakeY = combat.shake > 0 ? (Math.random() - 0.5) * 10 * combat.shake : 0;
  ctx.save();
  ctx.translate(shakeX, shakeY);

  // Turn banner + last log line
  const banner = combat.phase === 'player'
    ? `Turn ${combat.turn} — your move`
    : combat.phase === 'enemy' ? 'The briar beasts act…' : '';
  if (banner) shadowText(ctx, banner, 408, 84, 25, '#ffe29a');
  if (combat.log.length) {
    text(ctx, combat.log[combat.log.length - 1], 408, 112, 18, 'rgba(230,245,220,0.85)', 'center', '600');
  }

  // Hero
  drawHero(ctx, HERO_POS.x, HERO_POS.y - 96, 1.12, t, run.heroFlash > 0 ? 1 : 0);
  shadowText(ctx, 'You, the Botanist', HERO_POS.x, HERO_POS.y + 20, 19, '#d8f3dc');
  hpBar(ctx, HERO_POS.x, HERO_POS.y + 32, 168, run.hp, run.maxHp, '#57a773');
  statusPips(ctx, HERO_POS.x, HERO_POS.y + 64, [
    ['shield', combat.block, '#a8dadc'],
    ['drop', combat.poison, '#c77dff'],
    ['arrowUp', combat.strength, '#ef476f'],
    ['thorn', combat.thorns, '#a7c957'],
    ['heart', combat.regen, '#80ed99'],
    ['arrowDown', combat.weak, '#90e0a8'],
    ['bolt', combat.vuln, '#f4d35e'],
  ]);

  // Enemies
  const alive = combat.enemies;
  alive.forEach((enemy, i) => {
    const pos = enemyPos(i, alive.length);
    const lunge = enemy.lunge > 0 ? Math.sin((0.32 - enemy.lunge) / 0.32 * Math.PI) * -46 : 0;
    if (enemy.dead) {
      ctx.save();
      ctx.globalAlpha = 0.35;
      ctx.translate(pos.x, pos.y);
      ctx.rotate(1.35);
      ctx.translate(-pos.x, -pos.y);
      drawEnemy(ctx, enemy, pos.x, pos.y, t);
      ctx.restore();
      return;
    }
    // Targeting ring while a card is selected
    if (combat.selected >= 0 && combat.phase === 'player') {
      const pulse = 1 + Math.sin(t * 6) * 0.06;
      ctx.beginPath();
      ctx.ellipse(pos.x, pos.y - 66, 86 * pulse, 96 * pulse, 0, 0, 6.29);
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 4;
      ctx.setLineDash([12, 9]);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    drawEnemy(ctx, enemy, pos.x + lunge, pos.y, t);
    const badgeY = pos.y - 196 * enemy.scale - 26;
    drawIntentBadge(ctx, run, enemy, pos.x, badgeY, t);
    shadowText(ctx, enemy.name + (enemy.elite ? ' ★' : ''), pos.x, pos.y + 20, enemy.boss ? 23 : 19, enemy.boss ? '#ffb3c1' : '#ffe8d6');
    hpBar(ctx, pos.x, pos.y + 32, enemy.boss ? 230 : 168, enemy.hp, enemy.maxHp);
    statusPips(ctx, pos.x, pos.y + 64, [
      ['shield', enemy.block, '#a8dadc'],
      ['drop', enemy.poison, '#c77dff'],
      ['arrowUp', enemy.strength, '#ef476f'],
      ['arrowDown', enemy.weak, '#90e0a8'],
      ['bolt', enemy.vuln, '#f4d35e'],
    ]);
    hit(run, 'enemy', pos.x - 84, pos.y - 190 * enemy.scale, 168, 200 * enemy.scale, i);
  });

  // Floating combat text
  for (const f of combat.fx) {
    let fxPos = { x: HERO_POS.x, y: HERO_POS.y - 210 };
    if (f.target !== 'hero') {
      const idx = combat.enemies.indexOf(f.target);
      const pos = enemyPos(Math.max(0, idx), combat.enemies.length);
      fxPos = { x: pos.x, y: pos.y - 215 * f.target.scale };
    }
    const rise = f.t * 62;
    ctx.globalAlpha = Math.max(0, 1 - f.t / 1.15);
    shadowText(ctx, f.text, fxPos.x + Math.sin(f.seed * 20) * 22, fxPos.y - rise, f.big ? 40 : 28, f.color);
    ctx.globalAlpha = 1;
  }
  ctx.restore();

  // Piles + energy orb + end turn
  drawCardBack(ctx, 66, 622, 86, combat.drawPile.length, 'DRAW');
  drawCardBack(ctx, 1214, 622, 86, combat.discard.length, 'DISCARD');
  if (combat.exhaust.length) {
    text(ctx, `Exhaust ${combat.exhaust.length}`, 1180, 486, 16, '#cdbcec', 'center', '800');
  }
  const orbX = 178, orbY = 612, orbR = 46;
  const orb = ctx.createRadialGradient(orbX - 14, orbY - 14, 4, orbX, orbY, orbR);
  orb.addColorStop(0, '#fff3c4');
  orb.addColorStop(0.55, '#f2b544');
  orb.addColorStop(1, '#b97a12');
  ctx.beginPath(); ctx.arc(orbX, orbY, orbR, 0, 6.29);
  ctx.fillStyle = orb; ctx.fill();
  ctx.strokeStyle = '#7a4d00'; ctx.lineWidth = 3.5; ctx.stroke();
  text(ctx, `${combat.energy}/${combat.maxEnergy}`, orbX, orbY - 8, 30, '#3a2600', 'center', '900');
  text(ctx, 'ENERGY', orbX, orbY + 20, 15, '#5b3a00', 'center', '900');
  if (hovered(run, orbX - orbR, orbY - orbR, orbR * 2, orbR * 2)) {
    run.tooltip = 'Energy: spent to play cards, refills each turn.';
  }

  const endDisabled = combat.phase !== 'player';
  button(ctx, run, 'endTurn', 1092, 502, 176, 54, 'END TURN ▸', { primary: true, disabled: endDisabled, size: 23 });
  text(ctx, 'E / Space', 1180, 486, 15, 'rgba(230,245,220,0.75)', 'center', '700');

  // Hand of cards, fanned
  const hand = combat.hand;
  const cardW = hand.length > 7 ? 120 : 136;
  const spacing = hand.length > 1 ? Math.min(140, 720 / (hand.length - 1)) : 0;
  const startX = 630 - (spacing * (hand.length - 1)) / 2;
  hand.forEach((card, i) => {
    const view = cardView(card);
    const playable = combat.phase === 'player' && !view.unplayable && view.cost <= combat.energy;
    const cx = startX + i * spacing;
    const isHover = run.hoverCard === i && combat.phase === 'player';
    const isSelected = combat.selected === i;
    const lift = isSelected ? 42 : isHover ? 34 : 0;
    const cy = 602 - lift + Math.abs(i - (hand.length - 1) / 2) * 6;
    const rotation = (i - (hand.length - 1) / 2) * 0.045 * (isHover || isSelected ? 0.25 : 1);
    drawCard(ctx, card, cx, cy, cardW, {
      rotation,
      lifted: isHover || isSelected,
      selected: isSelected,
      dim: !playable,
      keyHint: String(i + 1),
    });
    hit(run, 'handCard', cx - cardW / 2, cy - (cardW * 1.4) / 2, cardW, cardW * 1.4, i);
  });
  if (combat.selected >= 0) {
    shadowText(ctx, 'Choose a target — click a beast (Esc to cancel)', 408, 142, 23, '#ffd166');
  }
}

// ---------------------------------------------------------------- map
function mapNodePos(node) {
  return { x: 118 + node.x * 916, y: 668 - node.y * 482 };
}

function drawMap(ctx, run, t) {
  drawBackdrop(ctx, t, 'map');
  drawTopBar(ctx, run, t);
  shadowText(ctx, 'THE BRIAR TOWER', 590, 92, 34, '#ffe29a');
  text(ctx, 'Choose your next room — every path climbs to the Verdant Creditor', 590, 122, 18, '#d8e8cf', 'center', '600');

  const reachable = new Set(run.reachableIds);
  // Paths
  for (const node of run.map.nodes) {
    const a = mapNodePos(node);
    for (const nextId of node.next) {
      const next = run.map.nodes.find((n) => n.id === nextId);
      const b = mapNodePos(next);
      const lit = node.id === run.nodeId && reachable.has(nextId);
      const walked = node.visited && next.visited;
      ctx.strokeStyle = lit ? 'rgba(255,209,102,0.95)' : walked ? 'rgba(167,201,87,0.8)' : 'rgba(216,232,207,0.28)';
      ctx.lineWidth = lit ? 4.5 : 2.6;
      ctx.setLineDash(lit || walked ? [] : [7, 7]);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.quadraticCurveTo((a.x + b.x) / 2, (a.y + b.y) / 2 - 8, b.x, b.y);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  // Floor numbers
  for (let f = 1; f <= 15; f++) {
    const y = 668 - ((f - 1) / 14) * 482;
    text(ctx, String(f), 84, y, 16, 'rgba(216,232,207,0.65)', 'center', '800');
  }
  // Nodes
  for (const node of run.map.nodes) {
    const pos = mapNodePos(node);
    const kind = NODE_KINDS[node.kind];
    const isReachable = reachable.has(node.id);
    const isCurrent = node.id === run.nodeId;
    const r = node.kind === 'boss' ? 32 : 19;
    if (isReachable) {
      const pulse = 1 + Math.sin(t * 4.5) * 0.14;
      ctx.beginPath(); ctx.arc(pos.x, pos.y, r * 1.45 * pulse, 0, 6.29);
      ctx.fillStyle = 'rgba(255,209,102,0.22)';
      ctx.fill();
    }
    ctx.beginPath(); ctx.arc(pos.x, pos.y, r, 0, 6.29);
    const grad = ctx.createRadialGradient(pos.x - r * 0.35, pos.y - r * 0.35, 2, pos.x, pos.y, r);
    grad.addColorStop(0, shade(kind.hue, 1.5));
    grad.addColorStop(1, shade(kind.hue, 0.6));
    ctx.fillStyle = node.visited && !isCurrent ? shade(kind.hue, 0.45) : grad;
    ctx.fill();
    ctx.strokeStyle = isCurrent ? '#ffffff' : isReachable ? '#ffd166' : 'rgba(0,0,0,0.55)';
    ctx.lineWidth = isCurrent || isReachable ? 3.5 : 2;
    ctx.stroke();
    drawGlyph(ctx, kind.glyph, pos.x, pos.y, r * 0.52, node.visited && !isCurrent ? 'rgba(255,255,255,0.55)' : '#ffffff');
    if (isCurrent) {
      drawHero(ctx, pos.x + 44, pos.y - 6, 0.34, t, 0);
    }
    if (node.kind === 'boss') {
      shadowText(ctx, kind.label, pos.x, pos.y + r + 15, 19, '#ffb3c1');
    } else if (isReachable) {
      shadowText(ctx, kind.label, pos.x, pos.y - r - 13, 16, '#ffd166');
    }
    if (isReachable) hit(run, 'mapNode', pos.x - r - 6, pos.y - r - 6, (r + 6) * 2, (r + 6) * 2, node.id);
    if (hovered(run, pos.x - r, pos.y - r, r * 2, r * 2)) {
      const desc = {
        battle: 'Battle: fight briar beasts, win gold and a card.',
        elite: 'ELITE: a hard fight for a relic and rich spoils.',
        rest: 'Rest: heal, or upgrade a card (+).',
        shop: 'Shop: buy cards, a relic, potions, or remove a card.',
        event: 'Event: a strange choice with a trade-off.',
        treasure: 'Treasure: a free relic waits.',
        boss: 'BOSS: The Verdant Creditor. Settle the debt or die.',
      }[node.kind];
      run.tooltip = `Floor ${node.floor} — ${desc}`;
    }
  }
  // Legend
  panel(ctx, 1096, 150, 164, 330);
  text(ctx, 'LEGEND', 1178, 178, 19, '#ffe29a', 'center', '900');
  Object.entries(NODE_KINDS).forEach(([key, kind], i) => {
    const y = 214 + i * 40;
    ctx.beginPath(); ctx.arc(1128, y, 15, 0, 6.29);
    ctx.fillStyle = kind.hue; ctx.fill();
    drawGlyph(ctx, kind.glyph, 1128, y, 8, '#ffffff');
    text(ctx, kind.label, 1152, y + 1, 17, '#f5ecd7', 'left', '700');
    void key;
  });
  text(ctx, `Seed ${run.seedLabel}`, 1178, 512, 15, 'rgba(216,232,207,0.7)', 'center', '600');
}

// ---------------------------------------------------------------- choice screens
function screenTitle(ctx, title, sub) {
  shadowText(ctx, title, W / 2, 108, 42, '#ffe29a');
  if (sub) text(ctx, sub, W / 2, 146, 20, '#d8e8cf', 'center', '600');
}

function drawReward(ctx, run, t) {
  drawBackdrop(ctx, t, 'combat');
  drawTopBar(ctx, run, t);
  screenTitle(ctx, 'VICTORY!', run.rewardLine);
  drawHero(ctx, 168, 470, 1.05, t, 0);
  panel(ctx, 300, 196, 680, 356, 'rgba(10,32,24,0.55)');
  const cards = run.offerCards;
  const spacing = 216;
  const startX = W / 2 - ((cards.length - 1) * spacing) / 2;
  cards.forEach((card, i) => {
    const cx = startX + i * spacing;
    const hov = hovered(run, cx - 90, 238, 180, 252);
    drawCard(ctx, card, cx, 374 - (hov ? 16 : 0), 180, { lifted: hov, selected: hov });
    hit(run, 'rewardCard', cx - 90, 238, 180, 252, i);
  });
  text(ctx, 'Choose 1 card to add to your deck', W / 2, 584, 22, '#f5ecd7', 'center', '800');
  button(ctx, run, 'skipReward', W / 2 - 110, 612, 220, 54, 'Skip card ▸', { size: 21 });
}

function drawShop(ctx, run, t) {
  drawBackdrop(ctx, t, 'map');
  drawTopBar(ctx, run, t);
  screenTitle(ctx, 'THE UNDERGROWTH MARKET', `A mole in a waistcoat sells what the tower dropped. You have ${run.gold} gold.`);
  const shop = run.shop;
  shop.cards.forEach((slot, i) => {
    const cx = 196 + i * 188;
    if (slot.sold) {
      text(ctx, 'SOLD', cx, 360, 26, 'rgba(255,255,255,0.4)', 'center', '900');
      return;
    }
    const afford = run.gold >= slot.price;
    const hov = hovered(run, cx - 78, 240, 156, 218);
    drawCard(ctx, slot.card, cx, 356 - (hov && afford ? 12 : 0), 156, { lifted: hov, dim: !afford });
    drawGlyph(ctx, 'coin', cx - 34, 492, 13, '#ffd166');
    text(ctx, `${slot.price}`, cx + 8, 493, 24, afford ? '#ffe29a' : '#ff8fa3', 'left', '900');
    if (afford) hit(run, 'shopCard', cx - 78, 240, 156, 270, i);
  });
  // Relic + potion + removal row
  panel(ctx, 150, 536, 300, 128);
  if (shop.relic && !shop.relic.sold) {
    drawGlyph(ctx, RELICS[shop.relic.id].glyph, 196, 586, 24, RELICS[shop.relic.id].hue);
    text(ctx, RELICS[shop.relic.id].name, 232, 572, 20, '#ffe29a', 'left', '900');
    wrapText(ctx, RELICS[shop.relic.id].text, 200, 15).slice(0, 2).forEach((line, i) => {
      text(ctx, line, 232, 598 + i * 19, 15, '#d8e8cf', 'left', '600');
    });
    button(ctx, run, 'shopRelic', 322, 614, 112, 38, `${shop.relic.price} gold`, { size: 17, disabled: run.gold < shop.relic.price });
  } else text(ctx, 'Relic sold out', 300, 600, 20, 'rgba(255,255,255,0.45)', 'center', '800');

  panel(ctx, 490, 536, 300, 128);
  if (shop.potion && !shop.potion.sold) {
    drawGlyph(ctx, POTIONS[shop.potion.id].glyph, 536, 586, 24, POTIONS[shop.potion.id].hue);
    text(ctx, POTIONS[shop.potion.id].name, 572, 572, 20, '#ffe29a', 'left', '900');
    text(ctx, POTIONS[shop.potion.id].text, 572, 600, 16, '#d8e8cf', 'left', '600');
    button(ctx, run, 'shopPotion', 662, 614, 112, 38, `${shop.potion.price} gold`, {
      size: 17, disabled: run.gold < shop.potion.price || run.potions.length >= 3,
    });
  } else text(ctx, 'Potion sold out', 640, 600, 20, 'rgba(255,255,255,0.45)', 'center', '800');

  panel(ctx, 830, 536, 300, 128);
  drawGlyph(ctx, 'swords', 876, 586, 22, '#ff8fa3');
  text(ctx, 'Card Removal', 912, 572, 20, '#ffe29a', 'left', '900');
  text(ctx, 'Prune one card from your deck.', 912, 600, 16, '#d8e8cf', 'left', '600');
  button(ctx, run, 'shopRemove', 1002, 614, 112, 38, `${shop.removePrice} gold`, {
    size: 17, disabled: run.gold < shop.removePrice || shop.removed,
  });
  button(ctx, run, 'leaveShop', 1052, 196, 180, 52, 'Leave ▸', { primary: true, size: 21 });
}

function drawRest(ctx, run, t) {
  drawBackdrop(ctx, t, 'map');
  drawTopBar(ctx, run, t);
  screenTitle(ctx, 'A QUIET CLEARING', 'Fireflies, soft moss, and a moment to breathe before the climb resumes.');
  // Campfire
  const fx = W / 2, fy = 330;
  ctx.strokeStyle = '#5b3a1e'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(fx - 52, fy + 42); ctx.lineTo(fx + 52, fy + 18); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(fx + 52, fy + 42); ctx.lineTo(fx - 52, fy + 18); ctx.stroke();
  for (let i = 0; i < 3; i++) {
    const flick = Math.sin(t * 9 + i * 2.1) * 7;
    ctx.fillStyle = ['#f97316', '#f2b544', '#ffe29a'][i];
    ctx.beginPath();
    ctx.moveTo(fx - 34 + i * 12, fy + 30);
    ctx.quadraticCurveTo(fx - 20 + i * 12 + flick, fy - 30 - i * 6, fx + flick, fy - 74 + i * 16);
    ctx.quadraticCurveTo(fx + 24 - i * 8 + flick, fy - 26, fx + 34 - i * 12, fy + 30);
    ctx.closePath(); ctx.fill();
  }
  drawHero(ctx, fx - 190, fy - 30, 0.95, t, 0);
  const healAmt = Math.floor(run.maxHp * 0.3);
  panel(ctx, 250, 452, 360, 168);
  text(ctx, 'REST', 430, 492, 28, '#ffe29a', 'center', '900');
  text(ctx, `Heal ${healAmt} HP (30% of max)`, 430, 532, 21, '#f5ecd7', 'center', '700');
  text(ctx, `Now ${run.hp} / ${run.maxHp} HP`, 430, 562, 18, '#d8e8cf', 'center', '600');
  button(ctx, run, 'restHeal', 340, 578, 180, 0 + 0, '', { disabled: true }); // spacer (no-op hit)
  run.hits.pop();
  hit(run, 'restHeal', 250, 452, 360, 168);
  panel(ctx, 670, 452, 360, 168);
  text(ctx, 'GRAFT', 850, 492, 28, '#ffe29a', 'center', '900');
  text(ctx, 'Upgrade one card in your deck (+)', 850, 532, 21, '#f5ecd7', 'center', '700');
  text(ctx, 'Stronger numbers, same cost', 850, 562, 18, '#d8e8cf', 'center', '600');
  hit(run, 'restUpgrade', 670, 452, 360, 168);
}

function drawEvent(ctx, run, t) {
  drawBackdrop(ctx, t, 'map');
  drawTopBar(ctx, run, t);
  const ev = run.event;
  screenTitle(ctx, ev.title, null);
  panel(ctx, 290, 180, 700, 190);
  wrapText(ctx, ev.body, 620, 22).slice(0, 6).forEach((line, i) => {
    text(ctx, line, W / 2, 226 + i * 30, 22, '#f5ecd7', 'center', '600');
  });
  ev.choices.forEach((choice, i) => {
    const y = 410 + i * 78;
    button(ctx, run, 'eventChoice', 340, y, 600, 62, choice.label, { size: 21, data: i, disabled: choice.disabled });
    if (choice.hint) text(ctx, choice.hint, W / 2, y + 76, 15, 'rgba(216,232,207,0.75)', 'center', '600');
  });
}

function drawTreasure(ctx, run, t) {
  drawBackdrop(ctx, t, 'map');
  drawTopBar(ctx, run, t);
  screenTitle(ctx, 'TREASURE', 'Something glitters in the roots…');
  const cx = W / 2, cy = 360;
  const glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, 240);
  glow.addColorStop(0, 'rgba(255,209,102,0.5)');
  glow.addColorStop(1, 'rgba(255,209,102,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(cx - 240, cy - 240, 480, 480);
  drawGlyph(ctx, 'chest', cx, cy + 40, 92, '#b07d2b');
  if (run.treasureRelic) {
    drawGlyph(ctx, RELICS[run.treasureRelic].glyph, cx, cy - 92 + Math.sin(t * 2.4) * 7, 40, RELICS[run.treasureRelic].hue);
    shadowText(ctx, RELICS[run.treasureRelic].name, cx, 512, 32, '#ffe29a');
    text(ctx, RELICS[run.treasureRelic].text, cx, 550, 21, '#f5ecd7', 'center', '700');
    button(ctx, run, 'takeTreasure', cx - 130, 584, 260, 56, 'Take relic ▸', { primary: true, size: 22 });
  } else {
    shadowText(ctx, `+${run.treasureGold} gold`, cx, 512, 34, '#ffe29a');
    button(ctx, run, 'takeTreasure', cx - 130, 584, 260, 56, 'Take gold ▸', { primary: true, size: 22 });
  }
}

// Deck list / upgrade picker / removal picker share this grid.
function drawDeckGrid(ctx, run, t, title, sub, pickMode) {
  drawBackdrop(ctx, t, 'map');
  drawTopBar(ctx, run, t);
  screenTitle(ctx, title, sub);
  const sorted = [...run.deck].sort((a, b) => {
    const va = cardView(a), vb = cardView(b);
    return va.cost - vb.cost || va.displayName.localeCompare(vb.displayName);
  });
  const cols = 6;
  const cw = 196, ch = 64;
  sorted.slice(0, 36).forEach((card, i) => {
    const view = cardView(card);
    const x = 52 + (i % cols) * (cw + 8);
    const y = 186 + Math.floor(i / cols) * (ch + 8);
    const pickable = pickMode === 'upgrade' ? !card.upgraded : pickMode === 'remove' ? true : false;
    const hov = hovered(run, x, y, cw, ch);
    rr(ctx, x, y, cw, ch, 10);
    ctx.fillStyle = hov && pickable ? 'rgba(255,209,102,0.28)' : 'rgba(10,32,24,0.9)';
    ctx.fill();
    ctx.strokeStyle = RARITY_COLORS[view.rarity];
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.beginPath(); ctx.arc(x + 24, y + 24, 16, 0, 6.29);
    ctx.fillStyle = '#f2b544'; ctx.fill();
    text(ctx, String(view.cost), x + 24, y + 25, 19, '#3a2600', 'center', '900');
    text(ctx, view.displayName, x + 48, y + 22, 17.5, '#f5ecd7', 'left', '800');
    text(ctx, TYPE_LABELS[view.type], x + 48, y + 45, 14, '#a8c3a0', 'left', '700');
    if (hov) run.tooltip = `${view.displayName} (${view.cost}): ${view.text}`;
    if (pickable) hit(run, pickMode === 'upgrade' ? 'upgradeCard' : 'removeCard', x, y, cw, ch, card.uid);
  });
  if (sorted.length > 36) text(ctx, `…and ${sorted.length - 36} more`, W / 2, 660, 17, '#d8e8cf');
  button(ctx, run, 'closeDeck', W / 2 - 110, 646, 220, 50, pickMode ? 'Cancel' : 'Close ▸', { size: 20 });
}

function drawTitle(ctx, run, t) {
  drawBackdrop(ctx, t, 'boss');
  // Beasts looming either side, hero centre
  const pup = { art: 'pup', hue: '#6a994e', scale: 1.25, flash: 0, wobble: 1 };
  const moth = { art: 'moth', hue: '#9b5de5', scale: 1.2, flash: 0, wobble: 3 };
  const golem = { art: 'golem', hue: '#386641', scale: 1.15, flash: 0, wobble: 5 };
  drawEnemy(ctx, golem, 150, 560, t);
  drawEnemy(ctx, pup, 330, 572, t);
  drawEnemy(ctx, moth, 1130, 556, t);
  drawHero(ctx, 640, 442, 1.5, t, 0);
  shadowText(ctx, 'THORNLEDGER', W / 2, 118, 88, '#ffe29a');
  shadowText(ctx, 'Pay the Verdant Debt', W / 2, 178, 34, '#a7c957');
  text(ctx, 'A roguelike deckbuilder: climb 15 floors of the living briar tower,', W / 2, 226, 21, '#f5ecd7', 'center', '600');
  text(ctx, 'plant seeds and spores, read every beast\'s intent, and settle with the Creditor.', W / 2, 254, 21, '#f5ecd7', 'center', '600');
  button(ctx, run, 'startRun', W / 2 - 170, 560, 340, 68, '▶  START THE CLIMB', { primary: true, size: 27 });
  text(ctx, 'Mouse + keyboard · 1-9 select card · E end turn · D deck · H help · M mute', W / 2, 662, 18, 'rgba(230,245,220,0.85)', 'center', '600');
  text(ctx, `Seed ${run.seedLabel} — add ?seed=N to the address for a different tower`, W / 2, 690, 16, 'rgba(230,245,220,0.6)', 'center', '600');
}

function drawEnd(ctx, run, t, won) {
  drawBackdrop(ctx, t, won ? 'map' : 'boss');
  if (won) drawHero(ctx, W / 2, 330, 1.6, t, 0);
  else {
    const creditor = { art: 'creditor', hue: '#1b4332', scale: 1.1, flash: 0, wobble: 0 };
    drawEnemy(ctx, creditor, W / 2, 452, t);
  }
  shadowText(ctx, won ? 'THE DEBT IS PAID!' : 'THE BRIAR CLAIMS YOU', W / 2, 104, 54, won ? '#ffe29a' : '#ff8fa3');
  text(ctx, won
    ? 'The Verdant Creditor stamps your ledger PAID and wilts into compost. Dawn breaks over the tower.'
    : `You fell on floor ${run.floor}. The tower keeps your seeds for the next gardener.`,
  W / 2, 152, 20, '#f5ecd7', 'center', '600');
  panel(ctx, W / 2 - 260, 470, 520, 118);
  const s = run.stats;
  text(ctx, `Floors climbed ${run.floor} / 15      Beasts composted ${s.kills}`, W / 2, 502, 21, '#f5ecd7', 'center', '700');
  text(ctx, `Cards played ${s.cardsPlayed}      Turns taken ${s.turns}      Deck ${run.deck.length} cards`, W / 2, 538, 21, '#f5ecd7', 'center', '700');
  button(ctx, run, 'newRun', W / 2 - 170, 612, 340, 62, '↻  NEW RUN (new seed)', { primary: true, size: 24 });
}

function drawHelp(ctx, run) {
  ctx.fillStyle = 'rgba(4,14,10,0.72)';
  ctx.fillRect(0, 0, W, H);
  panel(ctx, 240, 70, 800, 580);
  shadowText(ctx, 'HOW TO PLAY THORNLEDGER', W / 2, 118, 34, '#ffe29a');
  const lines = [
    ['Goal', 'Climb 15 floors and defeat The Verdant Creditor. Death ends the run.'],
    ['Map', 'Click a glowing room: Battle, Elite, Rest, Shop, Event, Treasure, Boss.'],
    ['Combat', 'You have 3 Energy and draw 5 cards each turn. Click a card, then'],
    ['', 'click a beast to aim it. Self/all cards play at once. E ends the turn.'],
    ['Intents', 'The badge over each beast is its next move: ATK damage, BLK block,'],
    ['', 'BUFF, HEX (debuff) or CALL (summon). Plan your Block around it!'],
    ['Statuses', 'Poison ticks each turn · Vulnerable +50% damage taken · Weak -25%'],
    ['', 'damage dealt · Strength +damage · Thorns bites attackers · Regen heals.'],
    ['Deck', 'Win cards after battles, upgrade (+) at Rest, prune at the Shop.'],
    ['Keys', '1-9 select card · E/Space end turn · D deck · H help · M mute · Esc cancel.'],
  ];
  lines.forEach(([head, body], i) => {
    const y = 172 + i * 40;
    if (head) text(ctx, head, 300, y, 20, '#a7c957', 'left', '900');
    text(ctx, body, 440, y, 19.5, '#f5ecd7', 'left', '600');
  });
  button(ctx, run, 'closeHelp', W / 2 - 110, 576, 220, 52, 'Close ▸', { primary: true, size: 21 });
}

function drawTooltip(ctx, run) {
  if (!run.tooltip) return;
  const lines = wrapText(ctx, run.tooltip, 420, 17);
  const w = 452;
  const h = lines.length * 23 + 20;
  let x = Math.min(W - w - 12, Math.max(12, run.mouse.x + 18));
  let y = Math.min(H - h - 12, run.mouse.y + 22);
  if (run.mouse.y > H - 160) y = run.mouse.y - h - 14;
  panel(ctx, x, y, w, h, 'rgba(8,24,18,0.96)');
  lines.forEach((line, i) => text(ctx, line, x + 16, y + 22 + i * 23, 17, '#f5ecd7', 'left', '600'));
}

// Main entry: draw the current screen plus overlays, rebuild hit regions.
export function draw(ctx, run, t) {
  run.hits = [];
  run.tooltip = null;
  switch (run.screen) {
    case 'title': drawTitle(ctx, run, t); break;
    case 'map': drawMap(ctx, run, t); break;
    case 'combat': drawCombat(ctx, run, t); break;
    case 'reward': drawReward(ctx, run, t); break;
    case 'shop': drawShop(ctx, run, t); break;
    case 'rest': drawRest(ctx, run, t); break;
    case 'event': drawEvent(ctx, run, t); break;
    case 'treasure': drawTreasure(ctx, run, t); break;
    case 'deck': drawDeckGrid(ctx, run, t, 'YOUR DECK', `${run.deck.length} cards — hover for rules`, null); break;
    case 'upgrade': drawDeckGrid(ctx, run, t, 'GRAFT A CARD', 'Choose one card to upgrade (+)', 'upgrade'); break;
    case 'remove': drawDeckGrid(ctx, run, t, 'PRUNE YOUR DECK', 'Choose one card to remove forever', 'remove'); break;
    case 'gameover': drawEnd(ctx, run, t, false); break;
    case 'victory': drawEnd(ctx, run, t, true); break;
    default: drawTitle(ctx, run, t); break;
  }
  if (run.helpOpen) drawHelp(ctx, run);
  drawTooltip(ctx, run);
}

export { CARDS };
