// REVIEW HARNESS — delete before merging. Renders design 3 from a fixture (no database),
// at /verify-navy (add ?ar=1 for Arabic / RTL).
import type { CSSProperties } from "react";
import { eventParts, t, type WeddingConfig } from "@/lib/wedding";
import DesignNavy from "@/components/d3/DesignNavy";

const fixture = (ar: boolean): WeddingConfig => ({
  design: 3,
  couple: ar ? { a: "أندرو", b: "هالة" } : { a: "Andrew", b: "Halla" },
  date: "2027-07-01T18:30:00+03:00",
  city: ar ? "القاهرة" : "Cairo",
  locale: ar ? "ar" : "en",
  hero: { image: "/demo/hero.jpg", overlay: "", scrollCue: "" },
  intro: { heading: ar ? "مع عائلتينا ندعوكم لحضور زفافنا" : "Together with our families, we invite you to our wedding", body: ar ? "يسعدنا أن تشاركونا هذا اليوم" : "Our next chapter starts with all of you beside us." },
  gallery: ["/demo/gallery/1.jpg", "/demo/gallery/2.jpg", "/demo/gallery/3.jpg", "/demo/gallery/4.jpg"],
  events: [
    { title: "St. George Church", titleAr: "كنيسة مار جرجس", type: ar ? "الإكليل" : "Ceremony", start: "18:30", end: "19:30", mapsUrl: "https://maps.google.com" },
    { title: "Nile Garden Hall", titleAr: "قاعة حديقة النيل", type: ar ? "الاستقبال" : "Reception", start: "20:00", end: "23:30", mapsUrl: "https://maps.google.com", image: "/demo/church.jpg" },
  ],
  schedule: [
    { time: "17:30", title: "Guests welcomed", titleAr: "استقبال الضيوف" },
    { time: "18:30", title: "Wedding ceremony", titleAr: "مراسم الإكليل" },
    { time: "20:00", title: "Reception & dinner", titleAr: "الاستقبال والعشاء" },
    { time: "22:00", title: "First dance", titleAr: "الرقصة الأولى" },
  ],
  dressCode: { text: "Formal attire in soft blues and neutrals", textAr: "ملابس رسمية بدرجات الأزرق الهادئة", colors: ["#1B2F5B", "#8DA9D6", "#E9E3D6"] },
  rsvp: { deadline: ar ? "١ يونيو" : "June 1" },
  theme: { primary: "#00224C", accent: "#B58B2F", bg: "#F7F5EE", ink: "#00224C", fontLatin: "Playfair Display", fontArabic: "Amiri" },
  music: { url: "", autoplayOnTap: true },
  features: { guestbook: true, memories: false, rsvp: true },
  og: { image: "", description: "" },
});

export default async function VerifyNavy({ searchParams }: { searchParams: Promise<{ ar?: string }> }) {
  const ar = (await searchParams).ar === "1";
  const c = fixture(ar);
  const s = t(c.locale);
  const ev = eventParts(c.date, c.locale);
  const theme = { "--bg": c.theme.bg, "--ink": c.theme.ink, "--primary": c.theme.primary, "--accent": c.theme.accent, "--font-latin": `"${c.theme.fontLatin}"`, "--font-arabic": `"${c.theme.fontArabic}"` } as CSSProperties;
  const fonts = `https://fonts.googleapis.com/css2?family=Pinyon+Script&family=The+Nautigal:wght@400;700&family=Playfair+Display:ital,wght@0,400;0,500;0,600;1,400&family=Amiri:wght@400;700&display=swap`;
  return (
    <div className="wedding" dir={ar ? "rtl" : "ltr"} lang={c.locale} style={theme} data-design={3}>
      <link rel="stylesheet" href={fonts} precedence="fonts" />
      <DesignNavy weddingId="fixture" c={c} s={s} rtl={ar} dateLine={`${ev.day} · ${ev.monthShort} · ${ev.year}`} coupleLine={`${c.couple.a} & ${c.couple.b}`}
        messages={[{ id: "1", guest_name: "Mariam", body: "Wishing you a lifetime of happiness together!", created_at: "2027-06-01T10:00:00Z" }]} memories={[]}
        guest={{ token: "fixture", guest: { id: "g1", name: ar ? "مريم" : "Mariam Adel", rsvp_status: null, plus_ones: 0 } }} />
    </div>
  );
}
