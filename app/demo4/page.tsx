import type { Metadata } from "next";
import KhayamiyaScroll, { type ScrollContent } from "@/components/d4/KhayamiyaScroll";

// Demo of design 4 with a made-up couple and venue. Fixed content, no database row.
const START = "2027-05-14T19:00:00+03:00";
const PLACE = "The Pyramids Garden, Giza, Egypt";

const content: ScrollContent = {
  a: "Nour", b: "Karim", announcement: "are getting married",
  families: "Together with their families",
  invite: "invite you to their wedding",
  weekday: "Friday", day: "14", monthYear: "May 2027",
  time: "Ceremony at seven",
  dinner: "Dinner, music and dancing",
  venueLead: "We’re saying “I do” at",
  venue: "The Pyramids Garden",
  city: "Giza, Egypt",
  closing: "See you at the wedding",
  closingNote: "by the Nile, under the stars",
  calendarHref: `/api/calendar?${new URLSearchParams({ start: START, title: "Nour & Karim — Wedding", location: PLACE })}`,
  locationHref: "https://www.google.com/maps/search/?api=1&query=Giza+Pyramids%2C+Egypt",
  music: "/d4/canon-in-d.mp3",
  notes: [
    { id: "sample-1", guest_name: "Salma", body: "I have waited years to dance at this wedding. Save me a place near the band!", created_at: "2026-12-20" },
    { id: "sample-2", guest_name: "Uncle Hany", body: "May your home always be full of laughter. Mabrouk to you both.", created_at: "2026-12-19" },
  ],
};

export const metadata: Metadata = {
  title: "Nour & Karim",
  description: "Together with their families, Nour and Karim invite you to their wedding.",
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <>
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Aref+Ruqaa:wght@400;700&display=swap" precedence="fonts" />
      <KhayamiyaScroll c={content} />
    </>
  );
}
