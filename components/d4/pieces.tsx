import type { CSSProperties, ReactNode } from "react";
import css from "./khayamiya.module.css";

/** Artwork units: the scroll is drawn 1200 wide and 12000 tall (art/khayamiya/build.mjs). */
export const W = 1200, H = 12000;

/** Places an element on the artwork: x/y/w in artwork units. */
export const place = (x: number, y: number, w: number, h = H): CSSProperties => ({ left: `${(x / W) * 100}%`, top: `${(y / h) * 100}%`, width: `${(w / W) * 100}%` });

type Spot = { x: number; y: number; w: number; /** Height of the artwork it sits on. */ h?: number; className?: string; delay?: number };

export const Art = ({ src, size, className }: { src: string; size: [number, number]; className?: string }) => (
  <img src={`/d4/${src}.webp`} alt="" width={size[0]} height={size[1]} loading="lazy" draggable={false} className={className} />
);
/** A placed, animated piece of artwork. */
export const Piece = ({ x, y, w, h, className = "", delay = 0, children }: Spot & { children: ReactNode }) => (
  <div aria-hidden className={`${css.piece} ${className}`} style={{ ...place(x, y, w, h), "--delay": `${delay}s` } as CSSProperties}>{children}</div>
);

/** Draws the same bird on both sides of the page, facing inward. */
export function Pair({ x, y, w, h, delay = 0, children }: Omit<Spot, "className"> & { children: ReactNode }) {
  return (
    <>
      <Piece x={x} y={y} w={w} h={h} delay={delay}>{children}</Piece>
      <Piece x={W - x - w} y={y} w={w} h={h} delay={delay - 0.9} className={css.mirror}>{children}</Piece>
    </>
  );
}
export const Dove = () => <div className={css.fly}><Art src="dove" size={[580, 350]} /><Art src="dove-wing" size={[580, 350]} className={css.wing} /></div>;
export const Pigeon = () => <Art src="pigeon" size={[540, 350]} className={css.nod} />;
export const Songbird = () => <Art src="songbird" size={[430, 290]} className={css.perch} />;
export const Canary = () => <Art src="canary" size={[430, 290]} className={css.perch} />;
