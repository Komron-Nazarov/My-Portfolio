import { marks } from "../data/kn-logo";

// Takes the color of the text around it. Choose the variant by the size on screen, see kn-logo.ts.
export default function BrandMark({ variant = "small" }: { variant?: keyof typeof marks }) {
  const { viewBox, ring, letters } = marks[variant];
  return (
    <svg className="brand-logo" viewBox={viewBox} aria-hidden="true">
      <path d={ring + letters} fill="currentColor" />
    </svg>
  );
}
