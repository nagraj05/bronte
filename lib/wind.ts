import { gsap } from "@/lib/gsap";

/** One wind for the whole app, so grass and lettering lean together. */
const gust = { x: 0, force: 0 };

/** Wind strength (roughly -1.5 to 1.5) at a viewport x, at time t in seconds. */
export function windAt(x: number, t: number) {
  const breeze =
    0.28 +
    0.3 * Math.sin(t * 0.9 - x * 0.004) +
    0.14 * Math.sin(t * 2.1 - x * 0.011);
  const distance = (x - gust.x) / 200;
  return breeze + gust.force * Math.exp(-distance * distance);
}

function onPointerMove(event: PointerEvent) {
  gust.x = event.clientX;
  gust.force = gsap.utils.clamp(-1.2, 1.2, gust.force + event.movementX * 0.02);
  gsap.to(gust, {
    force: 0,
    duration: 1.8,
    ease: "elastic.out(1, 0.35)",
    overwrite: true,
  });
}

let listeners = 0;

/** Let pointer movement stir the wind. Returns an unsubscribe function. */
export function stirWithPointer() {
  if (listeners++ === 0) window.addEventListener("pointermove", onPointerMove);
  return () => {
    if (--listeners === 0) {
      window.removeEventListener("pointermove", onPointerMove);
    }
  };
}
