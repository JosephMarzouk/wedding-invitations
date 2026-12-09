import { formatClock, type Strings, type WeddingConfig } from "@/lib/wedding";

type Item = NonNullable<WeddingConfig["schedule"]>[number];

/** Design 3 day timeline: times down a hairline spine, one row per moment of the day. */
export default function Schedule({ items, locale, strings: s }: { items: Item[]; locale: string; strings: Strings }) {
  if (!items.length) return null;
  const ar = locale === "ar";
  return (
    <section style={{ padding: "90px 16px 100px", background: "var(--bg)" }}>
      <h2 className="w-h2">{s.scheduleTitle}</h2>
      <ol style={{ listStyle: "none", margin: "0 auto", padding: 0, width: "min(440px,100%)", position: "relative" }}>
        <span aria-hidden style={{ position: "absolute", top: 8, bottom: 8, insetInlineStart: "calc(35% + 13px)", width: 1, background: "var(--hairline)" }} />
        {items.map((it, i) => (
          <li key={it.time + i} style={{ display: "grid", gridTemplateColumns: "35% 1fr", alignItems: "baseline", gap: 26, padding: "14px 0", textAlign: "start" }}>
            <time style={{ textAlign: "end", fontSize: 20, color: "var(--primary)", fontVariantNumeric: "tabular-nums" }}>{formatClock(it.time, locale)}</time>
            <span style={{ position: "relative", fontSize: 17, lineHeight: 1.45, color: "var(--ink)" }}>
              <span aria-hidden style={{ position: "absolute", insetInlineStart: -19, top: ".45em", width: 9, height: 9, borderRadius: "50%", background: "var(--bg)", border: "2px solid var(--accent)" }} />
              {ar ? it.titleAr ?? it.title : it.title}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
