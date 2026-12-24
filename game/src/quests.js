// The delivery chain: six parcels that pull the courier across every island
// of Kalawa in turn, each leg teaching a new causeway. Talking to the sender
// loads the parcel, the dotted route and beacon point at the receiver, and
// every delivery stamps the courier's tide-pass and opens the next errand.

import { DELIVERY_CHAIN, LANDMARKS } from "./world-data.js";

export function createQuestState() {
  return {
    index: 0, phase: "pickup", stamps: 0, carrying: null,
    dialogue: null, banner: null, bannerUntil: 0,
    discovered: new Set(["post"]), finished: false, festivalAt: 0,
  };
}

export function currentDelivery(quests) {
  return quests.index < DELIVERY_CHAIN.length ? DELIVERY_CHAIN[quests.index] : null;
}

export function questTargetPerson(quests, people) {
  const delivery = currentDelivery(quests);
  if (!delivery) return null;
  const id = quests.phase === "pickup" ? delivery.from : delivery.to;
  return people.find((p) => p.id === id) || null;
}

export function questTrackerLines(quests, people) {
  const delivery = currentDelivery(quests);
  if (!delivery) {
    return ["★ Festival of Lanterns", "Return to Dermaga Senja harbor", "Every island lit, courier."];
  }
  const target = questTargetPerson(quests, people);
  if (quests.phase === "pickup") {
    return [`✉ ${delivery.title}`, `Collect ${delivery.parcel}`, `from ${target.name}, ${target.role}`];
  }
  return [`✉ ${delivery.title}`, `Deliver ${delivery.parcel}`, `to ${target.name}, ${target.role}`];
}

export function talkToIslander(quests, person, time) {
  const delivery = currentDelivery(quests);
  if (!delivery) {
    quests.dialogue = { name: person.name, role: person.role, lines: [`${person.name}: The lanterns rise tonight, courier. See you at the harbor.`], shownAt: time };
    return "chat";
  }
  if (quests.phase === "pickup" && person.id === delivery.from) {
    quests.phase = "deliver";
    quests.carrying = delivery.parcel;
    quests.dialogue = { name: person.name, role: person.role, lines: delivery.pickup, shownAt: time };
    showBanner(quests, `Parcel loaded: ${delivery.parcel}`, time);
    return "pickup";
  }
  if (quests.phase === "deliver" && person.id === delivery.to) {
    quests.stamps += 1;
    quests.carrying = null;
    quests.dialogue = { name: person.name, role: person.role, lines: delivery.deliver, shownAt: time };
    quests.index += 1;
    quests.phase = "pickup";
    if (quests.index >= DELIVERY_CHAIN.length) {
      quests.finished = true;
      quests.festivalAt = time;
      showBanner(quests, "★ All six parcels delivered — Festival of Lanterns!", time, 7);
    } else {
      showBanner(quests, `Delivered! Tide-pass stamped ${quests.stamps}/6`, time);
    }
    return "deliver";
  }
  const smallTalk = {
    sari: "Sari: The tide post never sleeps, but you should, sometimes.",
    bimo: "Bimo: Press E beside the scooter to ride. Roads are faster than grass.",
    laras: "Laras: The bell rings itself when the trade wind turns.",
    darma: "Darma: Coral peppers, sea salt, stories — the market sells all three.",
    nila: "Nila: The moon well reflects one more moon than the sky holds.",
    rafi: "Rafi: Little fire, long shadow. Ships steer by both.",
    ayu: "Ayu: Every star chart is just a map that learned patience.",
    timo: "Timo: Rain tea tastes best while it is still raining.",
    wulan: "Wulan: A lantern is a small sun you can carry politely.",
    jaka: "Jaka: Ferries rest when causeways shine. Ride on, courier.",
  };
  quests.dialogue = { name: person.name, role: person.role, lines: [smallTalk[person.id] || `${person.name}: Safe roads, courier.`], shownAt: time };
  return "chat";
}

export function showBanner(quests, text, time, seconds = 4.2) {
  quests.banner = text;
  quests.bannerUntil = time + seconds;
}

export function checkLandmarkDiscovery(quests, courier, time) {
  for (const mark of LANDMARKS) {
    if (quests.discovered.has(mark.id)) continue;
    if (Math.hypot(courier.x - mark.x, courier.y - mark.y) < 150) {
      quests.discovered.add(mark.id);
      showBanner(quests, `${mark.icon} Discovered ${mark.name} — ${mark.sub} (${quests.discovered.size}/${LANDMARKS.length})`, time);
      return mark;
    }
  }
  return null;
}

export function nearestIslander(people, courier, radius = 92) {
  let best = null, bestDist = radius;
  for (const person of people) {
    const dist = Math.hypot(person.x - courier.x, person.y - courier.y);
    if (dist < bestDist) { best = person; bestDist = dist; }
  }
  return best;
}
