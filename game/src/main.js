// KALAWA — The Tideglass Courier. An open world delivery game across a
// volcanic archipelago: walk or ride the wind-scooter over stone causeways,
// follow the dotted route between named landmarks, talk to islanders and
// carry six tideglass parcels until the Festival of Lanterns.
// This file owns the loop, camera, movement, collisions and shot scenes;
// world data, terrain, actors, quests, weather, HUD, input and audio each
// live in their own module beside it.

import { ISLANDERS, LANDMARKS, generateTownBuildings, generateVegetation, isOnLand, distanceToRoad, routeBetween } from "./world-data.js";
import { drawSea, drawIslands, drawRoads, drawBuilding, drawTree, drawMarketStalls, drawLighthouse, drawBellTower, drawWindmill, drawMoonWell, drawStarBalcony, drawLandmarkLabels } from "./terrain.js";
import { createCourier, createWindScooter, drawCourierOnFoot, drawWindScooter, drawIslander, drawObjectiveBeacon, updateIslanders } from "./actors.js";
import { createQuestState, currentDelivery, questTargetPerson, talkToIslander, checkLandmarkDiscovery, nearestIslander, showBanner } from "./quests.js";
import { createSky, hourOfDay, weatherAt, windGust, paletteForHour, drawSkyTint, drawRainAndLeaves } from "./weather.js";
import { drawHud, drawControlsCard } from "./hud.js";
import { createInput } from "./input.js";
import { createAudio } from "./audio.js";

const canvas = document.getElementById("kalawa-canvas");
const ctx = canvas.getContext("2d");
const statusLine = document.getElementById("kalawa-status");
const audio = createAudio();
const sky = createSky();

const state = {
  time: 0, hour: sky.startHour, weather: weatherAt(0), palette: null,
  courier: createCourier(), scooter: createWindScooter(585, 1495),
  people: ISLANDERS.map((p) => ({ ...p, walkPhase: 0, waving: false })),
  buildings: generateTownBuildings(), trees: generateVegetation(),
  quests: createQuestState(), camera: { x: 520, y: 1420 }, heading: -0.4,
  route: [], target: null, targetAngle: null, targetDistance: null,
  prompt: null, mapOpen: false, waypoint: null, routeTimer: 0,
  dust: [], fireworks: [], startedAt: 0, frozen: false, forceHour: null, forceWeather: null,
};

const input = createInput(canvas, handleAction);

function handleAction(action, clientX, clientY) {
  audio.unlock();
  if (action === "map") state.mapOpen = !state.mapOpen;
  if (action === "close") { state.mapOpen = false; state.quests.dialogue = null; }
  if (action === "bell") { audio.bell(); state.scooter.bellRing = state.time; }
  if (action === "interact") interact();
  if (action === "click" && !state.mapOpen) {
    const world = screenToWorld(clientX, clientY);
    if (isOnLand(world.x, world.y)) {
      state.waypoint = world;
      refreshRoute(true);
      showBanner(state.quests, "Route pinned — follow the gold dots", state.time, 2.6);
    }
  }
}

function interact() {
  const { courier, scooter, quests } = state;
  const person = nearestIslander(state.people, courier);
  if (person && !courier.riding) {
    const result = talkToIslander(quests, person, state.time);
    if (result === "pickup") audio.pickup();
    if (result === "deliver") audio.deliver();
    announceQuest();
    refreshRoute(true);
    return;
  }
  if (courier.riding) {
    courier.riding = false;
    scooter.parked = true;
    courier.x = scooter.x + 34;
    courier.y = scooter.y + 16;
    showBanner(quests, "Scooter parked — E to ride again", state.time, 2.4);
  } else if (Math.hypot(courier.x - scooter.x, courier.y - scooter.y) < 96) {
    courier.riding = true;
    scooter.parked = false;
    audio.bell();
    showBanner(quests, "Wind-scooter rolling — causeways are fastest", state.time, 2.6);
  }
}

