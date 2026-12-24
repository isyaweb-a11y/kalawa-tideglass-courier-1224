// Heads-up display for KALAWA: title card, quest tracker, compass ribbon,
// a live minimap that matches the world, the full archipelago map with the
// dotted route and named landmarks, dialogue, banners and the tide-pass.

import { ISLANDS, LANDMARKS, ROADS, WORLD } from "./world-data.js";
import { roundRect } from "./terrain.js";
import { questTrackerLines } from "./quests.js";
import { CONTROL_LINES } from "./input.js";
import { clockLabel } from "./weather.js";

const PANEL = "rgba(10,38,48,0.84)";
const PANEL_EDGE = "rgba(233,196,106,0.85)";
const INK = "#fdf6e3";
const DIM = "#bcd8d2";

function panel(ctx, x, y, w, h, r = 14) {
  ctx.fillStyle = PANEL;
  roundRect(ctx, x, y, w, h, r); ctx.fill();
  ctx.strokeStyle = PANEL_EDGE; ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, r); ctx.stroke();
}

export function drawHud(ctx, w, h, state) {
  drawTitleCard(ctx, state);
  drawQuestTracker(ctx, w, state);
  drawCompass(ctx, w, state);
  drawMinimap(ctx, w, h, state);
  drawTidePass(ctx, h, state);
  if (state.quests.banner && state.time < state.quests.bannerUntil) drawBanner(ctx, w, state);
  if (state.quests.dialogue && state.time - state.quests.dialogue.shownAt < 11) drawDialogue(ctx, w, h, state);
  else drawPrompt(ctx, w, h, state);
  if (state.mapOpen) drawArchipelagoMap(ctx, w, h, state);
}

function drawTitleCard(ctx, state) {
  panel(ctx, 16, 14, 308, 74);
  ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#ffd166";
  ctx.font = "900 34px Georgia, serif";
  ctx.fillText("KALAWA", 32, 52);
  ctx.fillStyle = INK;
  ctx.font = "700 13.5px Georgia, serif";
  ctx.fillText("The Tideglass Courier", 186, 52);
  ctx.fillStyle = DIM;
  ctx.font = "600 13.5px Verdana, sans-serif";
  ctx.fillText(`${clockLabel(state.hour)}   ${state.weather.label}`, 32, 76);
}

function drawQuestTracker(ctx, w, state) {
  const lines = questTrackerLines(state.quests, state.people);
  panel(ctx, w - 356, 14, 340, 92);
  ctx.textAlign = "left";
  ctx.fillStyle = "#ffd166";
  ctx.font = "900 19px Georgia, serif";
  ctx.fillText(lines[0], w - 338, 44);
  ctx.fillStyle = INK;
  ctx.font = "600 16px Verdana, sans-serif";
  ctx.fillText(lines[1], w - 338, 70);
  ctx.fillStyle = DIM;
  ctx.font = "600 14.5px Verdana, sans-serif";
  const dist = state.targetDistance != null ? ` · ${Math.round(state.targetDistance / 10)} m` : "";
  ctx.fillText(lines[2] + dist, w - 338, 92);
}

