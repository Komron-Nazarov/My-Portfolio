"use client";

import { useEffect, useRef } from "react";
import { sampleLogo, type LogoPoint } from "../data/kn-logo";
import { particleField, type Shape } from "./particle-field";

export type PortraitShape = "logo" | "portrait";

// Points for the bright parts of the photo, as shares of its frame.
function samplePhoto(image: HTMLImageElement, ratio: number, count: number): LogoPoint[] {
  const height = 150;
  const width = Math.max(1, Math.round(height * ratio));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context || !image.naturalWidth) return [];
  const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
  const [w, h] = [image.naturalWidth * scale, image.naturalHeight * scale];
  context.drawImage(image, (width - w) / 2, (height - h) / 2, w, h);
  const { data } = context.getImageData(0, 0, width, height);
  const points: LogoPoint[] = [];
  for (let tries = 0; tries < count * 40 && points.length < count; tries += 1) {
    const x = Math.floor(Math.random() * width);
    const y = Math.floor(Math.random() * height);
    const at = (y * width + x) * 4;
    const light = (data[at] * .3 + data[at + 1] * .59 + data[at + 2] * .11) / 255;
    if (Math.random() < light * light + .03) points.push({ x: x / width, y: y / height, red: points.length % 11 === 0 });
  }
  return points;
}

// Particles form the KN logo, hold it for a moment and turn into the portrait. Nothing waits for them:
// the text and the buttons are there from the start.
export default function HeroParticles({ shape, onShape }: { shape: PortraitShape | null; onShape: (shape: PortraitShape) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const field = useRef<ReturnType<typeof particleField>>(null);
  const shapes = useRef<Record<PortraitShape, Shape> | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    const hero = canvas?.parentElement;
    const photo = hero?.querySelector<HTMLElement>(".modern-photo");
    const image = photo?.querySelector("img");
    if (!canvas || !hero || !photo || !image) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small = window.matchMedia("(max-width: 900px)").matches;
    const count = small ? 1300 : 3400;
    let timer = 0;
    let cancelled = false;

    const begin = () => {
      if (cancelled) return;
      const frame = () => ({ x: photo.offsetLeft, y: photo.offsetTop, w: photo.offsetWidth, h: photo.offsetHeight });
      const square = () => {
        const { x, y, w, h } = frame();
        const side = Math.min(w, h) * .74;
        return { x: x + (w - side) / 2, y: y + (h - side) / 2, w: side, h: side };
      };
      const logo: Shape = { points: sampleLogo(still ? 9000 : count, true), box: square, shown: true };
      let portrait: Shape = { ...logo, shown: false };
      try {
        const points = samplePhoto(image, photo.offsetWidth / photo.offsetHeight, count);
        if (points.length) portrait = { points, box: frame, shown: false };
      } catch {
        // A photo from another domain cannot be read: the grains then keep the logo's places.
      }
      shapes.current = { logo, portrait };
      // Someone who has already scrolled, or comes back from a case, sees the photo at once.
      const intro = !still && performance.now() < 6000 && window.scrollY < 80;
      field.current = particleField({ canvas, host: hero, shape: intro ? logo : portrait, count, dust: small ? 50 : 190, still, quiet: hero.querySelector<HTMLElement>(".modern-hero-text") });
      if (intro) timer = window.setTimeout(() => onShape("portrait"), 1700);
      onShape(intro ? "logo" : "portrait");
    };
    if (image.complete) begin();
    else {
      image.addEventListener("load", begin, { once: true });
      image.addEventListener("error", begin, { once: true });
    }
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      image.removeEventListener("load", begin);
      image.removeEventListener("error", begin);
      field.current?.stop();
      field.current = null;
    };
  }, [onShape]);

  useEffect(() => {
    if (shape && shapes.current) field.current?.show(shapes.current[shape]);
  }, [shape]);

  return <canvas ref={ref} className="modern-particles" aria-hidden="true" />;
}