function announceQuest() {
  const delivery = currentDelivery(state.quests);
  statusLine.textContent = delivery
    ? `${delivery.title}: ${state.quests.phase} ${delivery.parcel}. Tide-pass ${state.quests.stamps} of 6.`
    : "All six parcels delivered. Festival of Lanterns at the harbor.";
}

function screenToWorld(clientX, clientY) {
  const zoom = input.zoom;
  return {
    x: state.camera.x + (clientX - canvas.clientWidth / 2) / zoom,
    y: state.camera.y + (clientY - canvas.clientHeight / 2) / zoom,
  };
}

function refreshRoute(force = false) {
  const target = state.waypoint || questTargetPerson(state.quests, state.people);
  state.target = target;
  if (!target) { state.route = []; return; }
  if (!force && state.routeTimer > 0) return;
  state.routeTimer = 0.6;
  state.route = routeBetween(state.courier.x, state.courier.y, target.x, target.y);
}

function blockedAt(x, y) {
  if (!isOnLand(x, y)) return true;
  for (const building of state.buildings) {
    if (Math.abs(building.x - x) > 90 || Math.abs(building.y - y) > 90) continue;
    if (Math.hypot(building.x - x, building.y - y) < building.w * 0.34) return true;
  }
  return false;
}

function updateCourier(dt) {
  const { courier, scooter } = state;
  const axis = input.axis();
  const onRoad = distanceToRoad(courier.x, courier.y) < 30;
  const gust = windGust(state.time);
  let topSpeed = courier.riding ? (onRoad ? 485 : 335) : (input.hurrying() ? 305 : 218);
  if (state.weather.kind === "rain") topSpeed *= 0.88;
  const accel = courier.riding ? 2.6 : 9;
  courier.vx += (axis.x * topSpeed - courier.vx) * Math.min(1, accel * dt);
  courier.vy += (axis.y * topSpeed - courier.vy) * Math.min(1, accel * dt);
  if (courier.riding && axis.moving) {
    courier.vx += gust.x * 14 * dt;
    courier.vy += gust.y * 14 * dt;
  }
  const nextX = courier.x + courier.vx * dt;
  const nextY = courier.y + courier.vy * dt;
  if (!blockedAt(nextX, courier.y)) courier.x = nextX; else courier.vx *= 0.25;
  if (!blockedAt(courier.x, nextY)) courier.y = nextY; else courier.vy *= 0.25;
  courier.speedNow = Math.hypot(courier.vx, courier.vy);
  if (courier.speedNow > 24) {
    state.heading = Math.atan2(courier.vy, courier.vx);
    courier.facing = courier.vx < -8 ? -1 : courier.vx > 8 ? 1 : courier.facing;
    courier.walkPhase += dt * (courier.riding ? 2 : courier.speedNow * 0.045);
  }
  if (courier.riding) {
    scooter.x = courier.x;
    scooter.y = courier.y;
    scooter.angle = state.heading;
    scooter.lean = Math.max(-0.12, Math.min(0.12, courier.vy * 0.00022));
    if (courier.speedNow > 180 && Math.random() < 0.65) {
      state.dust.push({
        x: courier.x - Math.cos(state.heading) * 42, y: courier.y + 6,
        vx: -courier.vx * 0.12 + (Math.random() - 0.5) * 24, vy: -18 - Math.random() * 22,
        born: state.time, life: 0.75,
      });
    }
  }
  audio.setRiding(courier.riding, Math.min(1, courier.speedNow / 485));
  if (state.waypoint && Math.hypot(courier.x - state.waypoint.x, courier.y - state.waypoint.y) < 56) {
    state.waypoint = null;
    showBanner(state.quests, "Waypoint reached", state.time, 2.2);
    refreshRoute(true);
  }
}

function updatePrompt() {
  if (state.frozen) { state.prompt = null; return; }
  const { courier, scooter, quests } = state;
  const person = nearestIslander(state.people, courier);
  const delivery = currentDelivery(quests);
  if (person && !courier.riding) {
    const isTarget = delivery && person.id === (quests.phase === "pickup" ? delivery.from : delivery.to);
    state.prompt = isTarget
      ? `E — ${quests.phase === "pickup" ? "collect parcel from" : "deliver parcel to"} ${person.name}`
      : `E — talk to ${person.name}, ${person.role}`;
  } else if (courier.riding) {
    state.prompt = "E — park the wind-scooter";
  } else if (Math.hypot(courier.x - scooter.x, courier.y - scooter.y) < 96) {
    state.prompt = "E — ride the wind-scooter";
  } else {
    state.prompt = null;
  }
}

