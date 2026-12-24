// Weather and the day cycle for KALAWA: dawn gold, noon teal, dusk coral,
// lantern-lit night, monsoon rain squalls and trade-wind gusts that push
// leaves, smoke and the wind-scooter alike. One palette object recolors
// the whole archipelago, so screenshots at different hours feel distinct.

export function createSky() {
  return { dayLength: 300, startHour: 9.4 };
}

export function hourOfDay(sky, time) {
  return (sky.startHour + (time / sky.dayLength) * 24) % 24;
}

export function weatherAt(time) {
  const cycle = (time % 150) / 150;
  if (cycle > 0.62 && cycle < 0.78) return { kind: "rain", label: "☂ monsoon squall", rain: Math.sin((cycle - 0.62) / 0.16 * Math.PI) };
  if (cycle > 0.3 && cycle < 0.44) return { kind: "gust", label: "≋ trade-wind gust", rain: 0 };
  return { kind: "fair", label: "☀ fair trade wind", rain: 0 };
}

export function windGust(time) {
  const w = weatherAt(time);
  if (w.kind !== "gust") return { x: 0.25, y: 0.05, strength: 0.25 };
  const s = 0.8 + Math.sin(time * 2.2) * 0.45;
  return { x: s, y: Math.sin(time * 1.3) * 0.3, strength: s };
}

const STOPS = [
  { hour: 0, seaDeep: "#06283d", sea: "#0a3d57", seaLight: "#10506b", grass: "#1f5c46", grassLight: "#27694f", sand: "#c9b18c", sky: "rgba(6,18,48,0.42)", lanternGlow: "rgba(255,190,80,0.34)", windowGlow: "#ffd166", beam: "rgba(255,214,120,0.17)" },
  { hour: 5.5, seaDeep: "#0a3d57", sea: "#11607e", seaLight: "#1b7f8e", grass: "#2d7a52", grassLight: "#3a8a5c", sand: "#e6cf9f", sky: "rgba(255,150,90,0.16)", lanternGlow: "rgba(255,190,80,0.22)", windowGlow: "#ffd166", beam: "rgba(255,230,160,0.18)" },
  { hour: 8, seaDeep: "#0b5e73", sea: "#12809a", seaLight: "#25a7ad", grass: "#3f9e63", grassLight: "#57b877", sand: "#f2ddae", sky: "rgba(255,210,130,0.05)", lanternGlow: "rgba(255,190,80,0.08)", windowGlow: "#cfe8ef", beam: "rgba(255,240,190,0.06)" },
  { hour: 13, seaDeep: "#0a6a86", sea: "#1293ad", seaLight: "#2fb9b4", grass: "#46a866", grassLight: "#63c47f", sand: "#f6e3b4", sky: "rgba(255,255,255,0)", lanternGlow: "rgba(255,190,80,0.04)", windowGlow: "#d9eef2", beam: "rgba(255,240,190,0.03)" },
  { hour: 17.5, seaDeep: "#0b5270", sea: "#14748f", seaLight: "#2a9d8f", grass: "#3d945e", grassLight: "#55ad72", sand: "#f0d49a", sky: "rgba(255,140,70,0.13)", lanternGlow: "rgba(255,190,80,0.20)", windowGlow: "#ffcf87", beam: "rgba(255,230,160,0.16)" },
  { hour: 19.5, seaDeep: "#07304a", sea: "#0d4a63", seaLight: "#16697a", grass: "#256b4c", grassLight: "#2f7d57", sand: "#d9bd8d", sky: "rgba(70,40,110,0.26)", lanternGlow: "rgba(255,190,80,0.34)", windowGlow: "#ffd166", beam: "rgba(255,214,120,0.17)" },
  { hour: 24, seaDeep: "#06283d", sea: "#0a3d57", seaLight: "#10506b", grass: "#1f5c46", grassLight: "#27694f", sand: "#c9b18c", sky: "rgba(6,18,48,0.42)", lanternGlow: "rgba(255,190,80,0.34)", windowGlow: "#ffd166", beam: "rgba(255,214,120,0.17)" },
];

