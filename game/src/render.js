// Canvas painting for The Lantern Keeper of Kampung Senja.
// Everything is drawn in code — no images, no network. The scene is a
// painted dusk square: gradient sky, early stars, a low moon, distant
// rooftops, a banyan tree, the keeper's hut, the old well, three lantern
// posts, and Nara the lantern keeper standing in the square.
// render(ctx, state, t) is deterministic for a fixed state and time t;
// the screenshot mode passes a fixed t so every shot is reproducible.

import { FIREFLY_ANCHORS, H, HOTSPOTS, INVENTORY, INTRO_LINE, LANTERNS, OBJECTIVE, STARS, SUBTITLE, TITLE, W } from './config.js';
import { elapsedSeconds, hotspotById, litCount } from './world.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function text(ctx, str, x, y, font, color, align = 'left') {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

function wrapText(ctx, str, x, y, maxW, lineH, font, color) {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = 'left';
  const words = str.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineH;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, cy);
  return cy;
}

// --- sky, ground, distant village ------------------------------------------

function drawSky(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, 430);
  g.addColorStop(0, '#241a4d');
  g.addColorStop(0.45, '#5b2f6e');
  g.addColorStop(0.75, '#c65f6e');
  g.addColorStop(1, '#f2a35e');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, 430);

  for (const s of STARS) {
    const a = 0.35 + 0.65 * Math.abs(Math.sin(t * 0.0006 + s.ph));
    ctx.globalAlpha = a;
    ctx.fillStyle = '#fff6d8';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Low moon, half-hidden by dusk cloud.
  ctx.fillStyle = '#ffeec2';
  ctx.beginPath();
  ctx.arc(1120, 92, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c98f';
  ctx.beginPath();
  ctx.arc(1110, 84, 7, 0, Math.PI * 2);
  ctx.arc(1130, 100, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(91, 47, 110, 0.55)';
  ellipse(ctx, 1140, 128, 90, 14);
  ellipse(ctx, 1060, 120, 60, 10);

  // Distant rooftops and a mosque dome on the horizon.
  ctx.fillStyle = '#2c1f52';
  const roofs = [
    [0, 350, 180, 60], [170, 360, 150, 50], [310, 345, 190, 65],
    [880, 355, 170, 55], [1040, 348, 240, 62],
  ];
  for (const [x, y, w, h] of roofs) {
    ctx.fillRect(x, y, w, h);
    ctx.beginPath();
    ctx.moveTo(x - 8, y);
    ctx.lineTo(x + w / 2, y - 26);
    ctx.lineTo(x + w + 8, y);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#2c1f52';
  ctx.beginPath();
  ctx.arc(640, 350, 34, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(636, 300, 8, 52);
  ctx.beginPath();
  ctx.arc(640, 296, 5, 0, Math.PI * 2);
  ctx.fill();
  // Warm windows in the distance.
  ctx.fillStyle = '#ffca6a';
  for (const [x, y] of [[40, 372], [90, 372], [200, 378], [360, 368], [920, 374], [1100, 370]]) {
    ctx.fillRect(x, y, 12, 14);
  }
}

function drawGround(ctx) {
  const g = ctx.createLinearGradient(0, 400, 0, H);
  g.addColorStop(0, '#4a3350');
  g.addColorStop(0.5, '#3a2a44');
  g.addColorStop(1, '#241a30');
  ctx.fillStyle = g;
  ctx.fillRect(0, 400, W, H - 400);
  // Stone path through the square.
  ctx.fillStyle = '#5d4763';
  ctx.beginPath();
  ctx.moveTo(560, 420);
  ctx.lineTo(720, 420);
  ctx.lineTo(820, 620);
  ctx.lineTo(460, 620);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(30, 18, 40, 0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    const y = 440 + i * 36;
    ctx.beginPath();
    ctx.moveTo(560 + i * 6, y);
    ctx.lineTo(720 - i * 6, y);
    ctx.stroke();
  }
  // Grass tufts.
  ctx.strokeStyle = '#2f6b3a';
  ctx.lineWidth = 2;
  for (const [x, y] of [[40, 470], [150, 560], [1230, 480], [1150, 580], [330, 600], [950, 610]]) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 6, y - 14);
    ctx.moveTo(x, y);
    ctx.lineTo(x, y - 16);
    ctx.moveTo(x, y);
    ctx.lineTo(x + 6, y - 13);
    ctx.stroke();
  }
}

// --- the banyan tree ---------------------------------------------------------

function drawBanyan(ctx, t, firefliesAwake) {
  // Trunk and roots.
  ctx.fillStyle = '#4a2f22';
  ctx.beginPath();
  ctx.moveTo(1000, 430);
  ctx.bezierCurveTo(990, 330, 1010, 260, 1040, 190);
  ctx.bezierCurveTo(1050, 160, 1090, 150, 1110, 170);
  ctx.bezierCurveTo(1140, 200, 1150, 300, 1160, 430);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5a3a28';
  for (const [x, w] of [[990, 26], [1040, 30], [1090, 26], [1140, 30]]) {
    ctx.beginPath();
    ctx.moveTo(x, 430);
    ctx.quadraticCurveTo(x + 8, 460, x + w, 470);
    ctx.lineTo(x + w + 8, 430);
    ctx.closePath();
    ctx.fill();
  }
  // Hanging vines.
  ctx.strokeStyle = '#3d6b34';
  ctx.lineWidth = 3;
  for (const [x, len] of [[930, 90], [980, 120], [1180, 110], [1215, 80]]) {
    ctx.beginPath();
    ctx.moveTo(x, 200);
    ctx.quadraticCurveTo(x + 8, 200 + len / 2, x - 4, 200 + len);
    ctx.stroke();
  }
  // Canopy: layered green blobs.
  const blobs = [
    [960, 150, 110, 62], [1040, 110, 130, 70], [1140, 120, 120, 66],
    [1210, 160, 90, 55], [900, 190, 80, 48], [1090, 170, 120, 60],
  ];
  for (const [x, y, rx, ry] of blobs) {
    ctx.fillStyle = '#2f6b34';
    ellipse(ctx, x, y, rx, ry);
  }
  for (const [x, y, rx, ry] of [[990, 130, 80, 44], [1100, 100, 90, 48], [1160, 150, 80, 42]]) {
    ctx.fillStyle = '#3f7d3e';
    ellipse(ctx, x, y, rx, ry);
  }
  // Fireflies, asleep as dim dots, awake as drifting green-gold sparks.
  for (const f of FIREFLY_ANCHORS) {
    const wob = firefliesAwake ? Math.sin(t * 0.001 * f.sp + f.ph) * 26 : 0;
    const bob = firefliesAwake ? Math.cos(t * 0.0013 * f.sp + f.ph) * 16 : 0;
    const a = firefliesAwake ? 0.55 + 0.45 * Math.sin(t * 0.004 + f.ph) : 0.25;
    ctx.globalAlpha = Math.max(0.08, a);
    ctx.fillStyle = firefliesAwake ? '#d8ff7a' : '#8a9a6a';
    ctx.beginPath();
    ctx.arc(f.x + wob, f.y + bob, firefliesAwake ? 3.2 : 2, 0, Math.PI * 2);
    ctx.fill();
    if (firefliesAwake) {
      ctx.globalAlpha = a * 0.25;
      ctx.beginPath();
      ctx.arc(f.x + wob, f.y + bob, 9, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}

// --- the keeper's hut -------------------------------------------------------

function drawHut(ctx, open) {
  // Walls.
  ctx.fillStyle = '#7a4a2e';
  ctx.fillRect(480, 330, 190, 110);
  ctx.fillStyle = '#8f5a38';
  ctx.fillRect(480, 330, 190, 12);
  // Timber frame.
  ctx.strokeStyle = '#4a2a16';
  ctx.lineWidth = 4;
  ctx.strokeRect(480, 330, 190, 110);
  ctx.beginPath();
  ctx.moveTo(575, 330);
  ctx.lineTo(575, 440);
  ctx.moveTo(480, 385);
  ctx.lineTo(670, 385);
  ctx.stroke();
  // Thatched roof.
  ctx.fillStyle = '#a87c3a';
  ctx.beginPath();
  ctx.moveTo(462, 336);
  ctx.lineTo(575, 268);
  ctx.lineTo(688, 336);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#7c5a24';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(500 + i * 30, 322 - i * 5);
    ctx.lineTo(500 + i * 30, 336);
    ctx.stroke();
  }
  // Window with warm light.
  ctx.fillStyle = open ? '#ffd27a' : '#3a2415';
  ctx.fillRect(620, 352, 34, 30);
  ctx.strokeStyle = '#4a2a16';
  ctx.lineWidth = 3;
  ctx.strokeRect(620, 352, 34, 30);
  ctx.beginPath();
  ctx.moveTo(637, 352);
  ctx.lineTo(637, 382);
  ctx.stroke();
  // Door.
  if (open) {
    ctx.fillStyle = '#ffd27a';
    ctx.fillRect(516, 372, 46, 68);
    ctx.fillStyle = '#5a3418';
    ctx.beginPath();
    ctx.moveTo(562, 372);
    ctx.lineTo(596, 384);
    ctx.lineTo(596, 440);
    ctx.lineTo(562, 440);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#2c1a0c';
    ctx.beginPath();
    ctx.arc(588, 408, 3, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#5a3418';
    ctx.fillRect(516, 372, 46, 68);
    ctx.strokeStyle = '#3a2010';
    ctx.lineWidth = 3;
    ctx.strokeRect(516, 372, 46, 68);
    ctx.beginPath();
    ctx.moveTo(539, 372);
    ctx.lineTo(539, 440);
    ctx.stroke();
    // Brass padlock.
    ctx.fillStyle = '#d9a441';
    roundRect(ctx, 532, 398, 16, 14, 3);
    ctx.fill();
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(540, 398, 6, Math.PI, 0);
    ctx.stroke();
  }
  // Lantern by the door.
  ctx.fillStyle = '#c65f6e';
  ellipse(ctx, 668, 402, 8, 11);
  ctx.fillStyle = '#ffd27a';
  ellipse(ctx, 668, 402, 4, 6);
}

// --- the old well -----------------------------------------------------------

function drawWell(ctx, t) {
  // Stone ring.
  ctx.fillStyle = '#6d6a72';
  ctx.beginPath();
  ctx.ellipse(161, 470, 66, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8d8a94';
  ctx.beginPath();
  ctx.ellipse(161, 462, 66, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#101826';
  ctx.beginPath();
  ctx.ellipse(161, 462, 50, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(150, 190, 255, 0.35)';
  ctx.beginPath();
  ctx.ellipse(152, 460, 22, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Wooden posts and little roof.
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(102, 392, 10, 74);
  ctx.fillRect(210, 392, 10, 74);
  ctx.fillStyle = '#a87c3a';
  ctx.beginPath();
  ctx.moveTo(88, 398);
  ctx.lineTo(161, 352);
  ctx.lineTo(234, 398);
  ctx.closePath();
  ctx.fill();
  // Rope and bucket, gently swaying.
  const sway = Math.sin(t * 0.0012) * 4;
  ctx.strokeStyle = '#cbb28a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(161, 356);
  ctx.lineTo(161 + sway, 428);
  ctx.stroke();
  ctx.fillStyle = '#7a4a2e';
  ctx.fillRect(150 + sway, 428, 22, 16);
  ctx.strokeStyle = '#4a2a16';
  ctx.lineWidth = 2;
  ctx.strokeRect(150 + sway, 428, 22, 16);
  // A frog on the rim, because every old well has one.
  ctx.fillStyle = '#4f8f3a';
  ellipse(ctx, 205, 444, 9, 6);
  ctx.beginPath();
  ctx.arc(200, 438, 3.5, 0, Math.PI * 2);
  ctx.arc(210, 438, 3.5, 0, Math.PI * 2);
  ctx.fill();
}

// --- lantern posts ----------------------------------------------------------

function drawLantern(ctx, lan, lit, t) {
  const { x, y } = lan;
  // Post.
  ctx.fillStyle = '#3a2418';
  ctx.fillRect(x - 4, y + 58, 8, 96);
  ctx.fillStyle = '#5a3a22';
  ctx.beginPath();
  ctx.moveTo(x - 14, y + 58);
  ctx.lineTo(x + 14, y + 58);
  ctx.lineTo(x + 8, y + 74);
  ctx.lineTo(x - 8, y + 74);
  ctx.closePath();
  ctx.fill();
  // Hanging arm.
  ctx.strokeStyle = '#3a2418';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x, y + 62);
  ctx.quadraticCurveTo(x + 26, y + 40, x + 34, y + 18);
  ctx.stroke();
  // Glow halo when lit.
  if (lit) {
    const pulse = 0.75 + 0.25 * Math.sin(t * 0.002 + lan.id * 2);
    const g = ctx.createRadialGradient(x + 34, y + 30, 6, x + 34, y + 30, 120);
    g.addColorStop(0, `rgba(255, 190, 90, ${0.55 * pulse})`);
    g.addColorStop(1, 'rgba(255, 190, 90, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x + 34, y + 30, 120, 0, Math.PI * 2);
    ctx.fill();
  }
  // Paper lantern body.
  const cx = x + 34;
  const cy = y + 30;
  ctx.fillStyle = lit ? '#ff9d4d' : '#b8a89a';
  ellipse(ctx, cx, cy, 30, 36);
  ctx.strokeStyle = lit ? '#d96f2a' : '#8a7a6e';
  ctx.lineWidth = 2;
  for (const dy of [-22, -8, 6, 20]) {
    ctx.beginPath();
    ctx.ellipse(cx, cy + dy, 30 - Math.abs(dy) * 0.45, 3, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#7a4a2e';
  ctx.fillRect(cx - 10, cy - 42, 20, 8);
  ctx.fillRect(cx - 8, cy + 34, 16, 8);
  if (lit) {
    // Flame core.
    ctx.fillStyle = '#fff3c2';
    ellipse(ctx, cx, cy, 10, 14);
    ctx.fillStyle = '#ffb347';
    ellipse(ctx, cx, cy + 4, 6, 9);
    // Rising embers.
    for (let i = 0; i < 3; i++) {
      const ey = cy - 30 - ((t * 0.03 + i * 23) % 60);
      ctx.globalAlpha = Math.max(0, 1 - (cy - 30 - ey) / 60);
      ctx.fillStyle = '#ffca6a';
      ctx.beginPath();
      ctx.arc(cx + Math.sin(t * 0.003 + i * 2) * 8, ey, 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else {
    // Dark wick.
    ctx.strokeStyle = '#3a2418';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, cy + 42);
    ctx.lineTo(cx, cy + 52);
    ctx.stroke();
  }
  // Little plaque with the lantern's number.
  ctx.fillStyle = 'rgba(20, 12, 32, 0.75)';
  roundRect(ctx, x + 18, y + 96, 32, 22, 5);
  ctx.fill();
  text(ctx, String(lan.id), x + 34, y + 112, 'bold 15px Georgia, serif', '#ffd27a', 'center');
}

// --- Nara, the lantern keeper -----------------------------------------------

function drawNara(ctx, t, holdingTaper) {
  const x = 640;
  const y = 440;
  const bob = Math.sin(t * 0.0016) * 2;
  ctx.save();
  ctx.translate(x, y + bob);
  // Soft shadow.
  ctx.fillStyle = 'rgba(10, 6, 20, 0.45)';
  ctx.beginPath();
  ctx.ellipse(0, 96 - bob, 42, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  // Sarong and kebaya.
  ctx.fillStyle = '#7a2e4d';
  ctx.beginPath();
  ctx.moveTo(-20, 30);
  ctx.lineTo(20, 30);
  ctx.lineTo(28, 94);
  ctx.lineTo(-28, 94);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8b64c';
  ctx.fillRect(-28, 58, 56, 5);
  ctx.fillStyle = '#c65f6e';
  ctx.beginPath();
  ctx.moveTo(-16, -6);
  ctx.quadraticCurveTo(0, -14, 16, -6);
  ctx.lineTo(20, 32);
  ctx.lineTo(-20, 32);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd27a';
  ctx.beginPath();
  ctx.moveTo(-16, -6);
  ctx.quadraticCurveTo(0, -12, 16, -6);
  ctx.lineTo(14, 2);
  ctx.lineTo(-14, 2);
  ctx.closePath();
  ctx.fill();
  // Arms: one holds the lantern pole, the other rests (or holds the taper).
  ctx.strokeStyle = '#8a5a3b';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-14, 2);
  ctx.lineTo(-30, 34);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(14, 2);
  ctx.lineTo(holdingTaper ? 34 : 30, 30);
  ctx.stroke();
  if (holdingTaper) {
    ctx.strokeStyle = '#e8c98f';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(34, 30);
    ctx.lineTo(52, -6);
    ctx.stroke();
    ctx.fillStyle = '#ffb347';
    ctx.beginPath();
    ctx.arc(53, -10, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Head, hair bun, and face.
  ctx.fillStyle = '#8a5a3b';
  ctx.beginPath();
  ctx.arc(0, -26, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c1210';
  ctx.beginPath();
  ctx.arc(0, -30, 15, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -44, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ff6b81';
  ctx.beginPath();
  ctx.arc(0, -44, 3, 0, Math.PI * 2);
  ctx.fill();
  // Eyes and smile.
  ctx.fillStyle = '#1c1210';
  ctx.beginPath();
  ctx.arc(-6, -27, 1.8, 0, Math.PI * 2);
  ctx.arc(6, -27, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#5a2a1a';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, -21, 4, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // Her own small hand lantern, always lit — she is the keeper, after all.
  ctx.strokeStyle = '#3a2418';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-30, 34);
  ctx.lineTo(-44, 52);
  ctx.stroke();
  const g = ctx.createRadialGradient(-46, 62, 2, -46, 62, 34);
  g.addColorStop(0, 'rgba(255, 190, 90, 0.6)');
  g.addColorStop(1, 'rgba(255, 190, 90, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(-46, 62, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ff9d4d';
  ellipse(ctx, -46, 62, 9, 12);
  ctx.fillStyle = '#fff3c2';
  ellipse(ctx, -46, 62, 4, 6);
  ctx.restore();
}

// --- HUD: objective, dialogue, inventory ------------------------------------

function drawObjective(ctx, state) {
  ctx.fillStyle = 'rgba(16, 10, 32, 0.72)';
  roundRect(ctx, 16, 14, 560, 40, 9);
  ctx.fill();
  ctx.fillStyle = '#ffd27a';
  ctx.beginPath();
  ctx.arc(40, 34, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7a2e4d';
  text(ctx, '◆', 40, 39, '11px Georgia, serif', '#7a2e4d', 'center');
  text(ctx, OBJECTIVE, 58, 31, 'bold 15px Georgia, serif', '#ffeec2');
  const n = litCount(state);
  text(ctx, `${n} / 3 lit`, 58, 49, '13px Georgia, serif', '#cbb8f5');
  // Progress pips.
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(500 + i * 22, 34, 8, 0, Math.PI * 2);
    ctx.fillStyle = state.lit[i + 1] ? '#ffb347' : 'rgba(255, 255, 255, 0.18)';
    ctx.fill();
    ctx.strokeStyle = '#ffd27a';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
}

function drawDialogue(ctx, state) {
  ctx.fillStyle = 'rgba(16, 10, 32, 0.82)';
  roundRect(ctx, 200, 540, 880, 88, 10);
  ctx.fill();
  ctx.strokeStyle = '#5b3a7a';
  ctx.lineWidth = 2;
  roundRect(ctx, 200, 540, 880, 88, 10);
  ctx.stroke();
  // Speaker portrait chip.
  ctx.fillStyle = '#7a2e4d';
  ctx.beginPath();
  ctx.arc(240, 584, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a5a3b';
  ctx.beginPath();
  ctx.arc(240, 582, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c1210';
  ctx.beginPath();
  ctx.arc(240, 578, 11, Math.PI, 0);
  ctx.fill();
  text(ctx, state.speaker, 274, 568, 'bold 14px Georgia, serif', '#ffd27a');
  wrapText(ctx, state.dialogue, 274, 590, 780, 20, '15px Georgia, serif', '#f2e9ff');
}

function drawInventory(ctx, state, t) {
  // Strip background.
  ctx.fillStyle = 'rgba(16, 10, 32, 0.78)';
  roundRect(ctx, 360, 636, 560, 72, 10);
  ctx.fill();
  ctx.strokeStyle = '#5b3a7a';
  ctx.lineWidth = 2;
  roundRect(ctx, 360, 636, 560, 72, 10);
  ctx.stroke();
  text(ctx, 'INVENTORY', 378, 676, 'bold 11px Georgia, serif', '#cbb8f5');
  drawItem(ctx, state, 'key', 480, 640, t);
  drawItem(ctx, state, 'oil', 650, 640, t);
}

function drawItem(ctx, state, id, x, y, t) {
  const selected = state.selected === id;
  const item = INVENTORY.find((i) => i.id === id);
  ctx.fillStyle = selected ? 'rgba(255, 210, 122, 0.28)' : 'rgba(255, 255, 255, 0.07)';
  roundRect(ctx, x, y, 150, 64, 8);
  ctx.fill();
  ctx.strokeStyle = selected ? '#ffd27a' : '#5b3a7a';
  ctx.lineWidth = selected ? 3 : 2;
  roundRect(ctx, x, y, 150, 64, 8);
  ctx.stroke();
  if (id === 'key') {
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(x + 30, y + 32, 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 40, y + 32);
    ctx.lineTo(x + 58, y + 32);
    ctx.moveTo(x + 52, y + 32);
    ctx.lineTo(x + 52, y + 40);
    ctx.moveTo(x + 58, y + 32);
    ctx.lineTo(x + 58, y + 40);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#3f7d5e';
    ctx.beginPath();
    ctx.moveTo(x + 22, y + 18);
    ctx.quadraticCurveTo(x + 16, y + 34, x + 22, y + 50);
    ctx.quadraticCurveTo(x + 30, y + 56, x + 40, y + 50);
    ctx.quadraticCurveTo(x + 46, y + 34, x + 40, y + 18);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c9a86a';
    ctx.fillRect(x + 27, y + 12, 10, 8);
    ctx.fillStyle = 'rgba(255, 220, 130, 0.85)';
    ctx.beginPath();
    ctx.ellipse(x + 31, y + 38, 6, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  text(ctx, item.name, x + 68, y + 30, 'bold 14px Georgia, serif', '#ffeec2');
  text(ctx, selected ? 'selected ✓' : 'click to select', x + 68, y + 50, '12px Georgia, serif', selected ? '#ffd27a' : '#cbb8f5');
}

// --- hover glow, tooltip, overlays ------------------------------------------

function drawHover(ctx, state) {
  if (!state.hovered) return;
  const h = hotspotById(state.hovered);
  if (!h) return;
  const [x, y, w, hh] = h.rect;
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 210, 122, 0.95)';
  ctx.lineWidth = 3;
  ctx.setLineDash([8, 6]);
  roundRect(ctx, x - 6, y - 6, w + 12, hh + 12, 12);
  ctx.stroke();
  ctx.restore();
  // Tooltip above the hotspot.
  ctx.font = 'bold 14px Georgia, serif';
  const label = h.label;
  const tw = ctx.measureText(label).width + 24;
  const tx = Math.max(10, Math.min(W - tw - 10, x + w / 2 - tw / 2));
  const ty = Math.max(54, y - 34);
  ctx.fillStyle = 'rgba(16, 10, 32, 0.88)';
  roundRect(ctx, tx, ty, tw, 26, 7);
  ctx.fill();
  text(ctx, label, tx + tw / 2, ty + 18, 'bold 14px Georgia, serif', '#ffd27a', 'center');
}

function drawIntro(ctx, state, t) {
  ctx.fillStyle = 'rgba(12, 7, 26, 0.55)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(16, 10, 32, 0.88)';
  roundRect(ctx, 290, 150, 700, 340, 16);
  ctx.fill();
  ctx.strokeStyle = '#ffd27a';
  ctx.lineWidth = 2;
  roundRect(ctx, 290, 150, 700, 340, 16);
  ctx.stroke();
  text(ctx, TITLE, 640, 230, 'bold 52px Georgia, serif', '#ffd27a', 'center');
  text(ctx, SUBTITLE, 640, 272, 'italic 26px Georgia, serif', '#f2e9ff', 'center');
  ctx.strokeStyle = '#5b3a7a';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(420, 296);
  ctx.lineTo(860, 296);
  ctx.stroke();
  wrapText(ctx, INTRO_LINE, 350, 330, 580, 26, '17px Georgia, serif', '#f2e9ff');
  text(ctx, '◆  Oil the first lantern   ◆  Unlock the hut for the taper   ◆  Wake the fireflies', 640, 420, '14px Georgia, serif', '#cbb8f5', 'center');
  // Start button.
  const pulse = 0.85 + 0.15 * Math.sin(t * 0.003);
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#c65f6e';
  roundRect(ctx, 520, 440, 240, 44, 10);
  ctx.fill();
  ctx.globalAlpha = 1;
  text(ctx, 'Begin the festival  ▶', 640, 468, 'bold 17px Georgia, serif', '#fff6e8', 'center');
}

function drawWin(ctx, state) {
  ctx.fillStyle = 'rgba(12, 7, 26, 0.45)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(16, 10, 32, 0.92)';
  roundRect(ctx, 290, 130, 700, 400, 16);
  ctx.fill();
  ctx.strokeStyle = '#ffd27a';
  ctx.lineWidth = 2;
  roundRect(ctx, 290, 130, 700, 400, 16);
  ctx.stroke();
  text(ctx, '✦  The Festival Begins  ✦', 640, 200, 'bold 34px Georgia, serif', '#ffd27a', 'center');
  text(ctx, 'All three lanterns are lit!', 640, 244, 'italic 20px Georgia, serif', '#f2e9ff', 'center');
  wrapText(ctx, state.dialogue, 350, 286, 580, 26, '16px Georgia, serif', '#f2e9ff');
  const secs = elapsedSeconds(state, Date.now());
  const mm = String(Math.floor(secs / 60)).padStart(2, '0');
  const ss = String(secs % 60).padStart(2, '0');
  text(ctx, `Finished in ${mm}:${ss}  ·  ${state.moves} moves  ·  3 / 3 lanterns lit`, 640, 430, '15px Georgia, serif', '#cbb8f5', 'center');
  ctx.fillStyle = '#c65f6e';
  roundRect(ctx, 520, 462, 240, 44, 10);
  ctx.fill();
  text(ctx, 'Play again  ↺', 640, 490, 'bold 17px Georgia, serif', '#fff6e8', 'center');
}

// --- main render --------------------------------------------------------------

export function render(ctx, state, t) {
  ctx.clearRect(0, 0, W, H);
  drawSky(ctx, t);
  drawGround(ctx);
  drawBanyan(ctx, t, state.fireflies);
  drawHut(ctx, state.hutOpen);
  drawWell(ctx, t);
  for (const lan of LANTERNS) drawLantern(ctx, lan, state.lit[lan.id], t);
  drawNara(ctx, t, state.taper);
  drawObjective(ctx, state);
  drawDialogue(ctx, state);
  drawInventory(ctx, state, t);
  drawHover(ctx, state);
  if (state.phase === 'intro') drawIntro(ctx, state, t);
  if (state.phase === 'won') drawWin(ctx, state);
}