function updateFireworks(dt) {
  if (state.quests.finished && Math.random() < dt * 1.6) {
    state.fireworks.push({
      x: 180 + Math.random() * 620, y: 1180 + Math.random() * 260,
      born: state.time, hue: [45, 160, 330, 200, 20][Math.floor(Math.random() * 5)],
    });
  }
  state.fireworks = state.fireworks.filter((f) => state.time - f.born < 1.7);
}

function drawRouteDots(ctx2, time) {
  if (!state.route || state.route.length < 2) return;
  ctx2.fillStyle = "#ffd166";
  ctx2.strokeStyle = "rgba(38,50,56,0.65)";
  ctx2.lineWidth = 1.6;
  let travelled = -((time * 90) % 46);
  for (let i = 0; i + 1 < state.route.length; i++) {
    const [ax, ay] = state.route[i], [bx, by] = state.route[i + 1];
    const len = Math.hypot(bx - ax, by - ay);
    for (let d = travelled; d < len; d += 46) {
      if (d < 30) continue;
      const t = d / len;
      const x = ax + (bx - ax) * t, y = ay + (by - ay) * t;
      ctx2.beginPath(); ctx2.arc(x, y, 7, 0, Math.PI * 2); ctx2.fill(); ctx2.stroke();
    }
    travelled = (travelled + len) % 46;
  }
  if (state.waypoint) {
    ctx2.strokeStyle = "#ffd166"; ctx2.lineWidth = 4;
    ctx2.beginPath();
    ctx2.moveTo(state.waypoint.x, state.waypoint.y);
    ctx2.lineTo(state.waypoint.x, state.waypoint.y - 54);
    ctx2.stroke();
    ctx2.fillStyle = "#ef476f";
    ctx2.beginPath();
    ctx2.moveTo(state.waypoint.x, state.waypoint.y - 54);
    ctx2.lineTo(state.waypoint.x + 30, state.waypoint.y - 45);
    ctx2.lineTo(state.waypoint.x, state.waypoint.y - 36);
    ctx2.closePath(); ctx2.fill();
  }
}

function drawWorld(w, h) {
  const zoom = input.zoom;
  const view = {
    x: state.camera.x - w / 2 / zoom, y: state.camera.y - h / 2 / zoom,
    w: w / zoom, h: h / zoom,
  };
  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.scale(zoom, zoom);
  ctx.translate(-state.camera.x, -state.camera.y);
  drawSea(ctx, view, state.time, state.palette);
  drawIslands(ctx, state.time, state.palette);
  drawRoads(ctx, state.time, state.palette);
  drawRouteDots(ctx, state.time);
  if (state.target) drawObjectiveBeacon(ctx, state.target.x, state.target.y, state.time, state.palette);
  // One painter's list sorted by ground line, so houses, palms, islanders
  // and the courier overlap like a place rather than a diagram.
  const entities = [];
  for (const building of state.buildings) entities.push({ y: building.y + 30, draw: () => drawBuilding(ctx, building, state.time, state.palette) });
  for (const tree of state.trees) {
    if (tree.x < view.x - 90 || tree.x > view.x + view.w + 90 || tree.y < view.y - 120 || tree.y > view.y + view.h + 90) continue;
    entities.push({ y: tree.y, draw: () => drawTree(ctx, tree, state.time, state.palette) });
  }
  entities.push({ y: 1080, draw: () => drawMarketStalls(ctx, state.time, state.palette) });
  entities.push({ y: 428, draw: () => drawLighthouse(ctx, 2320, 420, state.time, state.palette) });
  entities.push({ y: 508, draw: () => drawBellTower(ctx, 560, 500, state.time, state.palette) });
  entities.push({ y: 688, draw: () => drawWindmill(ctx, 760, 680, state.time, state.palette) });
  entities.push({ y: 1232, draw: () => drawMoonWell(ctx, 1180, 1220, state.time, state.palette) });
  entities.push({ y: 628, draw: () => drawStarBalcony(ctx, 2060, 620, state.time, state.palette) });
  const delivery = currentDelivery(state.quests);
  for (const person of state.people) {
    const marker = delivery && person.id === (state.quests.phase === "pickup" ? delivery.from : delivery.to)
      ? (state.quests.phase === "pickup" ? "pickup" : "deliver") : null;
    entities.push({ y: person.y, draw: () => drawIslander(ctx, person, state.time, marker) });
  }
  if (!state.courier.riding) {
    entities.push({ y: state.scooter.y, draw: () => drawWindScooter(ctx, state.scooter, null, state.time, false) });
    entities.push({ y: state.courier.y, draw: () => drawCourierOnFoot(ctx, state.courier, state.time, Boolean(state.quests.carrying)) });
  } else {
    entities.push({ y: state.courier.y, draw: () => drawWindScooter(ctx, state.scooter, state.courier, state.time, Boolean(state.quests.carrying)) });
  }
  entities.sort((a, b) => a.y - b.y);
  for (const entity of entities) entity.draw();
  drawDust();
  drawFireworks();
  drawLandmarkLabels(ctx, view, state.palette, state.quests.discovered);
  ctx.restore();
}

