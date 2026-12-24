// KALAWA world data: one volcanic archipelago, five inhabited islands joined by
// stone causeways, named landmarks, the road graph the route line follows,
// islanders with homes and errands, and the six-parcel delivery chain.
// Everything is placed by hand or by the seeded generator below, so the world
// is identical on every load and the minimap always matches the ground.

export const WORLD = { width: 2720, height: 1960, name: "Kepulauan Kalawa" };

export function seededRandom(seed) {
  let state = seed >>> 0;
  return function nextRandom() {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export const ISLANDS = [
  { id: "senja", name: "Pelabuhan Senja", x: 470, y: 1420, rx: 430, ry: 300, hue: "port" },
  { id: "lonceng", name: "Bukit Lonceng", x: 560, y: 560, rx: 400, ry: 310, hue: "hill" },
  { id: "karang", name: "Pasar Karang", x: 1420, y: 1040, rx: 470, ry: 340, hue: "market" },
  { id: "api", name: "Tanjung Api Kecil", x: 2260, y: 480, rx: 420, ry: 300, hue: "lighthouse" },
  { id: "awan", name: "Kebun Awan", x: 2140, y: 1500, rx: 460, ry: 320, hue: "garden" },
  { id: "kala", name: "Gunung Kala", x: 1400, y: 330, rx: 430, ry: 250, hue: "volcano" },
];

export const LANDMARKS = [
  { id: "post", name: "Kantor Pos Pasang", sub: "Tide Post Office", x: 470, y: 1380, icon: "✉", island: "senja" },
  { id: "harbor", name: "Dermaga Senja", sub: "Sunset Harbor", x: 250, y: 1560, icon: "⚓", island: "senja" },
  { id: "bell", name: "Menara Lonceng Angin", sub: "Wind Bell Tower", x: 560, y: 500, icon: "🔔", island: "lonceng" },
  { id: "mill", name: "Kincir Tiga Daun", sub: "Three-Leaf Windmill", x: 760, y: 680, icon: "✿", island: "lonceng" },
  { id: "market", name: "Pasar Karang", sub: "Coral Market", x: 1420, y: 1000, icon: "◆", island: "karang" },
  { id: "shrine", name: "Sumur Bulan", sub: "Moon Well Shrine", x: 1180, y: 1220, icon: "☾", island: "karang" },
  { id: "lighthouse", name: "Menara Api Kecil", sub: "Little Fire Lighthouse", x: 2320, y: 420, icon: "★", island: "api" },
  { id: "observatory", name: "Balkon Bintang", sub: "Star Balcony", x: 2060, y: 620, icon: "✦", island: "api" },
  { id: "gardens", name: "Teras Kebun Awan", sub: "Cloud Garden Terraces", x: 2140, y: 1460, icon: "❀", island: "awan" },
  { id: "teahouse", name: "Kedai Teh Hujan", sub: "Rain Tea House", x: 1900, y: 1620, icon: "☕", island: "awan" },
  { id: "volcano", name: "Gunung Kala", sub: "the sleeping volcano", x: 1400, y: 300, icon: "▲", island: "kala" },
  { id: "causeway", name: "Jembatan Ombak", sub: "Wave Causeway", x: 980, y: 1240, icon: "≈", island: "karang" },
];

// Road polylines: town lanes plus the causeways that let a courier cross the
// whole archipelago on foot or by wind-scooter without ever touching water.
export const ROADS = [
  [[250, 1560], [470, 1420], [700, 1300], [980, 1240], [1180, 1220], [1420, 1040]],
  [[470, 1420], [500, 1080], [560, 760], [560, 500]],
  [[560, 500], [760, 680], [1050, 760], [1420, 1040]],
  [[1420, 1040], [1700, 880], [1980, 700], [2060, 620], [2320, 420]],
  [[1420, 1040], [1680, 1240], [1900, 1620], [2140, 1460]],
  [[2140, 1460], [2280, 1100], [2320, 760], [2320, 420]],
  [[1050, 760], [1240, 560], [1400, 380]],
  [[470, 1380], [330, 1280], [250, 1560]],
];

export const ROAD_NODES = [
  { id: "harbor", x: 250, y: 1560 }, { id: "post", x: 470, y: 1420 },
  { id: "wavebridge", x: 980, y: 1240 }, { id: "moonwell", x: 1180, y: 1220 },
  { id: "market", x: 1420, y: 1040 }, { id: "bellfoot", x: 560, y: 760 },
  { id: "bell", x: 560, y: 500 }, { id: "mill", x: 760, y: 680 },
  { id: "midpass", x: 1050, y: 760 }, { id: "star", x: 2060, y: 620 },
  { id: "lighthouse", x: 2320, y: 420 }, { id: "teahouse", x: 1900, y: 1620 },
  { id: "gardens", x: 2140, y: 1460 }, { id: "eastcliff", x: 2280, y: 1100 },
  { id: "volcanofoot", x: 1400, y: 380 },
];

export const ROAD_EDGES = [
  ["harbor", "post"], ["post", "wavebridge"], ["wavebridge", "moonwell"],
  ["moonwell", "market"], ["post", "bellfoot"], ["bellfoot", "bell"],
  ["bell", "mill"], ["mill", "midpass"], ["midpass", "market"],
  ["market", "star"], ["star", "lighthouse"], ["market", "teahouse"],
  ["teahouse", "gardens"], ["gardens", "eastcliff"], ["eastcliff", "lighthouse"],
  ["midpass", "volcanofoot"],
];

export const ISLANDERS = [
  { id: "sari", name: "Sari", role: "Tide Post keeper", x: 520, y: 1330, home: [520, 1330], coat: "#e4572e", skin: "#8d5524", hair: "#1d1d2b", wander: 46 },
  { id: "bimo", name: "Bimo", role: "scooter mechanic", x: 640, y: 1460, home: [640, 1460], coat: "#2a9d8f", skin: "#c68642", hair: "#111111", wander: 60 },
  { id: "laras", name: "Laras", role: "wind-bell ringer", x: 610, y: 560, home: [610, 560], coat: "#f4a261", skin: "#a0662c", hair: "#2b2118", wander: 52 },
  { id: "darma", name: "Darma", role: "coral spice seller", x: 1360, y: 960, home: [1360, 960], coat: "#9b5de5", skin: "#7a4a21", hair: "#000000", wander: 70 },
  { id: "nila", name: "Nila", role: "moon-well gardener", x: 1230, y: 1180, home: [1230, 1180], coat: "#00a896", skin: "#b07a45", hair: "#241a12", wander: 58 },
  { id: "rafi", name: "Rafi", role: "lighthouse keeper", x: 2260, y: 500, home: [2260, 500], coat: "#e63946", skin: "#8d5524", hair: "#3a2a1a", wander: 44 },
  { id: "ayu", name: "Ayu", role: "star chart maker", x: 2010, y: 660, home: [2010, 660], coat: "#4361ee", skin: "#c68642", hair: "#14141f", wander: 50 },
  { id: "timo", name: "Timo", role: "tea grower", x: 1960, y: 1560, home: [1960, 1560], coat: "#588157", skin: "#96613a", hair: "#201409", wander: 64 },
  { id: "wulan", name: "Wulan", role: "festival lantern maker", x: 2080, y: 1400, home: [2080, 1400], coat: "#ef476f", skin: "#a0662c", hair: "#0f0f16", wander: 66 },
  { id: "jaka", name: "Jaka", role: "harbor ferryman", x: 300, y: 1500, home: [300, 1500], coat: "#118ab2", skin: "#7a4a21", hair: "#1a120b", wander: 40 },
];

export const DELIVERY_CHAIN = [
  { from: "sari", to: "darma", parcel: "a jar of tideglass ink", title: "Ink for the Coral Market",
    pickup: ["Sari: Morning, courier. Darma's price tags fade without tideglass ink.", "Sari: Cross Jembatan Ombak and follow the dotted route to Pasar Karang."],
    deliver: ["Darma: Still warm from the causeway sun. Perfect ink.", "Darma: Take these coral peppers to Laras at the wind bell — she pays in songs."] },
  { from: "darma", to: "laras", parcel: "a string of coral peppers", title: "Peppers for the Wind Bell",
    pickup: ["Darma: Mind the gusts on the north lane; peppers love to fly."],
    deliver: ["Laras: One pepper per bell chime. Listen — the hill is seasoning itself.", "Laras: Nila at Sumur Bulan asked for a bell ribbon. Yours to carry."] },
  { from: "laras", to: "nila", parcel: "a wind-bell ribbon", title: "A Ribbon for the Moon Well",
    pickup: ["Laras: Tie it nowhere. Ribbons travel loose, like news."],
    deliver: ["Nila: The well will wear it tonight and reflect the moon twice.", "Nila: Rafi's lighthouse lamp needs moonwell oil before dark. Ride east."] },
  { from: "nila", to: "rafi", parcel: "a flask of moonwell oil", title: "Oil for the Little Fire",
    pickup: ["Nila: The east causeway is long — your wind-scooter earns its name today."],
    deliver: ["Rafi: The little fire will burn blue and steady tonight. Thank you.", "Rafi: Ayu at Balkon Bintang wants tonight's tide chart. Short hop, steep lane."] },
  { from: "rafi", to: "ayu", parcel: "tonight's tide chart", title: "A Chart for the Star Balcony",
    pickup: ["Rafi: Stars above, tides below. Ayu reads both like one page."],
    deliver: ["Ayu: The festival lanterns can rise on this tide. Wulan must know.", "Ayu: Carry my star map to Kebun Awan — the whole archipelago is on it."] },
  { from: "ayu", to: "wulan", parcel: "a hand-drawn star map", title: "The Festival Star Map",
    pickup: ["Ayu: Every island you crossed is inked there. So is your route."],
    deliver: ["Wulan: Then tonight we light every lantern from Senja to Api Kecil.", "Wulan: Courier of Kalawa — the archipelago is yours. Festival at the harbor!"] },
];

const ROOFS = ["#c1443c", "#d96c47", "#2a9d8f", "#e9c46a", "#7f5539", "#4361ee", "#ef476f", "#588157"];
const WALLS = ["#f6e7d8", "#f3d9b6", "#e8e3d9", "#f7ede2", "#e9d8a6", "#d8e2dc"];

export function generateTownBuildings() {
  const rand = seededRandom(20261224);
  const towns = [
    { cx: 470, cy: 1430, spread: 210, count: 15, big: "Kantor Pos Pasang" },
    { cx: 560, cy: 600, spread: 170, count: 9, big: "Menara Lonceng Angin" },
    { cx: 1420, cy: 1030, spread: 230, count: 17, big: "Pasar Karang" },
    { cx: 2240, cy: 540, spread: 170, count: 9, big: "Menara Api Kecil" },
    { cx: 2120, cy: 1500, spread: 210, count: 13, big: "Kedai Teh Hujan" },
  ];
  const buildings = [];
  for (const town of towns) {
    for (let i = 0; i < town.count; i++) {
      const angle = rand() * Math.PI * 2;
      const dist = 40 + rand() * town.spread;
      const x = town.cx + Math.cos(angle) * dist;
      const y = town.cy + Math.sin(angle) * dist * 0.72;
      if (!isOnLand(x, y) || distanceToRoad(x, y) < 82) continue;
      if (LANDMARKS.some((m) => Math.hypot(m.x - x, m.y - y) < 105)) continue;
      if (buildings.some((b) => Math.hypot(b.x - x, b.y - y) < 86)) continue;
      buildings.push({
        x, y, w: 52 + rand() * 44, d: 40 + rand() * 30, h: 26 + rand() * 34,
        roof: ROOFS[Math.floor(rand() * ROOFS.length)],
        wall: WALLS[Math.floor(rand() * WALLS.length)],
        sign: i === 0 ? town.big : null, seed: rand(),
      });
    }
  }
  return buildings;
}

export function generateVegetation() {
  const rand = seededRandom(777001);
  const trees = [];
  for (let i = 0; i < 430; i++) {
    const x = 60 + rand() * (WORLD.width - 120);
    const y = 60 + rand() * (WORLD.height - 120);
    if (!isOnLand(x, y) || distanceToRoad(x, y) < 60) continue;
    const kind = rand();
    trees.push({ x, y, s: 0.58 + rand() * 0.62, kind: kind < 0.45 ? "palm" : kind < 0.8 ? "canopy" : "pine", seed: rand() });
  }
  return trees;
}

export function islandAt(x, y) {
  let best = null;
  for (const island of ISLANDS) {
    const q = ((x - island.x) / island.rx) ** 2 + ((y - island.y) / island.ry) ** 2;
    if (q < 1 && (!best || q < best.q)) best = { island, q };
  }
  return best ? best.island : null;
}

export function distanceToSegment(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay;
  const len2 = dx * dx + dy * dy || 1;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len2));
  return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
}

