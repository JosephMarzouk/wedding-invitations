"use client";
import { useState } from "react";
import { useOpening } from "../useOpening";
import { Sprig } from "./Florals";

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

type Props = { a: string; b: string; dateLine: string; kicker: string; photos: [string, string]; hint: string; rtl: boolean };

/** Design 3 opener: a navy envelope sealed with the couple's initials on ivory paper. Scrolling
 *  (or a tap) breaks the seal, folds the flap back and lifts two photos out of the pocket, then
 *  the names write in underneath. Same useOpening contract as the other openers. */
export default function EnvelopeOpener({ a, b, dateLine, kicker, photos, hint, rtl }: Props) {
  const { ref, p: raw, openCard } = useOpening();
  const [reduced] = useState(() => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const p = reduced ? (raw < 0.35 ? 0 : 1) : raw;

  const seal = clamp(p / 0.12, 0, 1);          // seal cracks and fades
  const flap = clamp((p - 0.05) / 0.3, 0, 1);  // flap folds back 0 -> 180deg
  const rise = clamp((p - 0.3) / 0.45, 0, 1);  // photos lift out
  const names = clamp((p - 0.6) / 0.3, 0, 1);  // names + date fade in
  const ease = (t: number) => 1 - (1 - t) ** 3;
  const r = ease(rise);
  const initials = `${a.trim()[0] ?? ""}${b.trim()[0] ?? ""}`;

  const photo = (src: string, i: number) => {
    const dir = (i === 0 ? -1 : 1) * (rtl ? -1 : 1);
    return (
      <div key={i} style={{ position: "absolute", left: "50%", top: "5%", width: "52%", aspectRatio: "4 / 5", marginLeft: "-26%", padding: "5px 5px 14px", background: "#fff", boxShadow: "0 18px 30px -14px rgba(0,0,0,.45)", opacity: clamp((flap - 0.3) / 0.2, 0, 1), transform: `translate(${(dir * r * 26).toFixed(1)}%, ${(-r * (i === 0 ? 72 : 60)).toFixed(1)}%) rotate(${(dir * (2 + r * 6)).toFixed(2)}deg)`, zIndex: 2 + i }}>
        <img src={src} alt="" draggable={false} style={{ display: "block", width: "100%", height: "100%", objectFit: "cover" }} />
      </div>
    );
  };

  return (
    <section ref={ref} style={{ position: "relative", height: "220vh" }}>
      <div style={{ position: "sticky", top: 0, height: "100dvh", overflow: "hidden", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "min(4vh, 32px)", padding: "0 16px" }}>
        <div className="w-kicker">{kicker}</div>

        <button
          type="button" aria-label="Open invitation" onClick={openCard}
          style={{ "--env": "min(80vw, 380px, 50dvh * 1.4)", position: "relative", width: "var(--env)", height: "calc(var(--env) / 1.4)", marginTop: `calc(var(--env) * ${(0.12 + r * 0.38).toFixed(3)})`, border: 0, padding: 0, background: "transparent", cursor: "pointer", perspective: 900, pointerEvents: p > 0.9 ? "none" : "auto" } as React.CSSProperties}
        >
          {/* back of the envelope */}
          <div style={{ position: "absolute", inset: 0, borderRadius: 6, background: "var(--shade)", boxShadow: "0 30px 50px -24px color-mix(in srgb, var(--shade) 70%, transparent)" }} />
          {/* flap: folds up and back; once past vertical it drops behind the photos */}
          <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: "60%", transformOrigin: "top center", transform: `rotateX(${(flap * 180).toFixed(1)}deg)`, zIndex: flap > 0.5 ? 1 : 6, clipPath: "polygon(0 0, 100% 0, 50% 100%)", background: `linear-gradient(180deg, color-mix(in srgb, var(--primary) 92%, white), var(--primary))`, filter: flap > 0.5 ? "brightness(.8)" : undefined }} />
          {photos.map(photo)}
          {/* front pocket */}
          <div style={{ position: "absolute", inset: 0, zIndex: 5, borderRadius: 6, clipPath: "polygon(0 28%, 50% 64%, 100% 28%, 100% 100%, 0 100%)", background: "linear-gradient(160deg, var(--primary), color-mix(in srgb, var(--primary) 80%, black))" }} />
          <div style={{ position: "absolute", inset: 0, zIndex: 5, pointerEvents: "none", background: "linear-gradient(to bottom right, transparent 49.6%, color-mix(in srgb, white 12%, transparent) 50%, transparent 50.4%), linear-gradient(to bottom left, transparent 49.6%, color-mix(in srgb, white 12%, transparent) 50%, transparent 50.4%)", clipPath: "polygon(0 28%, 50% 64%, 100% 28%, 100% 100%, 0 100%)" }} />
          {/* wax seal with the couple's initials, on the flap's tip */}
          <div style={{ position: "absolute", left: "50%", top: "60%", width: "18%", aspectRatio: "1", zIndex: 7, transform: `translate(-50%, -50%) scale(${(1 + seal * 0.25).toFixed(3)}) rotate(${(seal * 18).toFixed(1)}deg)`, opacity: 1 - seal, borderRadius: "50%", background: "radial-gradient(circle at 35% 30%, color-mix(in srgb, var(--accent) 60%, white), var(--accent) 55%, color-mix(in srgb, var(--accent) 65%, black))", boxShadow: "0 4px 8px rgba(0,0,0,.4), inset 0 0 0 3px color-mix(in srgb, black 15%, transparent)", display: "grid", placeItems: "center", color: "color-mix(in srgb, var(--accent) 45%, black)", fontFamily: "var(--font-script)", fontSize: "calc(var(--env) * .065)", letterSpacing: ".02em" }}>
            {initials}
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