function drawDust() {
  for (const puff of state.dust) {
    const age = state.time - puff.born;
    const t = age / puff.life;
    ctx.fillStyle = `rgba(232,220,192,${0.34 * (1 - t)})`;
    ctx.beginPath();
    ctx.arc(puff.x + puff.vx * age, puff.y + puff.vy * age, 7 + t * 17, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawFireworks() {
  for (const burst of state.fireworks) {
    const age = state.time - burst.born;
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2;
      const r = age * 130;
      ctx.fillStyle = `hsla(${burst.hue}, 90%, 68%, ${Math.max(0, 1 - age / 1.7)})`;
      ctx.beginPath();
      ctx.arc(burst.x + Math.cos(a) * r, burst.y - 190 + Math.sin(a) * r + age * age * 42, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener("resize", resize);
resize();

// Screenshot scenes: deterministic poses of the real game (same code paths a
// player reaches), so the cover shows the archipelago at its most complete.
function applyShotScene(name) {
  const q = state.quests;
  state.frozen = true;
  if (name === "cover") {
    state.time = 42; state.forceHour = 17.55;
    state.courier.x = 1015; state.courier.y = 1246; state.courier.riding = true;
    state.courier.facing = 1; state.heading = -0.1;
    state.scooter.x = 1015; state.scooter.y = 1246; state.scooter.angle = -0.1;
    q.phase = "deliver"; q.carrying = "a jar of tideglass ink";
    q.discovered = new Set(["post", "harbor", "causeway"]);
    input.zoom = 0.96;
    state.camera.x = 1145; state.camera.y = 1148;
  } else if (name === "market") {
    state.time = 18; state.forceHour = 10.3;
    state.courier.x = 1318; state.courier.y = 1012; state.courier.facing = 1;
    state.courier.walkPhase = 1.2;
    state.scooter.x = 1246; state.scooter.y = 1064; state.scooter.angle = 0.3;
    q.index = 1; q.phase = "pickup"; q.stamps = 1;
    q.discovered = new Set(["post", "harbor", "causeway", "market", "shrine"]);
    q.dialogue = { name: "Darma", role: "coral spice seller", shownAt: 17,
      lines: ["Darma: Still warm from the causeway sun. Perfect ink.",
        "Darma: Take these coral peppers to Laras at the wind bell — she pays in songs."] };
    showBanner(q, "Delivered! Tide-pass stamped 1/6", 17.4, 8);
    input.zoom = 0.94;
    state.heading = 0.15;
    const darma = state.people.find((p) => p.id === "darma");
    darma.x = 1372; darma.y = 1006; darma.waving = true;
    state.camera.x = 1385; state.camera.y = 1005;
  } else if (name === "map") {
    state.time = 26; state.forceHour = 13.1;
    state.courier.x = 1760; state.courier.y = 830; state.courier.riding = true;
    state.heading = -0.55;
    state.scooter.x = 1760; state.scooter.y = 830; state.scooter.angle = -0.55;
    q.index = 3; q.phase = "deliver"; q.stamps = 3; q.carrying = "a flask of moonwell oil";
    q.discovered = new Set(["post", "harbor", "causeway", "market", "shrine", "bell", "mill", "volcano"]);
    state.mapOpen = true;
    state.camera.x = 1760; state.camera.y = 830;
  } else if (name === "night") {
    state.time = 105; state.forceHour = 20.35;
    state.forceWeather = { kind: "rain", label: "☂ monsoon squall", rain: 0.72 };
    state.courier.x = 2248; state.courier.y = 606; state.courier.facing = 1;
    state.courier.walkPhase = 0.6;
    state.heading = -0.5;
    state.scooter.x = 2176; state.scooter.y = 650; state.scooter.angle = -0.5;
    const rafi = state.people.find((p) => p.id === "rafi");
    rafi.x = 2302; rafi.y = 588; rafi.waving = true;
    q.index = 4; q.phase = "pickup"; q.stamps = 4;
    q.discovered = new Set(["post", "harbor", "causeway", "market", "shrine", "bell", "mill", "lighthouse", "observatory"]);
    q.dialogue = { name: "Rafi", role: "lighthouse keeper", shownAt: 104,
      lines: ["Rafi: The little fire will burn blue and steady tonight. Thank you.",
        "Rafi: Ayu at Balkon Bintang wants tonight's tide chart. Short hop, steep lane."] };
    showBanner(q, "Delivered! Tide-pass stamped 4/6", 104.4, 8);
    input.zoom = 0.8;
    state.camera.x = 2020; state.camera.y = 575;
  }
  refreshRoute(true);
}

const shotName = new URLSearchParams(window.location.search).get("shot");
if (shotName) applyShotScene(shotName);
announceQuest();
refreshRoute(true);

let lastStamp = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastStamp) / 1000);
  lastStamp = now;
  if (!state.frozen) {
    state.time += dt;
    state.routeTimer -= dt;
    updateCourier(dt);
    updateIslanders(state.people, state.courier, dt, state.time);
    const found = checkLandmarkDiscovery(state.quests, state.courier, state.time);
    if (found) audio.discover();
    state.dust = state.dust.filter((p) => state.time - p.born < p.life);
    updateFireworks(dt);
    refreshRoute();
    // Camera leads the courier slightly toward the direction of travel.
    const leadX = state.courier.x + state.courier.vx * 0.32;
    const leadY = state.courier.y + state.courier.vy * 0.32;
    state.camera.x += (leadX - state.camera.x) * Math.min(1, dt * 3.4);
    state.camera.y += (leadY - state.camera.y) * Math.min(1, dt * 3.4);
    audio.update();
  }
  state.hour = state.forceHour != null ? state.forceHour : hourOfDay(sky, state.time);
  state.weather = state.forceWeather || weatherAt(state.time);
  state.palette = paletteForHour(state.hour, state.weather.rain);
  const target = state.target;
  if (target) {
    state.targetDistance = Math.hypot(target.x - state.courier.x, target.y - state.courier.y);
    state.targetAngle = Math.atan2(target.y - state.courier.y, target.x - state.courier.x);
  } else { state.targetDistance = null; state.targetAngle = null; }
  updatePrompt();
  const w = canvas.clientWidth, h = canvas.clientHeight;
  drawWorld(w, h);
  drawSkyTint(ctx, w, h, state.palette);
  drawRainAndLeaves(ctx, w, h, state.time, state.weather, windGust(state.time));
  drawHud(ctx, w, h, state);
  if (!shotName && state.time < 9 && !state.mapOpen) drawControlsCard(ctx, w, h);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
