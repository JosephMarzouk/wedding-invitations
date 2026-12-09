"use client";
import { useRef, useState } from "react";

const STEP = 45;                       // degrees between neighbouring photos on the ring
const SCALE = [1, 0.85, 0.7, 0.7];     // by distance from the front photo
const FADE = [1, 0.75, 0.5, 0.3];
const EASE = "1.1s cubic-bezier(.4,0,.2,1)";

/** Shortest signed distance from the active index to i on a ring of n. */
const offset = (i: number, active: number, n: number) => {
  let k = (i - active) % n;
  if (k > n / 2) k -= n;
  if (k < -n / 2) k += n;
  return k;
};

type Props = { photos: string[]; title: string; alt: string; rtl?: boolean };

/** Design 3 gallery: photos stand on a 3D ring. The front photo is full size; its neighbours turn
 *  away, shrink and fade with distance. Buttons, swipe, arrow keys or a tap on a side photo
 *  rotate the ring. */
export default function PhotoCarousel({ photos, title, alt, rtl = false }: Props) {
  const [active, setActive] = useState(0);
  const start = useRef<number | null>(null);
  const n = photos.length;
  if (!n) return null;

  const go = (d: number) => setActive((a) => (a + d + n) % n);
  const dir = rtl ? -1 : 1;
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") { e.preventDefault(); go(dir); }
    if (e.key === "ArrowLeft") { e.preventDefault(); go(-dir); }
  };
  const onUp = (e: React.PointerEvent) => {
    if (start.current === null) return;
    const dx = e.clientX - start.current;
    start.current = null;
    if (Math.abs(dx) > 40) go((dx < 0 ? 1 : -1) * dir);
  };

  const btn: React.CSSProperties = { width: 44, height: 44, borderRadius: "50%", border: "1px solid color-mix(in srgb, var(--primary) 20%, transparent)", background: "color-mix(in srgb, var(--primary) 3%, var(--bg))", color: "var(--primary)", display: "grid", placeItems: "center", cursor: "pointer" };

  return (
    <section style={{ padding: "90px 0 90px", background: "var(--bg)", overflow: "hidden" }}>
      <h2 className="w-h2">{title}</h2>
      <div
        role="region" aria-roledescription="carousel" aria-label={title} tabIndex={0} onKeyDown={onKey}
        onPointerDown={(e) => { start.current = e.clientX; }} onPointerUp={onUp} onPointerCancel={() => { start.current = null; }}
        style={{ "--card": "min(72vw, 340px)", position: "relative", height: "calc(var(--card) * 1.25 + 24px)", perspective: 1200, perspectiveOrigin: "50% 50%", touchAction: "pan-y", userSelect: "none" } as React.CSSProperties}
      >
        {photos.map((src, i) => {
          const k = offset(i, active, n);
          const d = Math.min(Math.abs(k), 3);
          const a = k * STEP * dir;
          const rad = (a * Math.PI) / 180;
          // Points on a circle of radius R (in card widths), seen from the front.
          const x = Math.sin(rad) * 1.15, z = (Math.cos(rad) - 1) * 1.15;
          const hidden = Math.abs(k) > 3;
          return (
            <div
              key={src + i} aria-hidden={k !== 0} onClick={() => k !== 0 && setActive(i)}
              style={{
                position: "absolute", left: "50%", top: 12, width: "var(--card)", aspectRatio: "4 / 5", marginLeft: "calc(var(--card) / -2)",
                transform: `translateX(calc(var(--card) * ${x.toFixed(3)})) translateZ(calc(var(--card) * ${z.toFixed(3)})) rotateY(${a}deg) scale(${SCALE[d]})`,
                opacity: hidden ? 0 : FADE[d], zIndex: 100 - Math.abs(k), transition: `transform ${EASE}, opacity ${EASE}`,
                cursor: k === 0 ? "default" : "pointer", pointerEvents: hidden ? "none" : "auto",
              }}
            >
              <img src={src} alt={k === 0 ? `${alt} — ${i + 1}` : ""} loading="lazy" draggable={false} style={{ display: "block", width: "100%", height: "100%", objectFit: "cover", borderRadius: 18, border: "4px solid #fff", boxSizing: "border-box", boxShadow: "0 24px 44px -22px color-mix(in srgb, var(--shade) 75%, transparent)" }} />
            </div>
          );
        })}
      </div>
      {n > 1 && (
        <div style={{ marginTop: 22, display: "flex", alignItems: "center", justifyContent: "center", gap: 22 }}>
          <button type="button" aria-label="Previous photo" onClick={() => go(-1)} style={btn}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-flip"><path d="m15 18-6-6 6-6" /></svg></button>
          <span aria-live="polite" style={{ minWidth: 60, fontSize: 14, letterSpacing: ".2em", color: "var(--text-secondary)", direction: "ltr" }}>{active + 1} / {n}</span>
          <button type="button" aria-label="Next photo" onClick={() => go(1)} style={btn}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-flip"><path d="m9 18 6-6-6-6" /></svg></button>
        </div>
      )}
    </section>
  );
}
