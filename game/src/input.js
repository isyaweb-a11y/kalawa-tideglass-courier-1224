// Keyboard and mouse for KALAWA: WASD or arrows to walk and ride, Shift to
// hurry, E to talk and mount, M for the archipelago map, mouse click to pin
// a waypoint the dotted route then follows, wheel to zoom the camera.

export function createInput(canvas, onAction) {
  const input = {
    keys: new Set(), waypoint: null, zoom: 1, mouseX: 0, mouseY: 0,
    axis() {
      let x = 0, y = 0;
      if (this.keys.has("a") || this.keys.has("arrowleft")) x -= 1;
      if (this.keys.has("d") || this.keys.has("arrowright")) x += 1;
      if (this.keys.has("w") || this.keys.has("arrowup")) y -= 1;
      if (this.keys.has("s") || this.keys.has("arrowdown")) y += 1;
      const len = Math.hypot(x, y) || 1;
      return { x: x / len, y: y / len, moving: x !== 0 || y !== 0 };
    },
    hurrying() { return this.keys.has("shift"); },
  };
  window.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();
    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) event.preventDefault();
    if (!event.repeat) {
      if (key === "e" || key === " ") onAction("interact");
      if (key === "m" || key === "tab") { event.preventDefault(); onAction("map"); }
      if (key === "b") onAction("bell");
      if (key === "escape") onAction("close");
    }
    input.keys.add(key);
  });
  window.addEventListener("keyup", (event) => input.keys.delete(event.key.toLowerCase()));
  window.addEventListener("blur", () => input.keys.clear());
  canvas.addEventListener("pointermove", (event) => {
    input.mouseX = event.clientX; input.mouseY = event.clientY;
  });
  canvas.addEventListener("pointerdown", (event) => {
    onAction("click", event.clientX, event.clientY);
  });
  canvas.addEventListener("wheel", (event) => {
    event.preventDefault();
    input.zoom = Math.max(0.68, Math.min(1.45, input.zoom * (event.deltaY < 0 ? 1.09 : 0.92)));
  }, { passive: false });
  return input;
}

export const CONTROL_LINES = [
  "WASD / arrows — walk & ride",
  "E — talk · mount scooter",
  "Shift — hurry    B — bell",
  "M — archipelago map",
  "Click — pin a route waypoint",
  "Wheel — camera zoom",
];
