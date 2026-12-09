import { eventParts, formatClock, type Strings, type WeddingConfig } from "@/lib/wedding";
import { Sprig } from "./Florals";

type Ev = WeddingConfig["events"][number];
type Props = { events: Ev[]; date: string; locale: string; city: string; strings: Strings };

/** Design 3 venues: one deep-navy card per event with the venue name, an "at · weekday · date"
 *  strip and a maps button. Optional event photos sit on top of the card. */
export default function VenueCards({ events, date, locale, city, strings: s }: Props) {
  if (!events.length) return null;
  const ar = locale === "ar";
  const ev = eventParts(date, locale);
  return (
    <section style={{ position: "relative", padding: "90px 16px 100px", background: "var(--bg-secondary)" }}>
      <h2 className="w-h2">{s.eventsTitle}</h2>
      <div style={{ display: "flex", flexDirection: "column", gap: 36, alignItems: "center" }}>
        {events.map((e, i) => {
          const main = ar ? e.titleAr ?? e.title : e.title;
          const secondary = ar ? (e.titleAr ? e.title : undefined) : e.titleAr;
          return (
            <article key={e.title + i} style={{ position: "relative", width: "min(480px,100%)", borderRadius: 22, overflow: "visible", background: "var(--primary)", color: "var(--text-on-dark)", boxShadow: "0 30px 50px -26px color-mix(in srgb, var(--shade) 80%, transparent)" }}>
              <Sprig variant={i % 2 ? 3 : 2} size={110} hang={30} sway={i % 2 ? 8.5 : 7.5} style={{ position: "absolute", top: -34, insetInlineStart: -26, zIndex: 1 }} rotate={i % 2 ? 6 : -6} flip={i % 2 === 1} />
              {e.image && <img src={e.image} alt="" loading="lazy" style={{ display: "block", width: "100%", aspectRatio: "16 / 10", objectFit: "cover", borderRadius: "22px 22px 0 0" }} />}
              <div style={{ padding: "34px 26px 28px", display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                <div style={{ fontSize: 12, letterSpacing: ".34em", textTransform: "uppercase", color: "var(--accent)" }}>{e.type}</div>
                <h3 style={{ margin: "4px 0 0", fontWeight: 400, fontSize: "clamp(24px,4vw,30px)", lineHeight: 1.2, textWrap: "balance" }}>{main}</h3>
                {secondary && (
                  <div lang={ar ? "en" : "ar"} dir={ar ? "ltr" : "rtl"} style={{ fontFamily: ar ? "var(--font-latin), serif" : "var(--font-arabic), serif", fontSize: 19, opacity: .85 }}>{secondary}</div>
                )}
                <div style={{ display: "grid", gridTemplateColumns: "1fr auto 1fr", alignItems: "center", gap: 16, width: "100%", margin: "20px 0 22px", paddingBlock: 14, borderBlock: "1px solid color-mix(in srgb, var(--accent) 45%, transparent)" }}>
                  <div style={{ textAlign: "end", fontSize: 13, letterSpacing: ".16em", textTransform: "uppercase", lineHeight: 1.5 }}>{s.at}<br /><span style={{ whiteSpace: "nowrap" }}>{formatClock(e.start, locale)}</span></div>
                  <div style={{ fontSize: 40, lineHeight: 1, color: "var(--accent)" }}>{ev.day}</div>
                  <div style={{ textAlign: "start", fontSize: 13, letterSpacing: ".2em", textTransform: "uppercase", lineHeight: 1.5 }}>{ev.weekday}<br />{ev.month} {ev.year}</div>
                </div>
                <p style={{ margin: "0 0 18px", fontSize: 15, opacity: .8 }}>{main}, {city}</p>
                <a href={e.mapsUrl} target="_blank" rel="noopener noreferrer" style={{ display: "inline-flex", alignItems: "center", gap: 10, padding: "12px 26px", borderRadius: 999, background: "var(--bg)", color: "var(--primary)", textDecoration: "none", fontSize: 12, letterSpacing: ".14em", textTransform: "uppercase", whiteSpace: "nowrap" }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" /><circle cx="12" cy="10" r="3" /></svg>
                  {s.openMaps}
                </a>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
