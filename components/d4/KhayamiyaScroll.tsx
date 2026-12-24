"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Message } from "@/lib/wedding";
import Music from "../Music";
import Notes from "./Notes";
import { Art, Canary, Dove, H, Pair, Piece, Pigeon, place, Songbird, W } from "./pieces";
import css from "./khayamiya.module.css";

const SLABS = 6;
const OPEN_MS = 1500;   // must match the drape transition in the stylesheet
const TOUR_MS = 60000;  // full length of the hands-free scroll

export type ScrollContent = {
  a: string; b: string; announcement: string;
  families: string; invite: string;
  weekday: string; day: string; monthYear: string; time: string;
  dinner: string;
  venueLead: string; venue: string; city: string;
  closing: string; closingNote: string;
  calendarHref: string; locationHref: string;
  /** The wedding row that stores guest notes. Without one (the demo) notes stay on the visitor's device. */
  weddingId?: string; notes: Message[];
  /** Background song, started by the tap that opens the drapes. */
  music?: string;
};

/* The dinner table recedes from t = 1 (near) to t = 0 (far); these follow its drawn perspective. */
const tableY = (t: number) => 6640 + 1420 * t;
const PLACES = [0.09, 0.25, 0.43, 0.64, 0.87].flatMap((t) => [-1, 1].map((side) => ({ t, side })));
const CANDLES = [0.35, 0.64, 0.78, 0.92].flatMap((t, i) => [-1, 1].map((side) => ({ t, x: 600 + side * [40, 52, 60, 66][i] * (0.55 + 0.45 * t) })));

/** Plates set themselves, far end first, when the table comes into view. */
function Table() {
  const ref = useRef<HTMLDivElement>(null);
  const [set, setSet] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSet(true); io.disconnect(); } }, { rootMargin: "0px 0px -35% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <>
      <div ref={ref} aria-hidden className={css.piece} style={place(0, 6640, W)} />
      {PLACES.map(({ t, side }, i) => {
        const w = 0.66 * (102 + 186 * t);
        return <Piece key={i} x={600 + side * (99 + 169 * t) - w / 2} y={tableY(t) - w * 0.36} w={w} delay={i * 0.17} className={set ? css.served : css.unserved}><Art src="plate" size={[220, 160]} /></Piece>;
      })}
      {CANDLES.map(({ t, x }, i) => {
        const k = 0.55 + 0.45 * t, w = 116 * k;
        return <Piece key={i} x={x - w / 2} y={tableY(t) - 84 * k - w * 0.8} w={w} delay={-i * 0.37} className={css.flame}><Art src="flame" size={[120, 120]} /></Piece>;
      })}
      {[{ t: 0.3, w: 190 }, { t: 0.72, w: 256 }].map(({ t, w }, i) => (
        <Piece key={t} x={600 - w / 2} y={tableY(t) - w * 1.62} w={w} delay={-i * 1.7} className={css.sway}><Art src="centrepiece" size={[360, 600]} /></Piece>
      ))}
    </>
  );
}

/** Stitched-cloth wedding invitation. Closed drapes open on one long illustrated scroll, from the
 *  ceremony to the pyramids at dusk, gliding by itself until the guest touches it. */
