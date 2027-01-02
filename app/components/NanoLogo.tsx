"use client";

import { useEffect, useRef } from "react";
import { sampleLogo } from "../data/kn-logo";
import { particleField } from "./particle-field";

// The letters of the logo with a little dust around them, inside the ring of the contact section, which stands for the logo's own ring.
export default function NanoLogo() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const host = canvas?.closest("section");
    if (!canvas || !host) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const count = window.matchMedia("(max-width: 900px)").matches ? 1000 : 2800;
    const box = () => {
      const side = canvas.clientWidth * .74;
      const edge = (canvas.clientWidth - side) / 2;
      return { x: edge, y: edge, w: side, h: side };
    };
    const field = particleField({ canvas, host, shape: { points: sampleLogo(still ? 7000 : count, false), box, shown: true }, count, dust: 84, still });
    return () => field?.stop();
  }, []);

  return <canvas ref={ref} className="nano-logo" aria-hidden="true" />;
}
