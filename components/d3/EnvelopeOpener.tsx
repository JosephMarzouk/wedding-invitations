"use client";
import { useState, type CSSProperties } from "react";
import { useOpening } from "../useOpening";
import { Sprig } from "./Florals";

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

// One painted asset, `envelope1background` (851x984, transparent background), is cut into the
// parts of a single physical envelope that share one hinge, so it moves like paper rather than as
// separate pictures sliding about:
//   back   - the whole lower body; its upper part is the inside of the envelope seen through the mouth
//   pocket - the front panels (side flaps + bottom flap) clipped out of that same body, drawn over the
//            photos so they genuinely come out from inside
//   flap   - hinged on the fold line (384px down). Its inside face is the painted lace liner; its
//            outside face is the same silhouette (taken from the asset's alpha) filled with the navy
//            card stock. Closed, it is folded down over the mouth (180deg); opening swings it up
//            through edge-on to standing open (0deg), shaded by its angle to the light.
//   seal   - the painted gold seal, kept on top so the flap tip tucks under it when closed.
const ASSET = "/d3/envelope1background.webp";
const W = 851, H = 984, FOLD_PX = 384;
const FOLD = FOLD_PX / H; // flap share of the image height
const BODY = 1 - FOLD; // body share of the image height
// Front pocket outline in body-relative % (measured off the artwork): the side flaps meet the
// bottom flap's top edge at x=290..565px, y=672px.
const POCKET = `polygon(0 6.8%, ${(290 / W) * 100}% 48%, ${(565 / W) * 100}% 48%, 100% 6.8%, 100% 100%, 0 100%)`;
// Seal box in full-image px.
const SEAL = { x: 355, y: 670, w: 134, h: 134 };
// Paper grain for the flap's outside face.
const GRAIN = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .07 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

type Props = { a: string; b: string; dateLine: string; kicker: string; photos: [string, string]; hint: string; rtl: boolean };

/** Design 3 opener: the painted navy envelope sealed with gold wax. It starts closed; scrolling (or
 *  a tap) swings the flap up, the two photos slide out of the mouth, then the names write in. Same
 *  useOpening contract as the other openers. */
