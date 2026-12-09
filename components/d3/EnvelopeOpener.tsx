"use client";
import { useState, type CSSProperties } from "react";
import { useOpening } from "../useOpening";
import { Sprig } from "./Florals";
import WaxSeal from "./WaxSeal";

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

// Paper fibre: fine light speckle from an SVG noise filter, tiled over the navy card stock.
const GRAIN = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .10 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;
// Envelope liner: ivory paper with a small navy dot pattern.
const LINER = `radial-gradient(circle, color-mix(in srgb, var(--primary) 30%, transparent) 0 1px, transparent 1.6px) 0 0 / 9px 9px, radial-gradient(circle, color-mix(in srgb, var(--primary) 18%, transparent) 0 .8px, transparent 1.3px) 4.5px 4.5px / 9px 9px, linear-gradient(180deg, color-mix(in srgb, var(--ivory, #ECE4D8) 92%, #b9a27a), #F6F0E4)`;
const navy = (pct: number, mix = "white") => `color-mix(in srgb, var(--primary) ${pct}%, ${mix})`;

/** One folded panel of the pocket: clipped to its triangle, shaded with its own light, and
 *  casting a soft shadow on the panels beneath it. */
function Panel({ clip, bg, shadow }: { clip: string; bg: string; shadow: string }) {
  return (
    <div style={{ position: "absolute", inset: 0, filter: shadow }}>
      <div style={{ position: "absolute", inset: 0, clipPath: clip, background: `${GRAIN}, ${bg}`, borderRadius: 4 }} />
    </div>
  );
}

type Props = { a: string; b: string; dateLine: string; kicker: string; photos: [string, string]; hint: string; rtl: boolean };

/** Design 3 opener: a navy card-stock envelope sealed with gold wax on ivory paper. Scrolling
 *  (or a tap) cracks the seal, folds the flap back to show its liner and lifts two photos out of
 *  the pocket, then the names write in underneath. Same useOpening contract as the other openers. */
