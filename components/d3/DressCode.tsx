import type { Strings, WeddingConfig } from "@/lib/wedding";
import { Divider } from "./Florals";

type Dress = NonNullable<WeddingConfig["dressCode"]>;

/** Design 3 dress-code card: a short line of guidance and optional palette swatches. */
export default function DressCode({ dress, locale, strings: s }: { dress: Dress; locale: string; strings: Strings }) {
  const text = locale === "ar" ? dress.textAr ?? dress.text : dress.text;
  return (
    <section style={{ padding: "20px 16px 100px", background: "var(--bg)" }}>
      <div style={{ width: "min(440px,100%)", margin: "0 auto", padding: "34px 26px", borderRadius: 22, border: "1px solid var(--hairline)", background: "color-mix(in srgb, white 55%, var(--bg))" }}>
        <div style={{ fontSize: 13, letterSpacing: ".34em", textTransform: "uppercase", color: "var(--accent)" }}>{s.dressCodeTitle}</div>
        <Divider />
        <p style={{ margin: 0, fontSize: "clamp(20px,3vw,24px)", lineHeight: 1.4, color: "var(--ink)", textWrap: "balance" }}>{text}</p>
        {!!dress.colors?.length && (
          <div style={{ marginTop: 22, display: "flex", justifyContent: "center", gap: 12 }}>
            {dress.colors.map((c) => (
              <span key={c} title={c} style={{ width: 34, height: 34, borderRadius: "50%", background: c, border: "2px solid var(--bg)", boxShadow: "0 0 0 1px var(--hairline)" }} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
