// Actors for KALAWA: the courier on foot with a parcel satchel, the
// wind-scooter she rides between islands, and the islanders who wander
// their home lanes, wave when she passes and carry the quest markers.

import { roundRect } from "./terrain.js";

export function createCourier() {
  return {
    x: 520, y: 1470, vx: 0, vy: 0, facing: 1, walkPhase: 0,
    riding: false, speedNow: 0, coat: "#e4572e", scarf: "#e9c46a",
  };
}

export function createWindScooter(x, y) {
  return { x, y, angle: -0.4, parked: true, bellRing: 0, lean: 0 };
}

export function drawCourierOnFoot(ctx, courier, time, carrying) {
  const bob = Math.abs(Math.sin(courier.walkPhase)) * 3;
  const step = Math.sin(courier.walkPhase) * 9;
  ctx.save();
  ctx.translate(courier.x, courier.y);
  ctx.scale(courier.facing, 1);
  drawShadow(ctx, 20);
  // Legs mid-stride, teal trousers, brown boots.
  ctx.strokeStyle = "#14666b"; ctx.lineWidth = 8; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(0, -20 - bob); ctx.lineTo(step, -2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -20 - bob); ctx.lineTo(-step, -2); ctx.stroke();
  ctx.fillStyle = "#4a3220";
  ctx.beginPath(); ctx.ellipse(step + 3, -1, 7, 4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-step + 3, -1, 7, 4, 0, 0, Math.PI * 2); ctx.fill();
  // Coral courier coat with a cream satchel strap.
  ctx.fillStyle = courier.coat;
  roundRect(ctx, -13, -52 - bob, 27, 36, 10); ctx.fill();
  ctx.strokeStyle = "#f6e7d8"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-11, -50 - bob); ctx.lineTo(12, -24 - bob); ctx.stroke();
  ctx.fillStyle = "#7f5539";
  roundRect(ctx, 6, -30 - bob, 20, 17, 4); ctx.fill();
  ctx.fillStyle = "#e9c46a"; ctx.fillRect(6, -30 - bob, 20, 5);
  if (carrying) drawParcel(ctx, 16, -42 - bob, time);
  // Swinging arm, head, hair bun and the yellow scarf streaming behind.
  ctx.strokeStyle = courier.coat; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(6, -46 - bob); ctx.lineTo(6 - step * 0.8, -26 - bob); ctx.stroke();
  ctx.fillStyle = "#a0662c";
  ctx.beginPath(); ctx.arc(2, -64 - bob, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#1d1d2b";
  ctx.beginPath(); ctx.arc(-1, -70 - bob, 13, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  ctx.beginPath(); ctx.arc(-12, -74 - bob, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#1d1d2b";
  ctx.beginPath(); ctx.arc(8, -63 - bob, 2.2, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = courier.scarf; ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-4, -54 - bob);
  ctx.quadraticCurveTo(-26, -50 - bob + Math.sin(time * 5) * 4, -40, -42 - bob + Math.sin(time * 5 + 1) * 6);
  ctx.stroke();
  ctx.restore();
}

export function drawParcel(ctx, x, y, time) {
  ctx.save();
  ctx.translate(x, y + Math.sin(time * 3) * 1.5);
  ctx.rotate(-0.08);
  ctx.fillStyle = "#e9d8a6"; roundRect(ctx, -13, -10, 26, 20, 3); ctx.fill();
  ctx.strokeStyle = "#c1443c"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(0, 10);
  ctx.moveTo(-13, 0); ctx.lineTo(13, 0); ctx.stroke();
  ctx.fillStyle = "#2a9d8f";
  ctx.beginPath(); ctx.arc(7, -5, 4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawWindScooter(ctx, scooter, courier, time, carrying) {
  ctx.save();
  ctx.translate(scooter.x, scooter.y);
  const flip = Math.cos(scooter.angle) < 0 ? -1 : 1;
  ctx.scale(flip, 1);
  ctx.rotate(scooter.lean * flip);
  drawShadow(ctx, 44);
  // Wheels with spinning spokes, teal body, cream windscreen, parcel crate.
  for (const wx of [-30, 32]) {
    ctx.fillStyle = "#263238";
    ctx.beginPath(); ctx.arc(wx, -12, 14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#cfd8dc";
    ctx.beginPath(); ctx.arc(wx, -12, 6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#90a4ae"; ctx.lineWidth = 2.4;
    for (let s = 0; s < 3; s++) {
      const a = time * (courier && courier.riding ? 14 : 0) + s * 2.09;
      ctx.beginPath();
      ctx.moveTo(wx, -12);
      ctx.lineTo(wx + Math.cos(a) * 11, -12 + Math.sin(a) * 11);
      ctx.stroke();
    }
  }
  ctx.fillStyle = "#118ab2";
  ctx.beginPath();
  ctx.moveTo(-38, -22);
  ctx.quadraticCurveTo(-30, -44, -2, -42);
  ctx.lineTo(22, -40);
  ctx.quadraticCurveTo(40, -38, 40, -24);
  ctx.lineTo(30, -14); ctx.lineTo(-26, -14);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#0b6e8c";
  roundRect(ctx, -24, -52, 34, 13, 6); ctx.fill(); // saddle
  ctx.strokeStyle = "#37474f"; ctx.lineWidth = 5; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(30, -38); ctx.lineTo(38, -66); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(28, -66); ctx.lineTo(48, -68); ctx.stroke();
  ctx.fillStyle = "rgba(190,235,245,0.75)";
  ctx.beginPath();
  ctx.moveTo(34, -64); ctx.quadraticCurveTo(56, -78, 54, -52);
  ctx.quadraticCurveTo(44, -44, 36, -48); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#ffd166";
  ctx.beginPath(); ctx.arc(42, -46, 6, 0, Math.PI * 2); ctx.fill();
  // Rear crate, stamped with the tide post wave.
  ctx.fillStyle = "#7f5539"; roundRect(ctx, -58, -54, 30, 28, 4); ctx.fill();
  ctx.strokeStyle = "#e9c46a"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(-43, -40, 8, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
  if (carrying) drawParcel(ctx, -43, -62, time);
  if (courier && courier.riding) drawRidingCourier(ctx, courier, time);
  ctx.restore();
}

function drawRidingCourier(ctx, courier, time) {
  const bounce = Math.sin(time * 18) * 1.2;
  ctx.strokeStyle = "#14666b"; ctx.lineWidth = 9; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-8, -56 + bounce); ctx.lineTo(8, -38); ctx.lineTo(2, -20); ctx.stroke();
  ctx.fillStyle = courier.coat;
  roundRect(ctx, -22, -96 + bounce, 30, 46, 11); ctx.fill();
  ctx.strokeStyle = "#f6e7d8"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-19, -92 + bounce); ctx.lineTo(6, -60 + bounce); ctx.stroke();
  ctx.strokeStyle = courier.coat; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(2, -86 + bounce); ctx.lineTo(34, -68 + bounce); ctx.stroke();
  ctx.fillStyle = "#a0662c";
  ctx.beginPath(); ctx.arc(-6, -108 + bounce, 14, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#1d1d2b";
  ctx.beginPath(); ctx.arc(-9, -114 + bounce, 14, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  ctx.beginPath(); ctx.arc(-21, -118 + bounce, 7.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#1d1d2b";
  ctx.beginPath(); ctx.arc(1, -107 + bounce, 2.3, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = courier.scarf; ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-14, -98 + bounce);
  ctx.quadraticCurveTo(-44, -94 + Math.sin(time * 7) * 5, -66, -82 + Math.sin(time * 7 + 1.4) * 8);
  ctx.stroke();
}

export function drawIslander(ctx, person, time, marker) {
  const bob = Math.abs(Math.sin(person.walkPhase || 0)) * 2.4;
  ctx.save();
  ctx.translate(person.x, person.y);
  drawShadow(ctx, 17);
  ctx.strokeStyle = "#37474f"; ctx.lineWidth = 7; ctx.lineCap = "round";
  const step = Math.sin(person.walkPhase || 0) * 7;
  ctx.beginPath(); ctx.moveTo(0, -18 - bob); ctx.lineTo(step, -1); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -18 - bob); ctx.lineTo(-step, -1); ctx.stroke();
  ctx.fillStyle = person.coat;
  roundRect(ctx, -12, -48 - bob, 24, 34, 9); ctx.fill();
  ctx.fillStyle = "rgba(246,231,216,0.85)";
  ctx.fillRect(-12, -30 - bob, 24, 5);
  // A friendly wave when the courier is near.
  const wave = person.waving ? Math.sin(time * 9) * 0.5 : 0;
  ctx.strokeStyle = person.coat; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(9, -42 - bob);
  ctx.lineTo(20, (person.waving ? -62 : -24) - bob + wave * 8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-9, -42 - bob); ctx.lineTo(-17, -24 - bob); ctx.stroke();
  ctx.fillStyle = person.skin;
  ctx.beginPath(); ctx.arc(0, -60 - bob, 12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = person.hair;
  ctx.beginPath(); ctx.arc(-1, -65 - bob, 12, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillRect(-13, -66 - bob, 5, 18);
  ctx.fillStyle = "#1d1d2b";
  ctx.beginPath(); ctx.arc(4, -59 - bob, 2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(-4, -59 - bob, 2, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#7a4a21"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(0, -54 - bob, 4.5, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
  ctx.restore();
  if (marker) drawQuestMarker(ctx, person.x, person.y - 104 + Math.sin(time * 3.2) * 5, marker);
}

export function drawQuestMarker(ctx, x, y, kind) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = kind === "deliver" ? "#2a9d8f" : "#e9c46a";
  ctx.strokeStyle = "#263238"; ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(0, 16); ctx.quadraticCurveTo(-15, -2, -13, -13);
  ctx.quadraticCurveTo(-11, -26, 0, -26);
  ctx.quadraticCurveTo(11, -26, 13, -13);
  ctx.quadraticCurveTo(15, -2, 0, 16);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#263238";
  ctx.font = "900 19px Georgia, serif";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(kind === "deliver" ? "✓" : "!", 0, -13);
  ctx.restore();
}

export function drawObjectiveBeacon(ctx, x, y, time, palette) {
  const pulse = 0.5 + Math.sin(time * 3) * 0.18;
  const grad = ctx.createLinearGradient(0, y - 260, 0, y);
  grad.addColorStop(0, "rgba(255,209,102,0)");
  grad.addColorStop(1, `rgba(255,209,102,${pulse})`);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(x - 16, y); ctx.lineTo(x - 34, y - 260);
  ctx.lineTo(x + 34, y - 260); ctx.lineTo(x + 16, y);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = `rgba(255,209,102,${0.55 + pulse * 0.4})`;
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(x, y, 44 + Math.sin(time * 3) * 8, 15, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = palette.lantern;
  for (let i = 0; i < 5; i++) {
    const a = time * 1.8 + i * 1.256;
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * 40, y - 30 - i * 34 - Math.sin(time * 2 + i) * 8, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawShadow(ctx, rx) {
  ctx.fillStyle = "rgba(20,32,30,0.32)";
  ctx.beginPath(); ctx.ellipse(4, 2, rx, rx * 0.3, 0, 0, Math.PI * 2); ctx.fill();
}

export function updateIslanders(people, courier, dt, time) {
  for (const person of people) {
    const dx = person.home[0] - person.x, dy = person.home[1] - person.y;
    const distHome = Math.hypot(dx, dy);
    person.waving = Math.hypot(courier.x - person.x, courier.y - person.y) < 150;
    if (person.waving) { person.walkPhase = 0; continue; }
    const drift = Math.sin(time * 0.35 + person.home[0] * 0.01);
    const tx = person.home[0] + Math.cos(time * 0.22 + person.home[1]) * person.wander;
    const ty = person.home[1] + Math.sin(time * 0.19 + person.home[0]) * person.wander * 0.6;
    const mx = tx - person.x, my = ty - person.y;
    const dist = Math.hypot(mx, my);
    if (dist > 6 && distHome < person.wander + 90) {
      const speed = 26 * dt;
      person.x += (mx / dist) * Math.min(speed, dist);
      person.y += (my / dist) * Math.min(speed, dist);
      person.walkPhase = (person.walkPhase || 0) + dt * 7;
    } else if (drift > 0.9) {
      person.walkPhase = 0;
    }
  }
}
