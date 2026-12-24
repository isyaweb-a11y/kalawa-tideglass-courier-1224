// Terrain painting for KALAWA: layered sea, sand rims, grass, terraced
// gardens, the volcano, causeways with lantern posts, extruded houses with
// coral roofs, market stalls, palms and the named landmark structures.
// Drawn back-to-front by the main loop; every shape is canvas vector art.

import { ISLANDS, LANDMARKS, ROADS, seededRandom } from "./world-data.js";

export function drawSea(ctx, view, time, palette) {
  const grad = ctx.createLinearGradient(0, view.y, 0, view.y + view.h);
  grad.addColorStop(0, palette.seaDeep);
  grad.addColorStop(0.55, palette.sea);
  grad.addColorStop(1, palette.seaLight);
  ctx.fillStyle = grad;
  ctx.fillRect(view.x - 40, view.y - 40, view.w + 80, view.h + 80);
  // Drifting wave strokes on a jittered grid, cheap and always moving.
  ctx.strokeStyle = palette.wave;
  ctx.lineWidth = 2.4;
  ctx.lineCap = "round";
  const step = 92;
  const x0 = Math.floor(view.x / step) * step, y0 = Math.floor(view.y / step) * step;
  for (let gy = y0; gy < view.y + view.h + step; gy += step) {
    for (let gx = x0; gx < view.x + view.w + step; gx += step) {
      const jitter = Math.sin(gx * 0.37 + gy * 0.91) * 22;
      const sway = Math.sin(time * 0.9 + gx * 0.02 + gy * 0.013) * 7;
      const wx = gx + jitter + sway, wy = gy + Math.cos(gx * 0.21) * 16;
      ctx.beginPath();
      ctx.arc(wx, wy, 13, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();
    }
  }
  drawReefs(ctx, time, palette);
  drawBoats(ctx, time, palette);
}

function drawReefs(ctx, time, palette) {
  const reefs = [[880, 860], [1760, 560], [1050, 1580], [2520, 1050], [360, 980], [1900, 1180]];
  for (const [x, y] of reefs) {
    ctx.fillStyle = palette.reef;
    for (let i = 0; i < 5; i++) {
      const a = i * 1.26 + Math.sin(time * 0.4 + i) * 0.05;
      ctx.beginPath();
      ctx.ellipse(x + Math.cos(a) * 26, y + Math.sin(a) * 13, 20, 7, a, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawBoats(ctx, time, palette) {
  const boats = [
    { x: 180, y: 1700, a: 0.4, sail: "#f6e7d8" }, { x: 900, y: 1050, a: -0.3, sail: "#ef476f" },
    { x: 1980, y: 300, a: 0.9, sail: "#e9c46a" }, { x: 2520, y: 900, a: 2.4, sail: "#f6e7d8" },
    { x: 1560, y: 1620, a: -1.2, sail: "#2a9d8f" },
  ];
  for (const boat of boats) {
    const bob = Math.sin(time * 1.3 + boat.x * 0.01) * 3;
    ctx.save();
    ctx.translate(boat.x, boat.y + bob);
    ctx.rotate(boat.a);
    ctx.fillStyle = "rgba(6,40,52,0.35)";
    ctx.beginPath(); ctx.ellipse(3, 9, 34, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#7f5539";
    ctx.beginPath();
    ctx.moveTo(-34, 0); ctx.lineTo(34, 0); ctx.lineTo(22, 11); ctx.lineTo(-22, 11); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#4a3220"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -46); ctx.stroke();
    ctx.fillStyle = boat.sail;
    ctx.beginPath(); ctx.moveTo(2, -45); ctx.lineTo(2, -4); ctx.lineTo(28, -6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = palette.lantern;
    ctx.beginPath(); ctx.arc(-26, -6, 4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}

export function drawIslands(ctx, time, palette) {
  for (const island of ISLANDS) {
    // Shallow halo, wet sand rim, then grass with a hand-cut wobble edge.
    blob(ctx, island, 1.09, palette.shallow);
    blob(ctx, island, 1.0, palette.sand);
    blob(ctx, island, 0.92, island.hue === "volcano" ? palette.volcanoGround : palette.grass);
    blob(ctx, island, 0.7, island.hue === "volcano" ? palette.volcanoDark : palette.grassLight);
    if (island.hue === "garden") drawTerraces(ctx, island, palette);
    if (island.hue === "hill") drawHillRings(ctx, island, palette);
    if (island.hue === "market") drawMarketPlaza(ctx, island, palette);
    if (island.hue === "port") drawHarborDeck(ctx, palette);
  }
  drawVolcano(ctx, time, palette);
}

function blob(ctx, island, scale, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  for (let i = 0; i <= 44; i++) {
    const a = (i / 44) * Math.PI * 2;
    const wobble = 1 + Math.sin(a * 5 + island.x * 0.01) * 0.035 + Math.sin(a * 9 + island.y) * 0.02;
    const x = island.x + Math.cos(a) * island.rx * scale * wobble;
    const y = island.y + Math.sin(a) * island.ry * scale * wobble;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
}

function drawTerraces(ctx, island, palette) {
  const greens = ["#74c69d", "#52b788", "#40916c", "#2d6a4f", "#95d5b2"];
  for (let ring = 0; ring < 5; ring++) {
    ctx.strokeStyle = greens[ring];
    ctx.lineWidth = 17;
    ctx.beginPath();
    ctx.ellipse(island.x, island.y + 30, island.rx * (0.78 - ring * 0.13), island.ry * (0.62 - ring * 0.1), 0, Math.PI * 0.08, Math.PI * 0.92);
    ctx.stroke();
  }
  ctx.fillStyle = palette.flower;
  const rand = seededRandom(4242);
  for (let i = 0; i < 90; i++) {
    const a = rand() * Math.PI, r = 0.25 + rand() * 0.6;
    ctx.beginPath();
    ctx.arc(island.x + Math.cos(a) * island.rx * r, island.y + 30 + Math.sin(a) * island.ry * r * 0.8, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawHillRings(ctx, island, palette) {
  ctx.strokeStyle = palette.hillLine;
  ctx.lineWidth = 5;
  for (let ring = 1; ring <= 3; ring++) {
    ctx.beginPath();
    ctx.ellipse(island.x, island.y - 20, island.rx * 0.24 * ring, island.ry * 0.2 * ring, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawMarketPlaza(ctx, island, palette) {
  ctx.fillStyle = palette.plaza;
  ctx.beginPath();
  ctx.ellipse(island.x, island.y - 10, 250, 165, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = palette.plazaLine;
  ctx.lineWidth = 4;
  for (let ring = 1; ring <= 3; ring++) {
    ctx.beginPath();
    ctx.ellipse(island.x, island.y - 10, ring * 78, ring * 52, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawHarborDeck(ctx, palette) {
  ctx.fillStyle = "#8a5a33";
  ctx.fillRect(120, 1520, 250, 26);
  ctx.fillRect(150, 1546, 22, 90);
  ctx.fillRect(300, 1546, 22, 90);
  ctx.strokeStyle = "rgba(60,36,16,0.55)";
  ctx.lineWidth = 2;
  for (let x = 132; x < 366; x += 24) {
    ctx.beginPath(); ctx.moveTo(x, 1520); ctx.lineTo(x, 1546); ctx.stroke();
  }
  ctx.fillStyle = palette.lantern;
  for (const x of [140, 240, 350]) { ctx.beginPath(); ctx.arc(x, 1508, 6, 0, Math.PI * 2); ctx.fill(); }
}

export function drawVolcano(ctx, time, palette) {
  const x = 1400, y = 330;
  ctx.fillStyle = "rgba(20,24,40,0.28)";
  ctx.beginPath(); ctx.ellipse(x + 26, y + 128, 330, 62, 0, 0, Math.PI * 2); ctx.fill();
  const body = ctx.createLinearGradient(x - 300, y, x + 300, y);
  body.addColorStop(0, palette.volcanoShade);
  body.addColorStop(0.5, palette.volcanoLit);
  body.addColorStop(1, palette.volcanoShade);
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(x - 320, y + 130);
  ctx.quadraticCurveTo(x - 150, y - 60, x - 58, y - 168);
  ctx.lineTo(x + 58, y - 168);
  ctx.quadraticCurveTo(x + 160, y - 50, x + 320, y + 130);
  ctx.closePath(); ctx.fill();
  // Snow-and-ash cap, glowing crater, lava seams breathing with time.
  ctx.fillStyle = "#f4f1de";
  ctx.beginPath();
  ctx.moveTo(x - 58, y - 168); ctx.lineTo(x + 58, y - 168);
  ctx.lineTo(x + 88, y - 112); ctx.lineTo(x + 30, y - 128); ctx.lineTo(x - 8, y - 104);
  ctx.lineTo(x - 44, y - 126); ctx.lineTo(x - 88, y - 110); ctx.closePath(); ctx.fill();
  const glow = 0.65 + Math.sin(time * 1.7) * 0.2;
  ctx.fillStyle = `rgba(255,${Math.round(110 + glow * 60)},40,${glow})`;
  ctx.beginPath(); ctx.ellipse(x, y - 166, 46, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = `rgba(255,120,40,${0.35 + glow * 0.3})`;
  ctx.lineWidth = 5; ctx.lineCap = "round";
  for (const off of [-70, -18, 44]) {
    ctx.beginPath();
    ctx.moveTo(x + off * 0.4, y - 150);
    ctx.quadraticCurveTo(x + off, y - 60, x + off * 1.7, y + 70);
    ctx.stroke();
  }
  // Smoke puffs drifting east on the trade wind.
  for (let i = 0; i < 6; i++) {
    const t = (time * 0.05 + i / 6) % 1;
    ctx.fillStyle = `rgba(240,240,245,${0.34 * (1 - t)})`;
    ctx.beginPath();
    ctx.arc(x + t * 230, y - 190 - t * 90, 16 + t * 42, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawRoads(ctx, time, palette) {
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (const pass of [
    { width: 52, style: palette.causewayEdge },
    { width: 42, style: palette.causeway },
    { width: 30, style: palette.road },
  ]) {
    ctx.strokeStyle = pass.style;
    ctx.lineWidth = pass.width;
    for (const road of ROADS) {
      ctx.beginPath();
      road.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.stroke();
    }
  }
  // Paving dashes down the middle of every lane.
  ctx.strokeStyle = palette.roadDash;
  ctx.lineWidth = 3;
  ctx.setLineDash([16, 22]);
  ctx.lineDashOffset = -time * 6;
  for (const road of ROADS) {
    ctx.beginPath();
    road.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.stroke();
  }
  ctx.setLineDash([]);
  drawCausewayLanterns(ctx, time, palette);
}

function drawCausewayLanterns(ctx, time, palette) {
  for (const road of ROADS) {
    for (let i = 0; i + 1 < road.length; i++) {
      const [ax, ay] = road[i], [bx, by] = road[i + 1];
      const len = Math.hypot(bx - ax, by - ay);
      const steps = Math.floor(len / 150);
      for (let s = 1; s <= steps; s++) {
        const t = s / (steps + 1);
        const x = ax + (bx - ax) * t, y = ay + (by - ay) * t;
        const side = s % 2 === 0 ? 1 : -1;
        const nx = (-(by - ay) / len) * 30 * side, ny = ((bx - ax) / len) * 30 * side;
        ctx.strokeStyle = "#4a3220"; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(x + nx, y + ny); ctx.lineTo(x + nx, y + ny - 30); ctx.stroke();
        const flicker = 0.8 + Math.sin(time * 6 + x) * 0.2;
        ctx.fillStyle = palette.lanternGlow;
        ctx.beginPath(); ctx.arc(x + nx, y + ny - 36, 15 * flicker, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = palette.lantern;
        ctx.beginPath(); ctx.arc(x + nx, y + ny - 36, 6, 0, Math.PI * 2); ctx.fill();
      }
    }
  }
}

export function drawBuilding(ctx, building, time, palette) {
  const { x, y, w, d, h } = building;
  ctx.fillStyle = "rgba(24,32,28,0.30)";
  ctx.beginPath(); ctx.ellipse(x + 10, y + d * 0.55, w * 0.62, d * 0.34, 0, 0, Math.PI * 2); ctx.fill();
  // Extruded walls: front face lit, side face shaded, so houses stand up.
  ctx.fillStyle = shade(building.wall, -28);
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y - h); ctx.lineTo(x + w / 2 + 16, y - h - 12);
  ctx.lineTo(x + w / 2 + 16, y + d / 2 - 12); ctx.lineTo(x + w / 2, y + d / 2);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = building.wall;
  ctx.fillRect(x - w / 2, y - h, w, h + d / 2);
  // Windows glow warmer as the day fades.
  ctx.fillStyle = palette.windowGlow;
  const cols = Math.max(2, Math.floor(w / 26));
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < 2; r++) {
      if ((c * 7 + r * 3 + Math.floor(building.seed * 10)) % 4 === 0) continue;
      ctx.fillRect(x - w / 2 + 8 + c * ((w - 16) / cols), y - h + 12 + r * 24, 11, 14);
    }
  }
  ctx.fillStyle = "#5b3a22";
  ctx.fillRect(x - 8, y + d / 2 - 30, 16, 30);
  // Pitched coral roof with ridge and eaves.
  ctx.fillStyle = shade(building.roof, -24);
  ctx.beginPath();
  ctx.moveTo(x + w / 2 + 8, y - h - 2); ctx.lineTo(x + 16, y - h - 34);
  ctx.lineTo(x + 16, y - h - 20); ctx.lineTo(x + w / 2 + 24, y - h - 12);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = building.roof;
  ctx.beginPath();
  ctx.moveTo(x - w / 2 - 8, y - h - 2); ctx.lineTo(x, y - h - 38);
  ctx.lineTo(x + w / 2 + 8, y - h - 2); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(70,30,20,0.35)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x - w / 2 - 8, y - h - 2); ctx.lineTo(x + w / 2 + 8, y - h - 2); ctx.stroke();
  if (building.sign) drawSign(ctx, x, y + d / 2 + 16, building.sign, palette);
}

export function drawSign(ctx, x, y, text, palette) {
  ctx.font = "700 17px Georgia, serif";
  const w = ctx.measureText(text).width + 22;
  ctx.fillStyle = palette.signBoard;
  roundRect(ctx, x - w / 2, y - 14, w, 28, 7); ctx.fill();
  ctx.strokeStyle = palette.signEdge; ctx.lineWidth = 2;
  roundRect(ctx, x - w / 2, y - 14, w, 28, 7); ctx.stroke();
  ctx.fillStyle = palette.signText;
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(text, x, y + 1);
}

export function drawMarketStalls(ctx, time, palette) {
  const stalls = [
    [1260, 930, "#ef476f", "rempah"], [1560, 920, "#e9c46a", "kain"], [1600, 1120, "#2a9d8f", "ikan"],
    [1240, 1140, "#4361ee", "kaca pasang"], [1420, 1180, "#f4a261", "buah"], [1330, 850, "#9b5de5", "bunga"],
  ];
  for (const [x, y, color, label] of stalls) {
    ctx.fillStyle = "rgba(24,32,28,0.28)";
    ctx.beginPath(); ctx.ellipse(x + 6, y + 26, 52, 14, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#8a5a33"; ctx.fillRect(x - 44, y, 88, 26);
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = ["#e63946", "#f4a261", "#e9c46a", "#2a9d8f", "#ef476f", "#4361ee"][i];
      ctx.beginPath(); ctx.arc(x - 34 + i * 14, y + 8 + (i % 2) * 7, 7, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = "#4a3220"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x - 46, y + 4); ctx.lineTo(x - 46, y - 34);
    ctx.moveTo(x + 46, y + 4); ctx.lineTo(x + 46, y - 34); ctx.stroke();
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 ? "#f6e7d8" : color;
      ctx.beginPath();
      ctx.moveTo(x - 52 + i * 17.4, y - 32);
      ctx.lineTo(x - 43 + i * 17.4, y - 52 + Math.sin(time * 2 + i + x) * 2);
      ctx.lineTo(x - 35 + i * 17.4, y - 32);
      ctx.closePath(); ctx.fill();
    }
    ctx.font = "700 14px Georgia, serif"; ctx.textAlign = "center";
    ctx.fillStyle = palette.signText;
    ctx.fillText(label, x, y + 44);
  }
}

export function drawTree(ctx, tree, time, palette) {
  const sway = Math.sin(time * 1.4 + tree.x * 0.05) * 2.4;
  ctx.fillStyle = "rgba(24,44,30,0.30)";
  ctx.beginPath(); ctx.ellipse(tree.x + 8, tree.y + 6, 20 * tree.s, 7 * tree.s, 0, 0, Math.PI * 2); ctx.fill();
  if (tree.kind === "palm") {
    ctx.strokeStyle = "#7f5539"; ctx.lineWidth = 6 * tree.s; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(tree.x, tree.y);
    ctx.quadraticCurveTo(tree.x + 8 * tree.s, tree.y - 26 * tree.s, tree.x + 16 * tree.s + sway, tree.y - 46 * tree.s);
    ctx.stroke();
    ctx.strokeStyle = palette.palmLeaf; ctx.lineWidth = 5 * tree.s;
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2 + tree.seed;
      ctx.beginPath();
      ctx.moveTo(tree.x + 16 * tree.s + sway, tree.y - 46 * tree.s);
      ctx.quadraticCurveTo(
        tree.x + 16 * tree.s + Math.cos(a) * 24 * tree.s,
        tree.y - 46 * tree.s + Math.sin(a) * 10 * tree.s - 12 * tree.s,
        tree.x + 16 * tree.s + Math.cos(a) * 38 * tree.s,
        tree.y - 46 * tree.s + Math.sin(a) * 16 * tree.s + 8 * tree.s);
      ctx.stroke();
    }
  } else if (tree.kind === "pine") {
    ctx.fillStyle = "#5b3a22"; ctx.fillRect(tree.x - 3, tree.y - 14 * tree.s, 6, 16 * tree.s);
    for (let tier = 0; tier < 3; tier++) {
      ctx.fillStyle = tier % 2 ? palette.pineDark : palette.pine;
      const w = (34 - tier * 8) * tree.s, top = tree.y - (30 + tier * 22) * tree.s;
      ctx.beginPath();
      ctx.moveTo(tree.x - w / 2 + sway * tier * 0.4, top + 26 * tree.s);
      ctx.lineTo(tree.x + sway * tier * 0.4, top);
      ctx.lineTo(tree.x + w / 2 + sway * tier * 0.4, top + 26 * tree.s);
      ctx.closePath(); ctx.fill();
    }
  } else {
    ctx.strokeStyle = "#6b4423"; ctx.lineWidth = 7 * tree.s; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(tree.x, tree.y); ctx.lineTo(tree.x + sway * 0.4, tree.y - 24 * tree.s); ctx.stroke();
    const blobs = [[0, -44, 26], [-20, -30, 19], [20, -32, 20], [2, -62, 18]];
    blobs.forEach(([ox, oy, r], i) => {
      ctx.fillStyle = i % 2 ? palette.canopyDark : palette.canopy;
      ctx.beginPath(); ctx.arc(tree.x + ox * tree.s + sway, tree.y + oy * tree.s, r * tree.s, 0, Math.PI * 2); ctx.fill();
    });
    ctx.fillStyle = palette.blossom;
    for (let i = 0; i < 5; i++) {
      const a = tree.seed * 9 + i * 1.7;
      ctx.beginPath();
      ctx.arc(tree.x + Math.cos(a) * 20 * tree.s + sway, tree.y - 42 * tree.s + Math.sin(a) * 14 * tree.s, 3.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

export function drawLandmarkStructures(ctx, time, palette) {
  drawLighthouse(ctx, 2320, 420, time, palette);
  drawBellTower(ctx, 560, 500, time, palette);
  drawWindmill(ctx, 760, 680, time, palette);
  drawMoonWell(ctx, 1180, 1220, time, palette);
  drawStarBalcony(ctx, 2060, 620, time, palette);
}

export function drawLighthouse(ctx, x, y, time, palette) {
  ctx.fillStyle = "rgba(24,32,28,0.3)";
  ctx.beginPath(); ctx.ellipse(x + 14, y + 8, 54, 15, 0, 0, Math.PI * 2); ctx.fill();
  for (let band = 0; band < 5; band++) {
    ctx.fillStyle = band % 2 ? "#f6e7d8" : "#c1443c";
    const w = 46 - band * 4, top = y - band * 36;
    ctx.beginPath();
    ctx.moveTo(x - w / 2, top); ctx.lineTo(x + w / 2, top);
    ctx.lineTo(x + (w - 4) / 2, top - 36); ctx.lineTo(x - (w - 4) / 2, top - 36);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = "#263238"; ctx.fillRect(x - 24, y - 208, 48, 28);
  const beamAngle = time * 0.45;
  ctx.fillStyle = palette.beam;
  for (const flip of [0, Math.PI]) {
    ctx.beginPath();
    ctx.moveTo(x, y - 194);
    ctx.lineTo(x + Math.cos(beamAngle + flip) * 320, y - 194 + Math.sin(beamAngle + flip) * 80 - 22);
    ctx.lineTo(x + Math.cos(beamAngle + flip) * 320, y - 194 + Math.sin(beamAngle + flip) * 80 + 22);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = palette.lantern;
  ctx.beginPath(); ctx.arc(x, y - 194, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#c1443c";
  ctx.beginPath(); ctx.moveTo(x - 30, y - 208); ctx.lineTo(x, y - 240); ctx.lineTo(x + 30, y - 208); ctx.closePath(); ctx.fill();
}

export function drawBellTower(ctx, x, y, time, palette) {
  ctx.fillStyle = "#e8e3d9"; ctx.fillRect(x - 30, y - 150, 60, 150);
  ctx.fillStyle = "#d8cfc0"; ctx.fillRect(x + 30, y - 138, 16, 138);
  ctx.fillStyle = "#2a9d8f";
  ctx.beginPath(); ctx.moveTo(x - 44, y - 150); ctx.lineTo(x + 8, y - 208); ctx.lineTo(x + 58, y - 138); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#263238"; roundRect(ctx, x - 17, y - 146, 34, 52, 16); ctx.fill();
  const swing = Math.sin(time * 1.6) * 0.22;
  ctx.save(); ctx.translate(x, y - 146); ctx.rotate(swing);
  ctx.fillStyle = "#e9c46a";
  ctx.beginPath();
  ctx.moveTo(-6, 0); ctx.lineTo(6, 0); ctx.lineTo(15, 34); ctx.lineTo(-15, 34); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.arc(0, 40, 6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.fillStyle = palette.windowGlow;
  ctx.fillRect(x - 8, y - 78, 16, 24);
  ctx.fillStyle = "#5b3a22"; ctx.fillRect(x - 11, y - 36, 22, 36);
}

export function drawWindmill(ctx, x, y, time, palette) {
  ctx.fillStyle = "#f3d9b6";
  ctx.beginPath();
  ctx.moveTo(x - 34, y); ctx.lineTo(x - 20, y - 120); ctx.lineTo(x + 20, y - 120); ctx.lineTo(x + 34, y);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#7f5539";
  ctx.beginPath(); ctx.moveTo(x - 28, y - 120); ctx.lineTo(x, y - 152); ctx.lineTo(x + 28, y - 120); ctx.closePath(); ctx.fill();
  ctx.save(); ctx.translate(x, y - 128); ctx.rotate(time * 0.7);
  for (let blade = 0; blade < 3; blade++) {
    ctx.rotate((Math.PI * 2) / 3);
    ctx.fillStyle = "#f6e7d8";
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(10, -78); ctx.lineTo(30, -70); ctx.lineTo(8, 0);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#7f5539"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(12, -80); ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = palette.windowGlow; ctx.fillRect(x - 7, y - 66, 14, 18);
}

export function drawMoonWell(ctx, x, y, time, palette) {
  ctx.fillStyle = "rgba(24,32,28,0.28)";
  ctx.beginPath(); ctx.ellipse(x + 6, y + 16, 58, 16, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#9db4c0";
  ctx.beginPath(); ctx.ellipse(x, y, 54, 26, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = palette.moonWater;
  ctx.beginPath(); ctx.ellipse(x, y - 4, 42, 18, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(246,231,216,0.9)";
  ctx.beginPath(); ctx.arc(x + Math.sin(time) * 4, y - 6, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = palette.moonWater;
  ctx.beginPath(); ctx.arc(x + 5 + Math.sin(time) * 4, y - 9, 8, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#5b3a22"; ctx.lineWidth = 6; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x - 48, y); ctx.lineTo(x - 48, y - 72);
  ctx.moveTo(x + 48, y); ctx.lineTo(x + 48, y - 72); ctx.stroke();
  ctx.fillStyle = "#4361ee";
  ctx.beginPath(); ctx.moveTo(x - 62, y - 70); ctx.lineTo(x, y - 104); ctx.lineTo(x + 62, y - 70); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#e4572e"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x - 48, y - 66); ctx.quadraticCurveTo(x, y - 48, x + 48, y - 66); ctx.stroke();
}

export function drawStarBalcony(ctx, x, y, time, palette) {
  ctx.fillStyle = "#d8cfc0"; ctx.fillRect(x - 58, y - 18, 116, 18);
  ctx.strokeStyle = "#7f5539"; ctx.lineWidth = 5;
  for (let i = 0; i <= 6; i++) {
    ctx.beginPath(); ctx.moveTo(x - 58 + i * 19.3, y - 18); ctx.lineTo(x - 58 + i * 19.3, y - 48); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(x - 62, y - 48); ctx.lineTo(x + 62, y - 48); ctx.stroke();
  // Brass telescope aimed at the volcano horizon.
  ctx.save(); ctx.translate(x + 18, y - 44); ctx.rotate(-0.5 + Math.sin(time * 0.3) * 0.04);
  ctx.fillStyle = "#c99700"; roundRect(ctx, -6, -9, 66, 18, 8); ctx.fill();
  ctx.fillStyle = "#8a6d00"; ctx.fillRect(48, -11, 12, 22);
  ctx.restore();
  ctx.strokeStyle = "#4a3220"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x + 18, y - 40); ctx.lineTo(x + 4, y - 16);
  ctx.moveTo(x + 18, y - 40); ctx.lineTo(x + 34, y - 16); ctx.stroke();
  ctx.fillStyle = palette.lantern;
  ctx.beginPath(); ctx.arc(x - 44, y - 62, 7, 0, Math.PI * 2); ctx.fill();
}

export function drawLandmarkLabels(ctx, view, palette, discovered) {
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  for (const mark of LANDMARKS) {
    if (mark.x < view.x - 160 || mark.x > view.x + view.w + 160 ||
        mark.y < view.y - 160 || mark.y > view.y + view.h + 160) continue;
    const y = mark.y - (mark.id === "lighthouse" ? 268 : mark.id === "bell" ? 238 : mark.id === "volcano" ? 330 : mark.id === "causeway" ? 158 : 96);
    ctx.font = "700 19px Georgia, serif";
    const w = ctx.measureText(`${mark.icon} ${mark.name}`).width + 26;
    ctx.fillStyle = palette.labelBoard;
    roundRect(ctx, mark.x - w / 2, y - 17, w, 34, 17); ctx.fill();
    ctx.strokeStyle = discovered.has(mark.id) ? palette.labelDone : palette.labelEdge;
    ctx.lineWidth = 2.4;
    roundRect(ctx, mark.x - w / 2, y - 17, w, 34, 17); ctx.stroke();
    ctx.fillStyle = palette.labelText;
    ctx.fillText(`${mark.icon} ${mark.name}`, mark.x, y + 1);
  }
}

export function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

export function shade(hex, amount) {
  const n = parseInt(hex.slice(1), 16);
  const clamp = (v) => Math.max(0, Math.min(255, v));
  const r = clamp((n >> 16) + amount), g = clamp(((n >> 8) & 255) + amount), b = clamp((n & 255) + amount);
  return `rgb(${r},${g},${b})`;
}