export default function KhayamiyaScroll({ c }: { c: ScrollContent }) {
  const [stage, setStage] = useState<"closed" | "opening" | "open">("closed");
  const tour = useRef(0);
  const art = useRef<HTMLDivElement>(null);

  const open = useCallback(() => setStage((s) => (s === "closed" ? "opening" : s)), []);

  // While the drapes are closed the page stays put, and any attempt to scroll opens them.
  useEffect(() => {
    if (stage !== "closed") return;
    const root = document.documentElement;
    const key = (e: KeyboardEvent) => { if (["ArrowDown", "PageDown", "End"].includes(e.key)) open(); };
    root.style.overflow = "hidden";
    window.addEventListener("wheel", open, { passive: true });
    window.addEventListener("touchmove", open, { passive: true });
    window.addEventListener("keydown", key);
    return () => {
      root.style.overflow = "";
      window.removeEventListener("wheel", open);
      window.removeEventListener("touchmove", open);
      window.removeEventListener("keydown", key);
    };
  }, [stage, open]);

  useEffect(() => {
    if (stage !== "opening") return;
    window.scrollTo({ top: 0, behavior: "instant" });
    const play = () => window.dispatchEvent(new Event("wedding:open")); // the shared Music button listens for this
    play();
    // Browsers only allow sound after a tap or key press. Opened by scrolling, the song waits for the first one.
    if (navigator.userActivation?.hasBeenActive === false) {
      window.addEventListener("click", play, { once: true });
      window.addEventListener("keydown", play, { once: true });
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const id = setTimeout(() => setStage("open"), reduced ? 0 : OPEN_MS);
    return () => clearTimeout(id);
  }, [stage]);

  // The hands-free scroll. Any touch, wheel, click or key hands control back for good.
  useEffect(() => {
    if (stage !== "open" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const stops = ["wheel", "touchstart", "pointerdown", "keydown"] as const;
    const stop = (e?: Event) => {
      if (e?.target instanceof Element && e.target.closest("[data-music]")) return; // muting the song is not scrolling
      cancelAnimationFrame(tour.current); stops.forEach((n) => window.removeEventListener(n, stop));
    };
    let last = 0, y = window.scrollY, speed = 0;
    const step = (now: number) => {
      // Glide to the end of the artwork, just far enough to show that the notes follow.
      const page = document.documentElement.scrollHeight - window.innerHeight;
      const max = Math.min(page, (art.current?.offsetHeight ?? page) - window.innerHeight * 0.62);
      const dt = last ? Math.min(now - last, 50) : 0;
      last = now;
      speed = Math.min(1, speed + dt / 1800);
      y = Math.min(max, y + (max / TOUR_MS) * dt * speed);
      window.scrollTo({ top: y, behavior: "instant" });
      if (y < max) tour.current = requestAnimationFrame(step); else stop();
    };
    stops.forEach((e) => window.addEventListener(e, stop, { passive: true }));
    tour.current = requestAnimationFrame(step);
    return () => stop();
  }, [stage]);

  return (
    <div className={css.page}>
      {stage !== "open" && (
        <div className={css.drapes} data-opening={stage === "opening" || undefined}>
          <div className={css.flap}><img src="/d4/flap.webp" alt="" draggable={false} /></div>
          <div className={`${css.flap} ${css.right}`}><img src="/d4/flap.webp" alt="" draggable={false} /></div>
          <button type="button" className={css.seal} onClick={open} aria-label={`Open the wedding invitation from ${c.a} and ${c.b}`}>
            <img src="/d4/rings.webp" alt="" width={420} height={300} className={css.rings} />
            <span className={css.sealName}>{c.a} & {c.b}</span>
            <span className={css.announcement}>{c.announcement}</span>
            <span className={css.hint}>Tap to open</span>
          </button>
        </div>
      )}

      <main className={css.column} inert={stage === "closed"}>
      <div ref={art} className={css.scroll}>
        {Array.from({ length: SLABS }, (_, i) => (
          <img key={i} className={css.slab} src={`/d4/scroll-${i + 1}.webp`} alt="" width={W} height={H / SLABS} loading={i < 2 ? "eager" : "lazy"} draggable={false} />
        ))}

        <Piece x={320} y={-14} w={560} className={css.hang}><Art src="chandelier" size={[600, 540]} /></Piece>
        <Pair x={-6} y={1950} w={410}><Songbird /></Pair>

        <Pair x={-26} y={2330} w={400}><Dove /></Pair>
        <Piece x={177} y={2866} w={760} className={css.dance}><Art src="couple" size={[800, 900]} /></Piece>
        <Pair x={-24} y={3706} w={410}><Pigeon /></Pair>

        <Pair x={-6} y={4640} w={330} delay={-0.5}><Canary /></Pair>

        <Piece x={24} y={5566} w={560}>
          <Art src="violinist" size={[580, 900]} />
          <Art src="violinist-bow" size={[580, 900]} className={css.bow} />
        </Piece>
        <Piece x={470} y={5760} w={74} className={css.note}><Art src="note-1" size={[120, 150]} /></Piece>
        <Piece x={520} y={5800} w={78} delay={-1.3} className={css.note}><Art src="note-2" size={[120, 150]} /></Piece>
        <Piece x={430} y={5790} w={62} delay={-2.6} className={css.note}><Art src="note-2" size={[120, 150]} /></Piece>
        <Table />

        <Pair x={70} y={9290} w={390} delay={-0.4}><Dove /></Pair>
        <Piece x={230} y={10340} w={740} className={css.sail}><Art src="boat" size={[840, 850]} /></Piece>
        {[[60, 10930, 190], [950, 10960, 190], [250, 11190, 210], [740, 11210, 210], [500, 11360, 230], [60, 11420, 230], [910, 11440, 230]].map(([x, y, w], i) => (
          <Piece key={i} x={x} y={y} w={w} delay={-i * 0.8} className={css.drift}>
            <Art src="floating" size={[220, 160]} />
            <Art src="flame" size={[120, 120]} className={css.floatFlame} />
          </Piece>
        ))}

        <section className={css.words} style={place(230, 1290, 740)}>
          <p className={css.lead}>{c.families}</p>
          <h1 className={css.names}><span>{c.a}</span><span className={css.and}>and</span><span>{c.b}</span></h1>
          <p className={css.lead}>{c.invite}</p>
        </section>

        <section className={css.words} style={place(270, 4790, 660)}>
          <h2 className={css.date}><span>{c.weekday}</span><span className={css.day}>{c.day}</span><span>{c.monthYear}</span></h2>
          <p className={css.time}>{c.time}</p>
        </section>

        <section className={css.words} style={place(590, 5800, 580)}>
          <h2 className={css.dinner}>{c.dinner}</h2>
        </section>

        <section className={`${css.words} ${css.night}`} style={place(130, 8970, 940)}>
          <p className={css.lead}>{c.venueLead}</p>
          <h2 className={css.venue}>{c.venue}</h2>
          <p className={css.lead}>{c.city}</p>
        </section>

        <section className={`${css.words} ${css.night}`} style={place(150, 9670, 900)}>
          <h2 className={css.closing}>{c.closing}</h2>
          <p className={css.lead}>{c.closingNote}</p>
        </section>

        <nav className={css.actions} style={place(90, 11770, 1020)} aria-label="Plan your visit">
          <a href={c.calendarHref} target="_blank" rel="noopener noreferrer">Save the date</a>
          <a href={c.locationHref} target="_blank" rel="noopener noreferrer">Open the location</a>
        </nav>
      </div>
      <Notes a={c.a} b={c.b} weddingId={c.weddingId} initial={c.notes} />
      </main>
      {c.music && (
        <div data-music className={css.music}>
          <Music src={c.music} autoplayOnTap playLabel="Play music" pauseLabel="Pause music" rtl={false} />
        </div>
      )}
    </div>
  );
}