function mixHex(a, b, t) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * t)).join(",")})`;
}

export function paletteForHour(hour, rain) {
  let lo = STOPS[0], hi = STOPS[STOPS.length - 1];
  for (let i = 0; i + 1 < STOPS.length; i++) {
    if (hour >= STOPS[i].hour && hour <= STOPS[i + 1].hour) { lo = STOPS[i]; hi = STOPS[i + 1]; break; }
  }
  const t = (hour - lo.hour) / Math.max(0.001, hi.hour - lo.hour);
  const hex = (key) => mixHex(lo[key], hi[key], t);
  const night = hour < 5.5 || hour > 19;
  return {
    seaDeep: hex("seaDeep"), sea: hex("sea"), seaLight: hex("seaLight"),
    grass: hex("grass"), grassLight: hex("grassLight"), sand: hex("sand"),
    shallow: "rgba(120,220,205,0.35)", wave: "rgba(235,255,250,0.34)",
    reef: "rgba(239,150,150,0.16)", road: "#e8dcc0", roadDash: "rgba(122,90,50,0.5)",
    causeway: "#cdbb96", causewayEdge: "#8f7c58",
    plaza: "#e6d3ac", plazaLine: "rgba(150,110,60,0.4)", hillLine: "rgba(30,90,55,0.35)",
    volcanoGround: "#6d6875", volcanoDark: "#57525f", volcanoLit: "#8d8694", volcanoShade: "#4c4754",
    canopy: "#2f9e63", canopyDark: "#20734a", palmLeaf: "#35b26f", pine: "#1e6b4a", pineDark: "#17573c",
    blossom: "#ffb7c5", flower: "#ffd166", lantern: "#ffcf5c", lanternGlow: t < 0.5 ? lo.lanternGlow : hi.lanternGlow,
    windowGlow: t < 0.5 ? lo.windowGlow : hi.windowGlow, beam: t < 0.5 ? lo.beam : hi.beam,
    moonWater: night ? "#2a6f97" : "#57b8c9",
    signBoard: "#3b2a1a", signEdge: "#e9c46a", signText: "#f6e7d8",
    labelBoard: "rgba(16,42,52,0.82)", labelEdge: "rgba(233,196,106,0.9)",
    labelDone: "#2a9d8f", labelText: "#fdf6e3",
    skyTint: rain > 0.05 ? `rgba(40,60,80,${0.18 + rain * 0.22})` : (t < 0.5 ? lo.sky : hi.sky),
    night,
  };
}

export function drawSkyTint(ctx, w, h, palette) {
  if (palette.skyTint === "rgba(255,255,255,0)") return;
  ctx.fillStyle = palette.skyTint;
  ctx.fillRect(0, 0, w, h);
}

export function drawRainAndLeaves(ctx, w, h, time, weather, gust) {
  if (weather.rain > 0.03) {
    ctx.strokeStyle = `rgba(200,230,245,${0.35 + weather.rain * 0.4})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    const drops = Math.floor(160 * weather.rain);
    for (let i = 0; i < drops; i++) {
      const x = ((i * 137.5 + time * 420) % (w + 120)) - 60;
      const y = ((i * 89.3 + time * 760) % (h + 80)) - 40;
      ctx.moveTo(x, y);
      ctx.lineTo(x - 7 - gust.x * 8, y + 22);
    }
    ctx.stroke();
    // Puddle rings where the squall lands.
    ctx.strokeStyle = `rgba(220,245,250,${weather.rain * 0.5})`;
    for (let i = 0; i < 26; i++) {
      const x = (i * 211.7) % w, y = (i * 131.3) % h;
      const r = 4 + ((time * 26 + i * 7) % 14);
      ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.36, 0, 0, Math.PI * 2); ctx.stroke();
    }
  }
  // Wind-blown leaves and petals, always drifting east.
  const leaves = weather.kind === "gust" ? 46 : 18;
  for (let i = 0; i < leaves; i++) {
    const speed = 46 + gust.strength * 90;
    const x = ((i * 173.3 + time * speed) % (w + 80)) - 40;
    const y = ((i * 97.7 + Math.sin(time * 1.7 + i) * 34) % (h + 60) + h + 60) % (h + 60) - 30;
    ctx.fillStyle = i % 3 ? "rgba(255,183,197,0.85)" : "rgba(120,200,130,0.85)";
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(time * 2.4 + i);
    ctx.beginPath(); ctx.ellipse(0, 0, 6, 3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}

export function clockLabel(hour) {
  const hh = Math.floor(hour), mm = Math.floor((hour - hh) * 60);
  const names = hour < 5 ? "deep night" : hour < 7.5 ? "dawn" : hour < 11 ? "morning"
    : hour < 15 ? "midday" : hour < 18 ? "golden afternoon" : hour < 20 ? "dusk" : "lantern night";
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")} · ${names}`;
}
