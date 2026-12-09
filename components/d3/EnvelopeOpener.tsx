"use client";
import { useState, type CSSProperties } from "react";
import { useOpening } from "../useOpening";
import { Sprig } from "./Florals";

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

// A single painted asset does the whole trick. `envelope1background` is the envelope with its flap
// standing open; measured off the artwork the fold line sits 384px down the 984px-tall image, so the
// top 39% is the flap and the lower 61% is the front/body. We draw that one file twice — a static
// body layer and a flap layer hinged at the fold line — so the flap can start folded edge-on (a
// closed envelope) and swing open on scroll, without needing a second "cover" image.
const ASSET = "/d3/envelope1background.webp";
const FOLD = 384 / 984; // flap share of the image height
const BODY = 1 - FOLD; // body share of the image height

type Props = { a: string; b: string; dateLine: string; kicker: string; photos: [string, string]; hint: string; rtl: boolean };

/** Design 3 opener: the painted navy envelope sealed with gold wax. It starts closed; scrolling (or
 *  a tap) swings the flap up, the two photos slide out of the mouth, then the names write in. Same
 *  useOpening contract as the other openers. */
export default function EnvelopeOpener({ a, b, dateLine, kicker, photos, hint, rtl }: Props) {
  const { ref, p: raw, openCard } = useOpening();
  const [reduced] = useState(() => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const p = reduced ? (raw < 0.35 ? 0 : 1) : raw;

  const lift = clamp(p / 0.42, 0, 1); // flap swings from closed to open
  const flap = -90 * (1 - lift); // -90deg = folded edge-on (closed), 0deg = open
  const rise = clamp((p - 0.34) / 0.42, 0, 1); // cards slide out of the mouth
  const r = 1 - (1 - rise) ** 3;
  const names = clamp((p - 0.68) / 0.28, 0, 1); // names + date fade in

  const photo = (src: string, i: number) => {
    const dir = (i === 0 ? -1 : 1) * (rtl ? -1 : 1);
    return (
      <div
        key={i}
        style={{
          position: "absolute", left: "50%", bottom: `${BODY * 100 - 7}%`, width: "40%", aspectRatio: "4 / 5", marginLeft: "-20%",
          padding: "5px 5px 12px", background: "#fffdf8",
          boxShadow: "0 1px 1px rgba(0,0,0,.08), 0 18px 30px -14px rgba(0,0,0,.45)",
          opacity: clamp((p - 0.36) / 0.12, 0, 1),
          transform: `translate(${(dir * r * 22).toFixed(1)}%, ${((1 - r) * 130).toFixed(1)}%) rotate(${(dir * (3 + r * 6)).toFixed(2)}deg)`,
          zIndex: 2, pointerEvents: "none",
        }}
      >
        <img src={src} alt="" draggable={false} style={{ display: "block", width: "100%", height: "100%", objectFit: "cover" }} />
      </div>
    );
  };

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

          {/* flap: the top 39% of the asset, hinged at its bottom edge (the fold line). Edge-on at
              -90deg it reads as a closed envelope; scrolling swings it up to 0deg. */}
          <div
            aria-hidden
            style={{
              position: "absolute", left: 0, right: 0, top: 0, height: `${FOLD * 100}%`, overflow: "hidden", zIndex: 1,
              transformOrigin: "bottom center", transform: `rotateX(${flap.toFixed(2)}deg)`, willChange: "transform",
            }}
          >
            <img src={ASSET} alt="" draggable={false} style={{ position: "absolute", left: 0, top: 0, width: "100%", height: "auto", display: "block" }} />
          </div>

          {/* photos slide out of the mouth: behind the body front, in front of the flap */}
          {photos.map(photo)}

          {/* body: the lower 61% of the asset, always in place. With the flap folded it is the front
              of a sealed envelope; its gold wax seal stays put through the whole animation. */}
          <div aria-hidden style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${BODY * 100}%`, overflow: "hidden", zIndex: 3 }}>
            <img src={ASSET} alt="" draggable={false} style={{ position: "absolute", left: 0, bottom: 0, width: "100%", height: "auto", display: "block" }} />
          </div>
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
