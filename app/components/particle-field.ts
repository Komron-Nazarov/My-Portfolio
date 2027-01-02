import type { LogoPoint } from "../data/kn-logo";

// One engine for every particle drawing on the site. A field runs only while it is on screen.
export type Shape = { points: LogoPoint[]; box: () => Frame; shown: boolean };
type Frame = { x: number; y: number; w: number; h: number };
type Grain = { x: number; y: number; vx: number; vy: number; depth: number; phase: number; orbit: number; size: number; pull: number; swap: number };
type Dust = Grain & { homeX: number; homeY: number; speed: number; follower: boolean };
type Options = { canvas: HTMLCanvasElement; host: HTMLElement; shape: Shape; count: number; dust: number; still: boolean; quiet?: HTMLElement | null };

// The share of red grains around the logo and near the pointer. The logo itself is white: its grains take the
// color only on the way to the photo and give it back on the way home. The golden ratio spreads them evenly, so any part of the
// grains, like the ones near the pointer, keeps the same share.
const RED_SHARE = .3;
const [WHITE, RED] = [[230, 235, 240], [255, 36, 54]];
const isRed = (index: number) => index * .618034 % 1 < RED_SHARE;

const mix = (share: number) => `rgb(${WHITE.map((from, at) => Math.round(from + (RED[at] - from) * share)).join(" ")})`;
const [white, bright] = [mix(0), mix(1)];

const grainOf = (x: number, y: number): Grain => ({
  x, y, vx: 0, vy: 0, depth: (Math.random() - .5) * .09, phase: Math.random() * 6.28, orbit: 10 + Math.random() * 46,
  size: 1.1 + Math.random() * 1.1, pull: .035 + Math.random() * .04, swap: 0,
});

