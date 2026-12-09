import { useId } from "react";

// A poured-wax outline: a circle whose radius wobbles with a few fixed sine terms, so the edge
// looks hand-poured but renders identically on server and client.
const blob = (() => {
  const pts: string[] = [];
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    const r = 46 + 2.2 * Math.sin(a * 5 + 0.6) + 1.4 * Math.sin(a * 9 + 2.1) + 0.9 * Math.sin(a * 14 + 4);
    pts.push(`${(50 + Math.cos(a) * r).toFixed(2)},${(50 + Math.sin(a) * r).toFixed(2)}`);
  }
  return `M${pts.join("L")}Z`;
})();

// The crack: a jagged vertical line through the middle; each half is clipped to one side of it.
const CRACK = [[52, -5], [47, 14], [54, 27], [46, 41], [53, 55], [47, 68], [54, 82], [49, 105]];
const crackPath = CRACK.map(([x, y]) => `${x},${y}`).join(" ");
const LEFT = `polygon(-10% -10%, ${CRACK.map(([x, y]) => `${x}% ${y}%`).join(", ")}, -10% 110%)`;
const RIGHT = `polygon(110% -10%, ${CRACK.map(([x, y]) => `${x}% ${y}%`).join(", ")}, 110% 110%)`;

function SealFace({ initials, id }: { initials: string; id: string }) {
  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%" style={{ display: "block", overflow: "visible" }} aria-hidden>
      <defs>
        <radialGradient id={`${id}w`} cx="38%" cy="32%" r="75%">
          <stop offset="0" stopColor="color-mix(in srgb, var(--accent) 45%, #fff3c8)" />
          <stop offset=".35" stopColor="var(--accent)" />
          <stop offset=".8" stopColor="color-mix(in srgb, var(--accent) 70%, #3a2408)" />
          <stop offset="1" stopColor="color-mix(in srgb, var(--accent) 45%, #2a1804)" />
        </radialGradient>
        <radialGradient id={`${id}p`} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="color-mix(in srgb, var(--accent) 72%, #2a1804)" />
          <stop offset=".78" stopColor="color-mix(in srgb, var(--accent) 82%, #2a1804)" />
          <stop offset="1" stopColor="color-mix(in srgb, var(--accent) 80%, #fff3c8)" />
        </radialGradient>
        <filter id={`${id}t`} x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="2" seed="3" result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .18 0" result="g" />
          <feComposite in="g" in2="SourceGraphic" operator="in" result="gi" />
          <feMerge><feMergeNode in="SourceGraphic" /><feMergeNode in="gi" /></feMerge>
        </filter>
      </defs>
      {/* poured wax body with fine grain */}
      <path d={blob} fill={`url(#${id}w)`} filter={`url(#${id}t)`} />
      {/* raised lip where the stamp pushed wax outward */}
      <path d={blob} fill="none" stroke="color-mix(in srgb, var(--accent) 55%, #fff8dc)" strokeOpacity=".35" strokeWidth="1.2" transform="translate(50 50) scale(.93) translate(-50 -50)" />
      {/* pressed-in stamp area: darker recess with a bright rim */}
      <circle cx="50" cy="50" r="31" fill={`url(#${id}p)`} />
      <circle cx="50" cy="50" r="31" fill="none" stroke="color-mix(in srgb, var(--accent) 40%, #fff8dc)" strokeOpacity=".7" strokeWidth=".9" />
      <circle cx="50" cy="50" r="27" fill="none" stroke="color-mix(in srgb, var(--accent) 60%, #2a1804)" strokeOpacity=".55" strokeWidth=".6" strokeDasharray="1.2 1.6" />
      {/* embossed initials: a light edge below-right and a dark edge above-left read as relief */}
      <g style={{ fontFamily: "var(--font-script)", fontSize: 34, fontWeight: 700 }} textAnchor="middle" dominantBaseline="central">
        <text x="51" y="51.8" fill="color-mix(in srgb, var(--accent) 25%, #fff8dc)" opacity=".9">{initials}</text>
        <text x="49.2" y="49.2" fill="#1f1203" opacity=".55">{initials}</text>
        <text x="50" y="50.4" fill="color-mix(in srgb, var(--accent) 92%, #fff3c8)">{initials}</text>
      </g>
      {/* glossy highlight on the upper-left of the wax */}
      <ellipse cx="33" cy="25" rx="13" ry="6" fill="#fff" opacity=".28" transform="rotate(-32 33 25)" />
      <ellipse cx="29" cy="22" rx="4" ry="1.6" fill="#fff" opacity=".45" transform="rotate(-32 29 22)" />
    </svg>
  );
}

/** A gold wax seal with embossed initials. `crack` (0..1) splits it along a jagged line: the
 *  halves part and tilt, then fade. */
export default function WaxSeal({ initials, crack = 0 }: { initials: string; crack?: number }) {
  const id = "ws" + useId().replace(/\W/g, "");
  const c = Math.min(1, Math.max(0, crack));
  const half = (side: -1 | 1) => (
    <div style={{ position: "absolute", inset: 0, clipPath: side < 0 ? LEFT : RIGHT, transform: `translate(${(side * c * 14).toFixed(2)}%, ${(c * 10).toFixed(2)}%) rotate(${(side * c * 16).toFixed(2)}deg)`, transformOrigin: side < 0 ? "30% 70%" : "70% 70%" }}>
      <SealFace initials={initials} id={`${id}${side < 0 ? "l" : "r"}`} />
    </div>
  );
  return (
    <div aria-hidden style={{ position: "relative", width: "100%", height: "100%", opacity: c > 0.6 ? 1 - (c - 0.6) / 0.4 : 1, filter: "drop-shadow(0 3px 2px rgba(0,0,0,.35)) drop-shadow(0 8px 10px rgba(0,0,0,.25))" }}>
      {c === 0 ? <SealFace initials={initials} id={id} /> : <>{half(-1)}{half(1)}
        <svg viewBox="0 0 100 100" style={{ position: "absolute", inset: 0, opacity: Math.max(0, 0.6 - c) }}><polyline points={crackPath} fill="none" stroke="#1a0f02" strokeWidth=".8" /></svg>
      </>}
    </div>
  );
}
