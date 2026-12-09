// Design 3 floral art. The painted watercolour sprays live in public/d3 and are used here as
// cut-out images, so the flowers keep their hand-painted texture instead of being redrawn in SVG.
// Each spray can hang from a hairline thread and sway gently from its anchor.

import type { CSSProperties } from "react";

type Variant = 1 | 2 | 3 | 4;

const FLOWERS: Record<Variant, { src: string; w: number; h: number }> = {
  1: { src: "/d3/flower2decoration.webp", w: 429, h: 840 },
  2: { src: "/d3/flower3decoration.webp", w: 446, h: 669 },
  3: { src: "/d3/flower4decoration.webp", w: 599, h: 798 },
  4: { src: "/d3/flowersbackground.webp", w: 488, h: 732 },
};

type SprigProps = {
  size?: number;
  flip?: boolean;
  rotate?: number;
  style?: CSSProperties;
  /** Which painted spray to use: 1 and 4 are the tall ones, 2 and 3 the fuller clusters. */
  variant?: Variant;
  /** `true` for a default thread, a number for an exact thread length in px, `false` for none. */
  hang?: boolean | number;
  /** Seconds for one full sway; 0 turns the animation off. */
  sway?: number;
};

/** A painted floral spray. `hang` adds a thread above it and swings the whole sprig from the
 *  thread's anchor, which is what makes the petals feel loose on the page. */
export function Sprig({ size = 180, flip = false, rotate = 0, style, variant = 2, hang = false, sway = 6.5 }: SprigProps) {
  const flower = FLOWERS[variant];
  const thread = hang === true ? Math.round(size * 0.32) : typeof hang === "number" ? hang : 0;
  return (
    <div
      aria-hidden
      style={{
        width: size,
        transformOrigin: "top center",
        animation: sway > 0 ? `sway ${sway}s ease-in-out infinite` : undefined,
        pointerEvents: "none",
        ...style,
      }}
    >
      {thread > 0 && (
        <span
          style={{
            display: "block",
            width: 1,
            height: thread,
            margin: "0 auto",
            background: "linear-gradient(180deg, transparent, color-mix(in srgb, var(--accent) 55%, transparent))",
          }}
        />
      )}
      <img
        src={flower.src}
        alt=""
        width={flower.w}
        height={flower.h}
        draggable={false}
        style={{
          display: "block",
          width: "100%",
          height: "auto",
          transform: `${flip ? "scaleX(-1) " : ""}rotate(${rotate}deg)`,
          transformOrigin: "top center",
          filter: "drop-shadow(0 8px 12px color-mix(in srgb, var(--shade) 18%, transparent))",
        }}
      />
    </div>
  );
}

/** Small centred divider: hairlines either side of a painted flower bud. */
export function Divider() {
  return (
    <div aria-hidden style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 12, margin: "14px 0" }}>
      <span style={{ width: 60, height: 1, background: "linear-gradient(90deg, transparent, var(--hairline))" }} />
      <span style={{ display: "block", width: 26, transform: "rotate(-14deg)" }}>
        <img
          src={FLOWERS[2].src}
          alt=""
          width={FLOWERS[2].w}
          height={FLOWERS[2].h}
          draggable={false}
          style={{ display: "block", width: "100%", height: "auto", transformOrigin: "top center", animation: "sway 7.5s ease-in-out infinite" }}
        />
      </span>
      <span style={{ width: 60, height: 1, background: "linear-gradient(90deg, var(--hairline), transparent)" }} />
    </div>
  );
}