export function particleField({ canvas, host, shape: first, count, dust: dustCount, still, quiet }: Options) {
  const context = canvas.getContext("2d");
  if (!context) return null;
  const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
  const pointer = { x: 0, y: 0, strength: 0, inside: false };
  let shape = first;
  let [width, height, yaw, pitch, frame, last, changed] = [0, 0, 0, 0, 0, 0, 0];
  let hush: Frame | null = null;
  let top = 0;
  let visible = false;
  let strength = 1;
  let tint = first.shown ? 0 : 1;

  const measure = () => {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    if (!quiet) return;
    const [text, field] = [quiet.getBoundingClientRect(), canvas.getBoundingClientRect()];
    // The menu lies over the top of the same canvas.
    top = document.querySelector<HTMLElement>(".site-header")?.offsetHeight ?? 0;
    hush = { x: text.left - field.left, y: text.top - field.top, w: text.width, h: text.height };
  };
  measure();

  const box = shape.box();
  const grains = Array.from({ length: still ? shape.points.length : count }, () => {
    const angle = Math.random() * Math.PI * 2;
    const far = Math.max(box.w, box.h) * (.5 + Math.random() * .7);
    return grainOf(box.x + box.w / 2 + Math.cos(angle) * far, box.y + box.h / 2 + Math.sin(angle) * far);
  });
  const dust: Dust[] = Array.from({ length: still ? 0 : dustCount }, (_, index) => {
    const [homeX, homeY] = [Math.random(), Math.random()];
    return { ...grainOf(homeX * width, homeY * height), homeX, homeY, speed: .00004 + Math.random() * .0001, follower: index % 5 < 2 };
  });

  // Every grain has its own place and a spring to it. Near the pointer that place slides towards the
  // pointer, so the closest grains go with it, the rest lean a little, and all come back on their own.
  const move = (grain: Grain, homeX: number, homeY: number, reach: number, hold: number, step: number, now: number) => {
    let [toX, toY] = [homeX, homeY];
    let near = 0;
    if (pointer.strength > .01) {
      const dx = pointer.x - homeX;
      const dy = pointer.y - homeY;
      near = Math.max(hold, 1 - Math.hypot(dx, dy) / reach, 0) * pointer.strength;
      const angle = grain.phase + now / 1000 * (grain.phase > 3.14 ? 1.1 : -.9);
      const go = Math.min(.9, near * 1.25);
      toX += (dx + Math.cos(angle) * grain.orbit) * go + dx * .012 * pointer.strength;
      toY += (dy + Math.sin(angle) * grain.orbit) * go + dy * .012 * pointer.strength;
    }
    grain.vx = (grain.vx + (toX - grain.x) * grain.pull * step) * .82 ** step;
    grain.vy = (grain.vy + (toY - grain.y) * grain.pull * step) * .82 ** step;
    grain.x += grain.vx * step;
    grain.y += grain.vy * step;
    return near;
  };

  // Nothing is drawn over the text: a grain fades out on the way to it and comes back behind it.
  const clear = (x: number, y: number) => {
    if (!hush) return 1;
    const away = Math.max(hush.x - x, x - hush.x - hush.w, hush.y - y, y - hush.y - hush.h);
    return Math.max(0, Math.min(1, (away - 6) / 34, (y - top - 4) / 24));
  };

  const paint = (grain: Grain, color: string, full: number) => {
    const alpha = Math.min(1, full) * clear(grain.x, grain.y);
    if (alpha < .02) return;
    context.globalAlpha = alpha;
    context.fillStyle = color;
    context.fillRect(grain.x, grain.y, grain.size, grain.size);
  };

  const draw = (now: number) => {
    frame = 0;
    if (!still && (!visible || document.hidden)) { last = 0; return; }
    const step = last ? Math.min(2.5, Math.max(.3, (now - last) / 16.7)) : 1;
    last = now;
    context.globalAlpha = 1;
    context.clearRect(0, 0, width, height);
    const area = shape.box();
    const [centerX, centerY] = [area.x + area.w / 2, area.y + area.h / 2];
    pointer.strength += ((pointer.inside ? 1 : 0) - pointer.strength) * Math.min(1, .07 * step);
    const limit = (value: number) => Math.max(-1, Math.min(1, value));
    if (!still) {
      const turn = pointer.strength;
      yaw += (limit((pointer.x - centerX) / area.w) * .6 * turn + Math.sin(now / 1900) * .22 * (1 - turn) - yaw) * .06 * step;
      pitch += (limit((pointer.y - centerY) / area.h) * .45 * turn - pitch) * .06 * step;
    }
    strength += ((shape.shown ? 1 : 0) - strength) * Math.min(1, (now - changed > 650 ? .055 : .0) * step);
    if (still) strength = shape.shown ? 1 : 0;
    tint += ((shape.shown ? 0 : 1) - tint) * Math.min(1, .09 * step);
    const turning = mix(tint);
    const [cosY, sinY, cosX, sinX] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)];
    const flat = shape.shown ? 1 : 0;
    for (let index = 0; index < grains.length; index += 1) {
      const grain = grains[index];
      const point = shape.points[index % shape.points.length];
      const px = point.x - .5;
      const py = point.y - .5;
      const x3 = px * cosY + grain.depth * sinY;
      const z1 = grain.depth * cosY - px * sinY;
      const y3 = py * cosX - z1 * sinX;
      const scale = 1 / (1 - (z1 * cosX + py * sinX) * .5);
      const homeX = centerX + (flat ? x3 * scale : px) * area.w;
      const homeY = centerY + (flat ? y3 * scale : py) * area.h;
      if (still) {
        grain.x = homeX;
        grain.y = homeY;
        paint(grain, white, strength);
        continue;
      }
      const near = move(grain, homeX, homeY, 125, 0, step, now);
      // Once the photo is there only the grains around the pointer show.
      paint(grain, isRed(index) ? turning : white, Math.max(strength * .95, near * 1.1));
    }
    for (let index = 0; index < dust.length; index += 1) {
      const speck = dust[index];
      speck.homeX = (speck.homeX + speck.speed * step) % 1;
      const near = move(speck, speck.homeX * width, speck.homeY * height + Math.sin(now / 2500 + speck.phase) * 16, 240, speck.follower ? .72 : 0, step, now);
      const over = near < .2 && speck.x > area.x && speck.x < area.x + area.w && speck.y > area.y && speck.y < area.y + area.h;
      if (!over) {
        // Red is darker than white, so at rest it is drawn a little stronger.
        const red = isRed(index);
        paint(speck, red ? bright : white, (red ? .6 : .28) + near * .75);
      }
    }
    if (!still) frame = requestAnimationFrame(draw);
  };
  const resume = () => {
    if (still) draw(0);
    else if (!frame && visible && !document.hidden) frame = requestAnimationFrame(draw);
  };

  const place = (x: number, y: number) => {
    const area = canvas.getBoundingClientRect();
    pointer.x = x - area.left;
    pointer.y = y - area.top;
    pointer.inside = true;
  };
  const leave = () => { pointer.inside = false; };
  const mouse = (event: PointerEvent) => { if (event.pointerType !== "touch") place(event.clientX, event.clientY); };
  const touch = (event: TouchEvent) => { if (event.touches[0]) place(event.touches[0].clientX, event.touches[0].clientY); };
  const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; resume(); });
  observer.observe(canvas);
  const resize = new ResizeObserver(() => { measure(); resume(); });
  resize.observe(canvas);
  if (quiet) resize.observe(quiet);
  if (!still) {
    host.addEventListener("pointermove", mouse, { passive: true });
    host.addEventListener("pointerleave", leave);
    host.addEventListener("touchstart", touch, { passive: true });
    host.addEventListener("touchmove", touch, { passive: true });
    host.addEventListener("touchend", leave);
    host.addEventListener("touchcancel", leave);
    document.addEventListener("visibilitychange", resume);
  }

  return {
    show(next: Shape) {
      shape = next;
      changed = next.shown ? 0 : performance.now();
      resume();
    },
    stop() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      resize.disconnect();
      host.removeEventListener("pointermove", mouse);
      host.removeEventListener("pointerleave", leave);
      host.removeEventListener("touchstart", touch);
      host.removeEventListener("touchmove", touch);
      host.removeEventListener("touchend", leave);
      host.removeEventListener("touchcancel", leave);
      document.removeEventListener("visibilitychange", resume);
    },
  };
}
