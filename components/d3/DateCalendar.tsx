"use client";
import { useEffect, useState, type ReactNode } from "react";
import { eventParts, localYMD, type Strings } from "@/lib/wedding";
import { Divider, Sprig } from "./Florals";

type Props = { iso: string; locale: string; strings: Strings; children?: ReactNode };

/** Design 3 date section: the wedding month as a calendar with the day ringed, a quiet
 *  countdown line under it, then whatever action is passed in (Save the Date). */
export default function DateCalendar({ iso, locale, strings: s, children }: Props) {
  const [now, setNow] = useState<number | null>(null); // null until mounted: avoids hydration mismatch
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const raf = requestAnimationFrame(tick);
    const id = setInterval(tick, 1000);
    return () => { cancelAnimationFrame(raf); clearInterval(id); };
  }, []);

  const ev = eventParts(iso, locale);
  const { y, m, d } = localYMD(iso);
  const ar = locale === "ar";
  const weekStart = ar ? 6 : 1; // Saturday for Arabic, Monday otherwise (0 = Sunday)
  const first = new Date(Date.UTC(y, m, 1)).getUTCDay();
  const lead = (first - weekStart + 7) % 7;
  const days = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  const cells: (number | null)[] = [...Array(lead).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
  const wdFmt = new Intl.DateTimeFormat(locale, { weekday: ar ? "narrow" : "short", timeZone: "UTC" });
  // 2024-01-07 was a Sunday: offset from it gives each weekday's localized short name.
  const heads = Array.from({ length: 7 }, (_, i) => wdFmt.format(new Date(Date.UTC(2024, 0, 7 + ((weekStart + i) % 7)))));
  const num = (n: number) => new Intl.NumberFormat(locale).format(n);

  const diff = now === null ? null : Math.max(0, ev.target - now);
  const past = now !== null && ev.target - now <= 0;
  const units = diff === null ? null : [
    [Math.floor(diff / 86400000), s.days], [Math.floor(diff / 3600000) % 24, s.hrs],
    [Math.floor(diff / 60000) % 60, s.min], [Math.floor(diff / 1000) % 60, s.sec],
  ] as const;

  return (
    <section style={{ position: "relative", padding: "96px 16px 100px", background: "var(--bg)", overflow: "hidden" }}>
      <Sprig variant={1} size={130} hang={80} sway={7.5} rotate={-5} style={{ position: "absolute", top: 0, insetInlineStart: -28, opacity: .95 }} />
      <h2 className="w-h2">{s.countdownTitle}</h2>

      <div style={{ position: "relative", width: "min(420px,100%)", margin: "0 auto", padding: "28px 22px 26px", borderRadius: 22, background: "color-mix(in srgb, white 60%, var(--bg))", border: "1px solid var(--hairline)", boxShadow: "0 24px 50px -28px color-mix(in srgb, var(--shade) 50%, transparent)" }}>
        <div style={{ fontSize: "clamp(22px,3vw,26px)", letterSpacing: ".18em", textTransform: "uppercase", color: "var(--ink)" }}>{ev.month} {ev.year}</div>
        <Divider />
        <div role="grid" aria-label={`${ev.month} ${ev.year}`} style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", rowGap: 6, fontVariantNumeric: "tabular-nums" }}>
          {heads.map((h) => <div key={h} role="columnheader" style={{ fontSize: 11, letterSpacing: ".1em", textTransform: "uppercase", color: "var(--text-muted)", paddingBottom: 6 }}>{h}</div>)}
          {cells.map((n, i) => (
            <div key={i} role="gridcell" aria-current={n === d ? "date" : undefined} style={{ position: "relative", height: 38, display: "grid", placeItems: "center", fontSize: 15, color: n === d ? "var(--text-on-dark)" : "var(--text-secondary)" }}>
              {n === d && (
                <svg aria-hidden viewBox="0 0 24 24" style={{ position: "absolute", width: 40, height: 40 }}><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 5 6.4 5c2 0 3.4 1.1 4.1 2.3h3C14.2 6.1 15.6 5 17.6 5 21 5 23.1 8.4 21.6 11.8 19.5 16.4 12 21 12 21Z" fill="var(--primary)" /></svg>
              )}
              {n !== null && <span style={{ position: "relative" }}>{num(n)}</span>}
            </div>
          ))}
        </div>
        <div style={{ marginTop: 18, fontSize: 15, letterSpacing: ".22em", textTransform: "uppercase", color: "var(--ink)" }}>{ev.weekday} · {ev.time}</div>
      </div>

      <div aria-live="off" style={{ marginTop: 26, display: "flex", justifyContent: "center", gap: "clamp(14px,4vw,30px)", color: "var(--ink)", direction: "ltr" }}>
        {past ? (
          <div className="w-kicker" style={{ fontSize: 18 }}>{s.justMarried}</div>
        ) : (units ?? [["--", s.days], ["--", s.hrs], ["--", s.min], ["--", s.sec]] as const).map(([n, label]) => (
          <div key={label} style={{ display: "flex", flexDirection: "column", alignItems: "center", minWidth: 52 }}>
            <span style={{ fontSize: "clamp(28px,5vw,38px)", lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>{typeof n === "number" ? String(n).padStart(2, "0") : n}</span>
            <span style={{ marginTop: 8, fontSize: 11, letterSpacing: ".28em", textTransform: "uppercase", color: "var(--text-muted)" }}>{label}</span>
          </div>
        ))}
      </div>

      {children && <div style={{ marginTop: 30, display: "flex", justifyContent: "center" }}>{children}</div>}
    </section>
  );
}
