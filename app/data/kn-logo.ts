// The KN marks from the brand book 1.2, one per size: "main" from 48 px, "small" for 25–47 px, "letters" without the ring for 16–24 px.
export const marks = {
  main: {
    viewBox: "97.3 103.6 776 776",
    ring: "M734.92 758.72L719.71 743.51A344.1 344.1 0 1 1 772.6 680.98L772.6 717.7A365.6 365.6 0 1 0 734.92 758.72Z",
    letters: "M227 290L296 290L296 431.6L227 370.2ZM227 390.1L519 653.5L519 724L503.2 724L296 520.2L296 675L227 675ZM466.1 302L554.1 302L368.3 466L458 551.4L458 418L507 418L754 665L754 751.5L520 517.5L520 632.6L307.4 441.4ZM690 380L754 380L754 645L690 581Z",
  },
  small: {
    viewBox: "97.3 103.6 776 776",
    ring: "M733.45 760.08L712.22 738.85A335.6 335.6 0 1 1 774.6 661.7L774.6 715.14A365.6 365.6 0 1 0 733.45 760.08Z",
    letters: "M231 294L292 294L292 422.69L231 368.41ZM231 399.1L515 655.28L515 720L504.84 720L292 510.66L292 671L231 671ZM467.61 306L543.52 306L362.38 465.89L462 560.73L462 422L505.34 422L750 666.66L750 741.84L516 507.84L516 623.62L313.42 441.44ZM694 384L750 384L750 635.34L694 579.34Z",
  },
  letters: {
    viewBox: "227 290 527 527",
    ring: "",
    letters: "M230 325.75L293 325.75L293 457.66L230 401.6ZM230 429.6L516 687.58L516 753.75L504.43 753.75L293 545.79L293 704.75L230 704.75ZM467.23 337.75L546.17 337.75L363.86 498.67L461 591.15L461 453.75L505.76 453.75L751 698.99L751 777.01L517 543.01L517 658.62L311.92 474.18ZM693 415.75L751 415.75L751 670.51L693 612.51Z",
  },
} as const;

export type LogoPoint = { x: number; y: number; red: boolean };

// Points inside the monogram, as shares of its box, in random order.
export function sampleLogo(count: number, withRing: boolean): LogoPoint[] {
  const size = 240;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return [];
  const [left, top, side] = marks.main.viewBox.split(" ").map(Number);
  const scale = size / side;
  const collect = () => {
    const { data } = context.getImageData(0, 0, size, size);
    const found: LogoPoint[] = [];
    for (let y = 0; y < size; y += 1) for (let x = 0; x < size; x += 1) {
      if (data[(y * size + x) * 4 + 3] > 128) found.push({ x: (x + Math.random()) / size, y: (y + Math.random()) / size, red: false });
    }
    context.clearRect(-9999, -9999, 99999, 99999);
    return found;
  };
  context.setTransform(scale, 0, 0, scale, -left * scale, -top * scale);
  context.fill(new Path2D(marks.main.letters));
  const all = collect();
  if (withRing) {
    context.fill(new Path2D(marks.main.ring));
    all.push(...collect());
  }
  if (!all.length) return [];
  for (let index = all.length - 1; index > 0; index -= 1) {
    const other = Math.floor(Math.random() * (index + 1));
    [all[index], all[other]] = [all[other], all[index]];
  }
  return Array.from({ length: count }, (_, index) => all[index % all.length]);
}