export function distanceToRoad(x, y) {
  let best = Infinity;
  for (const road of ROADS) {
    for (let i = 0; i + 1 < road.length; i++) {
      best = Math.min(best, distanceToSegment(x, y, road[i][0], road[i][1], road[i + 1][0], road[i + 1][1]));
    }
  }
  return best;
}

export function isOnLand(x, y) {
  if (islandAt(x, y)) return true;
  return distanceToRoad(x, y) < 34; // the causeways themselves are land
}

function edgeGeometry(a, b) {
  // The drawn road between two nodes, following its polyline bends, so the
  // dotted route never cuts across water the causeway itself avoids.
  for (const road of ROADS) {
    const ia = road.findIndex(([x, y]) => Math.hypot(x - a.x, y - a.y) < 2);
    const ib = road.findIndex(([x, y]) => Math.hypot(x - b.x, y - b.y) < 2);
    if (ia === -1 || ib === -1) continue;
    const slice = road.slice(Math.min(ia, ib), Math.max(ia, ib) + 1);
    return ia <= ib ? slice : slice.reverse();
  }
  return [[a.x, a.y], [b.x, b.y]];
}

export function routeBetween(fromX, fromY, toX, toY) {
  const nodes = new Map(ROAD_NODES.map((n) => [n.id, n]));
  const nearest = (x, y) => ROAD_NODES.reduce((a, b) =>
    Math.hypot(b.x - x, b.y - y) < Math.hypot(a.x - x, a.y - y) ? b : a);
  const start = nearest(fromX, fromY), goal = nearest(toX, toY);
  // Dijkstra over true road length: the shorter causeway wins, not the
  // route with fewer named stops.
  const dist = new Map([[start.id, 0]]);
  const prev = new Map();
  const settled = new Set();
  while (settled.size < ROAD_NODES.length) {
    let current = null, best = Infinity;
    for (const [id, d] of dist) {
      if (!settled.has(id) && d < best) { current = id; best = d; }
    }
    if (!current || current === goal.id) break;
    settled.add(current);
    for (const [a, b] of ROAD_EDGES) {
      const next = a === current ? b : b === current ? a : null;
      if (!next || settled.has(next)) continue;
      const geometry = edgeGeometry(nodes.get(current), nodes.get(next));
      let length = 0;
      for (let i = 0; i + 1 < geometry.length; i++) {
        length += Math.hypot(geometry[i + 1][0] - geometry[i][0], geometry[i + 1][1] - geometry[i][1]);
      }
      if (best + length < (dist.get(next) ?? Infinity)) {
        dist.set(next, best + length);
        prev.set(next, current);
      }
    }
  }
  if (goal.id !== start.id && !prev.has(goal.id)) return [[fromX, fromY], [toX, toY]];
  const ids = [];
  for (let id = goal.id; id; id = prev.get(id)) ids.unshift(id);
  const path = [[fromX, fromY]];
  for (let i = 0; i + 1 < ids.length; i++) {
    for (const point of edgeGeometry(nodes.get(ids[i]), nodes.get(ids[i + 1]))) path.push(point);
  }
  path.push([toX, toY]);
  return path;
}
