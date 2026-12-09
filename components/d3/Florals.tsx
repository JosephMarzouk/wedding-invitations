// Design 3 floral art, drawn here as SVG (no bitmap assets): hydrangea-like clusters of small
// four-petal florets on a leafy stem. Colours come from the --bloom-* / --leaf tokens, so the
// sprigs follow each couple's navy. Positions are a fixed pseudo-random sequence, so the server
// and client render identical markup.

const rand = (seed: number) => {
  let s = seed;
  return () => ((s = (s * 9301 + 49297) % 233280) / 233280);
};

function Cluster({ cx, cy, r, seed }: { cx: number; cy: number; r: number; seed: number }) {
  const rnd = rand(seed);
  const florets = Array.from({ length: 16 }, () => {
    const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * r;
    return { x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d * 0.85, s: r * (0.2 + rnd() * 0.08), rot: rnd() * 90, tone: 1 + Math.floor(rnd() * 3) };
  }).sort((p, q) => p.y - q.y);
  return (
    <g>
      <circle cx={cx} cy={cy} r={r * 1.02} fill="var(--bloom-1)" opacity=".55" />
      {florets.map((f, i) => (
        <g key={i} transform={`translate(${f.x.toFixed(1)} ${f.y.toFixed(1)}) rotate(${f.rot.toFixed(0)})`}>
          {[0, 90, 180, 270].map((deg) => (
            <ellipse key={deg} cx={0} cy={-f.s * 0.55} rx={f.s * 0.42} ry={f.s * 0.6} transform={`rotate(${deg})`} fill={`var(--bloom-${f.tone})`} stroke="color-mix(in srgb, var(--primary) 30%, transparent)" strokeWidth=".4" />
          ))}
          <circle r={f.s * 0.14} fill="var(--bg)" />
        </g>
      ))}
    </g>
  );
}

function Leaf({ x, y, len, angle }: { x: number; y: number; len: number; angle: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      <path d={`M0 0 C ${len * 0.3} ${-len * 0.22}, ${len * 0.75} ${-len * 0.2}, ${len} 0 C ${len * 0.75} ${len * 0.2}, ${len * 0.3} ${len * 0.22}, 0 0 Z`} fill="var(--leaf)" opacity=".9" />
      <path d={`M0 0 L ${len * 0.92} 0`} stroke="color-mix(in srgb, var(--bg) 45%, transparent)" strokeWidth=".8" />
    </g>
  );
}

/** A corner sprig: a curved stem, leaves and three bloom clusters. `flip` mirrors it for the
 *  opposite corner. Purely decorative. */
export function Sprig({ size = 180, flip = false, rotate = 0, style }: { size?: number; flip?: boolean; rotate?: number; style?: React.CSSProperties }) {
  return (
    <svg aria-hidden viewBox="0 0 200 200" width={size} height={size} style={{ display: "block", overflow: "visible", transform: `${flip ? "scaleX(-1) " : ""}rotate(${rotate}deg)`, ...style }}>
      <path d="M20 190 C 50 150, 70 110, 120 70 S 175 30, 185 15" fill="none" stroke="var(--leaf)" strokeWidth="2" strokeLinecap="round" />
      <path d="M70 120 C 60 95, 45 80, 25 72" fill="none" stroke="var(--leaf)" strokeWidth="1.5" strokeLinecap="round" />
      <Leaf x={40} y={160} len={38} angle={-70} />
      <Leaf x={55} y={140} len={34} angle={10} />
      <Leaf x={95} y={95} len={36} angle={-110} />
      <Leaf x={110} y={82} len={30} angle={20} />
      <Leaf x={150} y={48} len={28} angle={-100} />
      <Leaf x={45} y={85} len={24} angle={-160} />
      <Cluster cx={85} cy={110} r={30} seed={7} />
      <Cluster cx={140} cy={58} r={22} seed={19} />
      <Cluster cx={28} cy={72} r={16} seed={31} />
      {[[172, 26], [180, 40], [62, 60], [118, 128]].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="3.2" fill="var(--bloom-2)" />
      ))}
    </svg>
  );
}

/** Small centred divider: hairlines either side of a tiny floret. */
export function Divider() {
  return (
    <div aria-hidden style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 12, margin: "14px 0" }}>
      <span style={{ width: 60, height: 1, background: "linear-gradient(90deg, transparent, var(--hairline))" }} />
      <svg width="14" height="14" viewBox="-10 -10 20 20">{[0, 90, 180, 270].map((d) => <ellipse key={d} cy={-4.5} rx={3} ry={4.5} transform={`rotate(${d})`} fill="var(--bloom-1)" />)}<circle r="1.6" fill="var(--accent)" /></svg>
      <span style={{ width: 60, height: 1, background: "linear-gradient(90deg, var(--hairline), transparent)" }} />
    </div>
  );
}