export default function EnvelopeOpener({ a, b, dateLine, kicker, photos, hint, rtl }: Props) {
  const { ref, p: raw, openCard } = useOpening();
  const [reduced] = useState(() => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const p = reduced ? (raw < 0.35 ? 0 : 1) : raw;

  const crack = clamp(p / 0.14, 0, 1);         // seal splits and falls away
  const flap = clamp((p - 0.06) / 0.3, 0, 1);  // flap folds back 0 -> 180deg
  const rise = clamp((p - 0.3) / 0.45, 0, 1);  // photos lift out
  const names = clamp((p - 0.6) / 0.3, 0, 1);  // names + date fade in
  const r = 1 - (1 - rise) ** 3;
  const initials = `${a.trim()[0] ?? ""}${b.trim()[0] ?? ""}`;

  const photo = (src: string, i: number) => {
    const dir = (i === 0 ? -1 : 1) * (rtl ? -1 : 1);
    return (
      <div key={i} style={{ position: "absolute", left: "50%", top: "5%", width: "52%", aspectRatio: "4 / 5", marginLeft: "-26%", padding: "5px 5px 14px", background: "#fffdf8", boxShadow: "0 1px 1px rgba(0,0,0,.08), 0 18px 30px -14px rgba(0,0,0,.45)", opacity: clamp((flap - 0.3) / 0.2, 0, 1), transform: `translate(${(dir * r * 26).toFixed(1)}%, ${(-r * (i === 0 ? 72 : 60)).toFixed(1)}%) rotate(${(dir * (2 + r * 6)).toFixed(2)}deg)`, zIndex: 2 + i }}>
        <img src={src} alt="" draggable={false} style={{ display: "block", width: "100%", height: "100%", objectFit: "cover" }} />
      </div>
    );
  };

  const flapClip = "polygon(0 0, 100% 0, 54% 96%, 50% 100%, 46% 96%)"; // slightly softened tip
  const face: CSSProperties = { position: "absolute", inset: 0, clipPath: flapClip, backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" };

  return (
    <section ref={ref} style={{ position: "relative", height: "220vh" }}>
      <div style={{ position: "sticky", top: 0, height: "100dvh", overflow: "hidden", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "min(4vh, 32px)", padding: "0 16px" }}>
        <div className="w-kicker">{kicker}</div>

        <button
          type="button" aria-label="Open invitation" onClick={openCard}
          style={{ "--env": "min(80vw, 380px, 50dvh * 1.4)", position: "relative", width: "var(--env)", height: "calc(var(--env) / 1.4)", marginTop: `calc(var(--env) * ${(0.12 + r * 0.38).toFixed(3)})`, border: 0, padding: 0, background: "transparent", cursor: "pointer", perspective: 1000, pointerEvents: p > 0.9 ? "none" : "auto" } as CSSProperties}
        >
          {/* contact shadow on the table */}
          <div style={{ position: "absolute", left: "4%", right: "4%", bottom: "-7%", height: "16%", borderRadius: "50%", background: "radial-gradient(ellipse at center, rgba(0,20,45,.35), transparent 70%)", filter: "blur(6px)" }} />

          {/* inside back of the envelope, with the liner showing at the top */}
          <div style={{ position: "absolute", inset: 0, borderRadius: 4, background: `${GRAIN}, linear-gradient(180deg, ${navy(70, "black")}, ${navy(88, "black")})` }} />
          <div style={{ position: "absolute", left: "3%", right: "3%", top: "2.5%", height: "58%", clipPath: "polygon(0 0, 100% 0, 50% 100%)", background: LINER, opacity: .92 }} />
          <div style={{ position: "absolute", left: "3%", right: "3%", top: "2.5%", height: "58%", clipPath: "polygon(0 0, 100% 0, 50% 100%)", background: "linear-gradient(180deg, rgba(0,0,0,.25), transparent 40%)" }} />

          {/* top flap: navy outside, liner inside; drops behind the photos once past vertical */}
          <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: "60%", transformOrigin: "top center", transformStyle: "preserve-3d", transform: `rotateX(${(flap * 180).toFixed(1)}deg)`, zIndex: flap > 0.5 ? 1 : 6 }}>
            <div style={{ ...face, background: `${GRAIN}, linear-gradient(180deg, ${navy(86)} 0%, var(--primary) 55%, ${navy(88, "black")} 100%)` }} />
            <div style={{ ...face, transform: "rotateX(180deg)", background: `linear-gradient(0deg, rgba(0,20,45,.18), transparent 35%), ${LINER}` }} />
          </div>
          {/* shadow the closed flap casts on the pocket */}
          <div style={{ position: "absolute", left: 0, right: 0, top: "3%", height: "60%", zIndex: 5, clipPath: flapClip, background: "rgba(0,10,30,.55)", filter: "blur(5px)", opacity: Math.max(0, 1 - flap * 3), pointerEvents: "none" }} />

          {photos.map(photo)}

          {/* pocket: side panels under the bottom panel, each lit from the upper left */}
          <div style={{ position: "absolute", inset: 0, zIndex: 4 }}>
            <Panel clip="polygon(0 0, 53% 57%, 0 100%)" bg={`linear-gradient(115deg, ${navy(90)} 0%, var(--primary) 70%)`} shadow="drop-shadow(2px 0 3px rgba(0,8,25,.35))" />
            <Panel clip="polygon(100% 0, 47% 57%, 100% 100%)" bg={`linear-gradient(245deg, ${navy(92, "black")} 0%, ${navy(96, "black")} 70%)`} shadow="drop-shadow(-2px 0 3px rgba(0,8,25,.35))" />
            <Panel clip="polygon(0 100%, 50% 47%, 100% 100%)" bg={`linear-gradient(180deg, ${navy(94)} 0%, var(--primary) 45%, ${navy(90, "black")} 100%)`} shadow="drop-shadow(0 -2px 3px rgba(0,8,25,.4))" />
          </div>
          {/* faint crease highlights along the folds */}
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: "absolute", inset: 0, zIndex: 5, width: "100%", height: "100%", pointerEvents: "none" }} aria-hidden>
            <path d="M0 100 L50 47 L100 100" fill="none" stroke="rgba(255,255,255,.14)" strokeWidth=".35" vectorEffect="non-scaling-stroke" />
            <path d="M0 0 L50 47 M100 0 L50 47" fill="none" stroke="rgba(255,255,255,.06)" strokeWidth=".3" vectorEffect="non-scaling-stroke" />
          </svg>

          {/* the wax seal over the flap's tip */}
          <div style={{ position: "absolute", left: "50%", top: "59%", width: "22%", aspectRatio: "1", zIndex: 7, transform: "translate(-50%, -50%)", pointerEvents: "none" }}>
            <WaxSeal initials={initials} crack={crack} />
          </div>

          {/* blue sprigs tucked against the envelope's lower corners */}
          <Sprig size={120} rotate={-8} style={{ position: "absolute", left: "-14%", bottom: "-18%", zIndex: 8, width: "38%", height: "auto" }} />
          <Sprig size={120} flip rotate={-8} style={{ position: "absolute", right: "-14%", bottom: "-18%", zIndex: 8, width: "38%", height: "auto" }} />
        </button>

        <div style={{ opacity: names, transform: `translateY(${((1 - names) * 14).toFixed(1)}px)`, display: "flex", flexDirection: "column", alignItems: "center", minHeight: "1px" }}>
          <div style={{ fontWeight: 400, fontSize: "clamp(34px,7vw,56px)", lineHeight: 1.05, letterSpacing: ".08em", textTransform: "uppercase", color: "var(--ink)" }}>{a}</div>
          <div style={{ fontFamily: "var(--font-script)", fontSize: "clamp(28px,5vw,40px)", lineHeight: 1, color: "var(--accent)", margin: "2px 0" }}>&amp;</div>
          <div style={{ fontWeight: 400, fontSize: "clamp(34px,7vw,56px)", lineHeight: 1.05, letterSpacing: ".08em", textTransform: "uppercase", color: "var(--ink)" }}>{b}</div>
          <div style={{ marginTop: 12, fontSize: 14, letterSpacing: ".3em", color: "var(--text-secondary)" }}>{dateLine}</div>
        </div>

        <div style={{ position: "absolute", left: 0, right: 0, bottom: 24, display: "flex", flexDirection: "column", alignItems: "center", gap: 4, color: "var(--primary)", fontStyle: "italic", fontSize: 15, opacity: 1 - clamp(p / 0.15, 0, 1), pointerEvents: "none" }}>
          <span>{hint}</span>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" style={{ animation: "bob 1.8s ease-in-out infinite" }}><path d="m6 9 6 6 6-6" /></svg>
        </div>
      </div>
    </section>
  );
}