export default function EnvelopeOpener({ a, b, dateLine, kicker, photos, hint, rtl }: Props) {
  const { ref, p: raw, openCard } = useOpening();
  const [reduced] = useState(() => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const p = reduced ? (raw < 0.35 ? 0 : 1) : raw;

  const open = ease(clamp((p - 0.02) / 0.4, 0, 1)); // flap: 0 = folded shut, 1 = standing open
  const angle = -180 * (1 - open); // rotateX: -180 closed over the mouth, -90 edge-on toward you, 0 open
  const flapUp = open > 0.5; // past edge-on the flap sits behind the photos
  const rise = clamp((p - 0.36) / 0.44, 0, 1); // photos come up out of the pocket
  const r = 1 - (1 - rise) ** 3;
  const fan = clamp((rise - 0.45) / 0.55, 0, 1); // ...and fan apart once clear of the pocket
  const names = clamp((p - 0.68) / 0.28, 0, 1); // names + date fade in
  // light falls from above: each face darkens as it turns edge-on
  const innerShade = 0.55 * clamp((1 - open) * 2, 0, 1);
  const outerShade = 0.55 * clamp(open * 2, 0, 1);

  const photo = (src: string, i: number) => {
    const dir = (i === 0 ? -1 : 1) * (rtl ? -1 : 1);
    return (
      <div
        key={i}
        style={{
          position: "absolute", left: "50%", bottom: "3%", width: "42%", aspectRatio: "4 / 5", marginLeft: "-21%",
          padding: "5px 5px 12px", background: "#fffdf8",
          boxShadow: "0 1px 1px rgba(0,0,0,.08), 0 14px 24px -12px rgba(0,0,0,.5)",
          transform: `translate(${(dir * (6 + fan * 36)).toFixed(1)}%, ${(42 - r * (i === 0 ? 116 : 108)).toFixed(1)}%) rotate(${(dir * (1.5 + fan * 7)).toFixed(2)}deg)`,
          zIndex: i === 0 ? 1 : 2,
        }}
      >
        <img src={src} alt="" draggable={false} style={{ display: "block", width: "100%", height: "100%", objectFit: "cover" }} />
      </div>
    );
  };

  // The flap's silhouette, from the asset's alpha (top FOLD of the image).
  const flapMask: CSSProperties = {
    WebkitMaskImage: `url(${ASSET})`, maskImage: `url(${ASSET})`,
    WebkitMaskSize: "100% auto", maskSize: "100% auto",
    WebkitMaskPosition: "0 0", maskPosition: "0 0",
    WebkitMaskRepeat: "no-repeat", maskRepeat: "no-repeat",
  };
  const face: CSSProperties = { position: "absolute", inset: 0, backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" };
  const layer = (style: CSSProperties): CSSProperties => ({ position: "absolute", left: 0, right: 0, bottom: 0, height: `${BODY * 100}%`, ...style });

  return (
    <section ref={ref} style={{ position: "relative", height: "220vh", background: "var(--bg)" }}>
      <div style={{ position: "sticky", top: 0, height: "100dvh", overflow: "hidden", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "min(3vh, 24px)", padding: "0 16px" }}>
        {/* Castle scenery behind the envelope, faded into the paper. */}
        <div aria-hidden style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
          <img
            src="/d3/backgroundcastle2.webp"
            alt=""
            draggable={false}
            style={{
              position: "absolute", left: "50%", bottom: "-8%", width: "min(140vw, 1050px)", maxWidth: "none",
              transform: "translateX(-50%)", opacity: .55, mixBlendMode: "multiply",
              filter: "drop-shadow(0 24px 40px rgba(0, 20, 45, .18))",
            }}
          />
          <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 70% 60% at 50% 55%, transparent 20%, color-mix(in srgb, var(--bg) 55%, transparent) 72%), linear-gradient(180deg, var(--bg), transparent 25%, transparent 75%, color-mix(in srgb, var(--bg) 85%, transparent))" }} />
        </div>

        <div className="w-kicker" style={{ position: "relative", zIndex: 4 }}>{kicker}</div>

        {/* Painted sprays hanging in from the corners. */}
        <Sprig variant={4} size={150} hang={100} sway={7.5} style={{ position: "absolute", top: 0, insetInlineStart: "-2%", zIndex: 1, width: "min(26vw, 150px)" }} />
        <Sprig variant={1} size={130} hang={70} sway={8.5} flip style={{ position: "absolute", top: 0, insetInlineEnd: "-1%", zIndex: 1, width: "min(22vw, 130px)" }} />

        <button
          type="button" aria-label="Open invitation" onClick={openCard}
          style={{
            position: "relative", width: "min(70vw, 312px, 34dvh)", aspectRatio: "851 / 984", flexShrink: 0,
            border: 0, padding: 0, background: "transparent", perspective: "1200px",
            cursor: p > 0.9 ? "default" : "pointer", pointerEvents: p > 0.9 ? "none" : "auto", zIndex: 2,
          } as CSSProperties}
        >
          {/* contact shadow on the table */}
          <div style={{ position: "absolute", left: "7%", right: "7%", bottom: "-3%", height: "8%", borderRadius: "50%", background: "radial-gradient(ellipse at center, rgba(0,20,45,.35), transparent 70%)", filter: "blur(6px)", zIndex: 0 }} />

          {/* back of the envelope: the full painted body (its inside shows through the mouth) */}
          <div aria-hidden style={layer({ overflow: "hidden", zIndex: 1 })}>
            <img src={ASSET} alt="" draggable={false} style={{ position: "absolute", left: 0, bottom: 0, width: "100%", height: "auto", display: "block" }} />
          </div>

          {/* the flap, hinged on the fold line. Rendered behind the photos once it stands open. */}
          <div
            aria-hidden
            style={{
              position: "absolute", left: 0, right: 0, top: 0, height: `${FOLD * 100}%`, zIndex: flapUp ? 2 : 5,
              transformOrigin: "50% 100%", transformStyle: "preserve-3d", transform: `rotateX(${angle.toFixed(2)}deg)`, willChange: "transform",
            }}
          >
            {/* inside face: the painted lace liner */}
            <div style={{ ...face, overflow: "hidden" }}>
              <img src={ASSET} alt="" draggable={false} style={{ position: "absolute", left: 0, top: 0, width: "100%", height: "auto", display: "block" }} />
              <div style={{ position: "absolute", inset: 0, ...flapMask, background: "#000a18", opacity: innerShade }} />
            </div>
            {/* outside face: the same silhouette in navy card stock, mirrored so it folds down tip-first */}
            <div style={{ ...face, transform: "rotateX(180deg)" }}>
              <div style={{ position: "absolute", inset: 0, transform: "scaleY(-1)", ...flapMask, background: `${GRAIN}, linear-gradient(180deg, #0a1a33 0%, #0d1f3c 55%, #0b1b36 100%)` }}>
                {/* a faint crease highlight along the hinge, darkening toward the tip */}
                <div style={{ position: "absolute", inset: 0, background: "linear-gradient(0deg, rgba(255,255,255,.07), transparent 12%, transparent 70%, rgba(0,0,0,.18))" }} />
                <div style={{ position: "absolute", inset: 0, background: "#000a18", opacity: outerShade }} />
              </div>
            </div>
          </div>

          {/* shadow the closed flap casts onto the pocket */}
          <div aria-hidden style={{ position: "absolute", left: "1%", right: "1%", top: `${FOLD * 100 + 1.5}%`, height: `${FOLD * 100}%`, zIndex: 4, clipPath: "polygon(0 0, 100% 0, 50% 100%)", background: "rgba(0,6,20,.6)", filter: "blur(4px)", opacity: clamp(1 - open * 2.5, 0, 1), pointerEvents: "none" }} />

          {/* photos, tucked inside: between the back and the pocket front */}
          <div aria-hidden style={{ position: "absolute", inset: 0, zIndex: 3, clipPath: "inset(-200% -60% 0 -60%)", pointerEvents: "none" }}>
            {photos.map(photo)}
          </div>

          {/* pocket front: the side flaps and bottom flap, cut from the same painted body */}
          <div aria-hidden style={layer({ overflow: "hidden", zIndex: 4, clipPath: POCKET })}>
            <img src={ASSET} alt="" draggable={false} style={{ position: "absolute", left: 0, bottom: 0, width: "100%", height: "auto", display: "block" }} />
          </div>

          {/* the gold seal sits over everything, so the closed flap's tip tucks under it */}
          <div
            aria-hidden
            style={{
              position: "absolute", zIndex: 6, pointerEvents: "none",
              left: `${(SEAL.x / W) * 100}%`, top: `${(SEAL.y / H) * 100}%`, width: `${(SEAL.w / W) * 100}%`, height: `${(SEAL.h / H) * 100}%`,
              backgroundImage: `url(${ASSET})`, backgroundSize: `${(W / SEAL.w) * 100}% ${(H / SEAL.h) * 100}%`,
              backgroundPosition: `${(SEAL.x / (W - SEAL.w)) * 100}% ${(SEAL.y / (H - SEAL.h)) * 100}%`,
              WebkitMaskImage: "radial-gradient(ellipse 50% 50% at 50% 50%, #000 92%, transparent 100%)", maskImage: "radial-gradient(ellipse 50% 50% at 50% 50%, #000 92%, transparent 100%)",
              filter: `drop-shadow(0 ${(2 * (1 - open)).toFixed(1)}px 2px rgba(0,0,0,.35))`,
            }}
          />
        </button>

        <div style={{ position: "relative", zIndex: 3, flexShrink: 0, opacity: names, transform: `translateY(${((1 - names) * 14).toFixed(1)}px)`, display: "flex", flexDirection: "column", alignItems: "center", minHeight: "1px" }}>
          <div style={{ fontWeight: 400, fontSize: "clamp(34px,7vw,56px)", lineHeight: 1.05, letterSpacing: ".08em", textTransform: "uppercase", color: "var(--ink)" }}>{a}</div>
          <div style={{ fontFamily: "var(--font-script)", fontSize: "clamp(28px,5vw,40px)", lineHeight: 1, color: "var(--accent)", margin: "2px 0" }}>&amp;</div>
          <div style={{ fontWeight: 400, fontSize: "clamp(34px,7vw,56px)", lineHeight: 1.05, letterSpacing: ".08em", textTransform: "uppercase", color: "var(--ink)" }}>{b}</div>
          <div style={{ marginTop: 12, fontSize: 14, letterSpacing: ".3em", color: "var(--text-secondary)" }}>{dateLine}</div>
        </div>

        <div style={{ position: "absolute", left: 0, right: 0, bottom: 24, display: "flex", flexDirection: "column", alignItems: "center", gap: 4, color: "var(--primary)", fontStyle: "italic", fontSize: 15, opacity: 1 - clamp(p / 0.15, 0, 1), pointerEvents: "none", zIndex: 2 }}>
          <span>{hint}</span>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" style={{ animation: "bob 1.8s ease-in-out infinite" }}><path d="m6 9 6 6 6-6" /></svg>
        </div>
      </div>
    </section>
  );
}