function drawCompass(ctx, w, state) {
  const cx = w / 2, cy = 40;
  panel(ctx, cx - 190, 14, 380, 52, 26);
  const heading = state.heading; // radians, 0 = east
  const points = [["E", 0], ["SE", Math.PI / 4], ["S", Math.PI / 2], ["SW", 3 * Math.PI / 4],
    ["W", Math.PI], ["NW", -3 * Math.PI / 4], ["N", -Math.PI / 2], ["NE", -Math.PI / 4]];
  ctx.textAlign = "center";
  for (const [label, angle] of points) {
    let diff = angle - heading;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    if (Math.abs(diff) > 1.15) continue;
    const x = cx + diff * 150;
    ctx.fillStyle = label === "N" ? "#ef476f" : INK;
    ctx.font = "900 17px Georgia, serif";
    ctx.fillText(label, x, cy + 6);
  }
  if (state.targetAngle != null) {
    let diff = state.targetAngle - heading;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    const x = cx + Math.max(-1.15, Math.min(1.15, diff)) * 150;
    ctx.fillStyle = "#ffd166";
    ctx.beginPath();
    ctx.moveTo(x, 20); ctx.lineTo(x - 8, 34); ctx.lineTo(x + 8, 34);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = "#ffd166";
  ctx.fillRect(cx - 1.5, 16, 3, 10);
}

export function worldToMap(x, y, box) {
  return [box.x + (x / WORLD.width) * box.w, box.y + (y / WORLD.height) * box.h];
}

function drawMapBase(ctx, box, state, detailed) {
  const grad = ctx.createLinearGradient(box.x, box.y, box.x, box.y + box.h);
  grad.addColorStop(0, "#0d4a63"); grad.addColorStop(1, "#12809a");
  ctx.fillStyle = grad;
  roundRect(ctx, box.x, box.y, box.w, box.h, 12); ctx.fill();
  ctx.save();
  roundRect(ctx, box.x, box.y, box.w, box.h, 12); ctx.clip();
  for (const island of ISLANDS) {
    const [cx, cy] = worldToMap(island.x, island.y, box);
    const rx = (island.rx / WORLD.width) * box.w, ry = (island.ry / WORLD.height) * box.h;
    const wobbly = (scale, fill) => {
      ctx.fillStyle = fill;
      ctx.beginPath();
      for (let i = 0; i <= 36; i++) {
        const a = (i / 36) * Math.PI * 2;
        const wob = 1 + Math.sin(a * 5 + island.x * 0.01) * 0.045 + Math.sin(a * 9 + island.y) * 0.03;
        const x = cx + Math.cos(a) * rx * scale * wob;
        const y = cy + Math.sin(a) * ry * scale * wob;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.closePath(); ctx.fill();
    };
    wobbly(1, "#f2ddae");
    wobbly(0.88, island.hue === "volcano" ? "#6d6875" : "#46a866");
    wobbly(0.62, island.hue === "volcano" ? "#7d7686" : "#57b877");
    // Forest speckle so islands read as places, not ellipses.
    ctx.fillStyle = "rgba(24,92,54,0.5)";
    for (let i = 0; i < (detailed ? 46 : 16); i++) {
      const hash = Math.abs(Math.sin(i * 127.1 + island.x * 0.37 + island.y) * 43758.5) % 1;
      const a = hash * Math.PI * 2;
      const r = 0.15 + (Math.abs(Math.sin(i * 311.7 + island.y) * 12543.8) % 1) * 0.62;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r, detailed ? 4.5 : 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    if (island.hue === "volcano") {
      ctx.fillStyle = "#57525f";
      ctx.beginPath();
      ctx.moveTo(cx - rx * 0.34, cy + ry * 0.34);
      ctx.lineTo(cx, cy - ry * 0.52);
      ctx.lineTo(cx + rx * 0.34, cy + ry * 0.34);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#ff7b33";
      ctx.beginPath(); ctx.arc(cx, cy - ry * 0.46, detailed ? 8 : 3.6, 0, Math.PI * 2); ctx.fill();
    }
    if (detailed) {
      ctx.font = "italic 700 15px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "rgba(253,246,227,0.92)";
      ctx.fillText(island.name, cx, cy + ry * 0.72);
    }
  }
  ctx.strokeStyle = "#e8dcc0";
  ctx.lineWidth = detailed ? 5 : 2.6;
  ctx.lineCap = "round";
  for (const road of ROADS) {
    ctx.beginPath();
    road.forEach(([x, y], i) => {
      const [mx, my] = worldToMap(x, y, box);
      if (i === 0) ctx.moveTo(mx, my); else ctx.lineTo(mx, my);
    });
    ctx.stroke();
  }
  if (state.route && state.route.length > 1) {
    ctx.strokeStyle = "#ffd166";
    ctx.lineWidth = detailed ? 8 : 5;
    ctx.lineCap = "round";
    ctx.setLineDash([0.1, detailed ? 17 : 12]);
    ctx.lineDashOffset = -state.time * 26;
    ctx.beginPath();
    state.route.forEach(([x, y], i) => {
      const [mx, my] = worldToMap(x, y, box);
      if (i === 0) ctx.moveTo(mx, my); else ctx.lineTo(mx, my);
    });
    ctx.stroke();
    ctx.setLineDash([]);
  }
  for (const mark of LANDMARKS) {
    const [mx, my] = worldToMap(mark.x, mark.y, box);
    const found = state.quests.discovered.has(mark.id);
    ctx.fillStyle = found ? "#ffd166" : "rgba(253,246,227,0.55)";
    ctx.beginPath(); ctx.arc(mx, my, detailed ? 6 : 3.6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#263238"; ctx.lineWidth = 1.4; ctx.stroke();
    if (detailed) {
      ctx.font = "700 16.5px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "rgba(8,34,44,0.85)";
      const label = `${mark.icon} ${mark.name}`;
      const tw = ctx.measureText(label).width + 14;
      const dy = mark.id === "shrine" ? 14 : -34;
      roundRect(ctx, mx - tw / 2, my + dy, tw, 24, 12); ctx.fill();
      ctx.fillStyle = INK;
      ctx.fillText(label, mx, my + dy + 17);
    }
  }
  if (state.target) {
    const [tx, ty] = worldToMap(state.target.x, state.target.y, box);
    const pulse = (detailed ? 13 : 9) + Math.sin(state.time * 4) * 3;
    ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(tx, ty, pulse, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "#ffd166";
    ctx.font = `900 ${detailed ? 22 : 16}px Georgia, serif`;
    ctx.textAlign = "center";
    ctx.fillText("✉", tx, ty - pulse - 4);
  }
  const [px, py] = worldToMap(state.courier.x, state.courier.y, box);
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(state.heading);
  ctx.fillStyle = "#e4572e";
  ctx.strokeStyle = "#fdf6e3"; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(detailed ? 13 : 9, 0); ctx.lineTo(-8, -7); ctx.lineTo(-4, 0); ctx.lineTo(-8, 7);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
  ctx.restore();
  ctx.strokeStyle = PANEL_EDGE; ctx.lineWidth = 2.4;
  roundRect(ctx, box.x, box.y, box.w, box.h, 12); ctx.stroke();
}

function drawMinimap(ctx, w, h, state) {
  const box = { x: w - 286, y: h - 212, w: 270, h: 196 };
  panel(ctx, box.x - 8, box.y - 30, box.w + 16, box.h + 42);
  ctx.fillStyle = "#ffd166";
  ctx.font = "900 15px Georgia, serif";
  ctx.textAlign = "left";
  ctx.fillText("KEPULAUAN KALAWA · M map", box.x, box.y - 9);
  drawMapBase(ctx, box, state, false);
}

function drawTidePass(ctx, h, state) {
  panel(ctx, 16, h - 118, 252, 102);
  ctx.textAlign = "left";
  ctx.fillStyle = "#ffd166";
  ctx.font = "900 16px Georgia, serif";
  ctx.fillText("TIDE-PASS", 32, h - 88);
  for (let i = 0; i < 6; i++) {
    const x = 48 + i * 38, y = h - 58;
    ctx.strokeStyle = i < state.quests.stamps ? "#2a9d8f" : "rgba(188,216,210,0.5)";
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(x, y, 15, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = i < state.quests.stamps ? "#2a9d8f" : "rgba(188,216,210,0.45)";
    ctx.font = "900 15px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText(i < state.quests.stamps ? "✓" : "≈", x, y + 5);
  }
  ctx.textAlign = "left";
  ctx.fillStyle = DIM;
  ctx.font = "600 13px Verdana, sans-serif";
  ctx.fillText(`landmarks ${state.quests.discovered.size}/12 · ${state.courier.riding ? "riding wind-scooter" : "on foot"}`, 32, h - 26);
}

function drawBanner(ctx, w, state) {
  ctx.font = "900 24px Georgia, serif";
  const tw = ctx.measureText(state.quests.banner).width + 56;
  panel(ctx, w / 2 - tw / 2, 86, tw, 52, 26);
  ctx.fillStyle = "#ffd166";
  ctx.textAlign = "center";
  ctx.fillText(state.quests.banner, w / 2, 120);
}

function drawDialogue(ctx, w, h, state) {
  const dialogue = state.quests.dialogue;
  const boxW = Math.min(700, w - 460);
  const x = w / 2 - boxW / 2, y = h - 168;
  panel(ctx, x, y, boxW, 148, 18);
  ctx.textAlign = "left";
  ctx.fillStyle = "#ffd166";
  ctx.font = "900 22px Georgia, serif";
  ctx.fillText(`${dialogue.name} — ${dialogue.role}`, x + 26, y + 38);
  ctx.fillStyle = INK;
  ctx.font = "600 18.5px Georgia, serif";
  dialogue.lines.slice(0, 3).forEach((line, i) => {
    wrapText(ctx, line, x + 26, y + 72 + i * 30, boxW - 52, 26);
  });
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(" ");
  let line = "", yy = y;
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      ctx.fillText(line, x, yy);
      line = word; yy += lineHeight;
    } else line = trial;
  }
  if (line) ctx.fillText(line, x, yy);
}

function drawPrompt(ctx, w, h, state) {
  if (!state.prompt) return;
  ctx.font = "800 18px Verdana, sans-serif";
  const tw = ctx.measureText(state.prompt).width + 44;
  panel(ctx, w / 2 - tw / 2, h - 76, tw, 46, 23);
  ctx.fillStyle = INK;
  ctx.textAlign = "center";
  ctx.fillText(state.prompt, w / 2, h - 47);
}

export function drawArchipelagoMap(ctx, w, h, state) {
  ctx.fillStyle = "rgba(5,26,36,0.72)";
  ctx.fillRect(0, 0, w, h);
  const box = { x: 70, y: 84, w: w - 140, h: h - 168 };
  panel(ctx, box.x - 14, box.y - 52, box.w + 28, box.h + 76, 20);
  ctx.fillStyle = "#ffd166";
  ctx.font = "900 30px Georgia, serif";
  ctx.textAlign = "left";
  ctx.fillText("Kepulauan Kalawa — archipelago map", box.x, box.y - 16);
  ctx.fillStyle = DIM;
  ctx.font = "600 15px Verdana, sans-serif";
  ctx.textAlign = "right";
  ctx.fillText("dotted gold = your route · ✉ = parcel · M / Esc close", box.x + box.w, box.y - 16);
  drawMapBase(ctx, box, state, true);
  // Legend of discovered landmarks along the bottom edge.
  ctx.textAlign = "left";
  ctx.font = "700 14.5px Georgia, serif";
  ctx.fillStyle = INK;
  ctx.fillText(`Discovered ${state.quests.discovered.size} of ${LANDMARKS.length} landmarks · tide-pass ${state.quests.stamps}/6 parcels`, box.x, box.y + box.h + 16);
}

export function drawControlsCard(ctx, w, h) {
  panel(ctx, w / 2 - 215, h - 252, 430, 196, 18);
  ctx.fillStyle = "#ffd166";
  ctx.font = "900 21px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("How to courier", w / 2, h - 216);
  ctx.fillStyle = INK;
  ctx.font = "600 16.5px Verdana, sans-serif";
  CONTROL_LINES.forEach((line, i) => ctx.fillText(line, w / 2, h - 184 + i * 27));
}
