import { assetUrl, type Memory, type Message, type Strings, type WeddingConfig } from "@/lib/wedding";
import Reveal from "../Reveal";
import Intro from "../Intro";
import SaveTheDate from "../SaveTheDate";
import Guestbook from "../Guestbook";
import Memories from "../Memories";
import EnvelopeOpener from "./EnvelopeOpener";
import DateCalendar from "./DateCalendar";
import PhotoCarousel from "./PhotoCarousel";
import VenueCards from "./VenueCards";
import Schedule from "./Schedule";
// Dress code section is switched off for now; restore this import and the line below to bring it back.
// import DressCode from "./DressCode";
import Rsvp from "./Rsvp";
import type { Guest } from "@/lib/rsvp";

type Props = {
  weddingId: string; c: WeddingConfig; s: Strings; rtl: boolean;
  dateLine: string; coupleLine: string; messages: Message[]; memories: Memory[];
  /** The invited guest behind a personal `?g=<token>` link; RSVP shows only for them. */
  guest?: { token: string; guest: Guest } | null;
};

/** Design 3 — navy & ivory with blue florals. A fixed, hand-written section order; the page
 *  wrapper (theme variables, fonts, preview badge, music) stays in app/[slug]/page.tsx. */
export default function DesignNavy({ weddingId, c, s, rtl, dateLine, coupleLine, messages, memories, guest }: Props) {
  const gallery = c.gallery.map(assetUrl);
  const hero = assetUrl(c.hero.image);
  return (
    <>
      <EnvelopeOpener a={c.couple.a} b={c.couple.b} dateLine={dateLine} kicker={s.saveTheDate} photos={[gallery[0] ?? hero, hero]} hint={c.hero.scrollCue || s.tapToOpen} rtl={rtl} />
      <Reveal><Intro heading={c.intro.heading} body={c.intro.body} /></Reveal>
      <Reveal>
        <DateCalendar iso={c.date} locale={c.locale} strings={s}>
          <SaveTheDate iso={c.date} title={`${coupleLine} — ${s.wedding}`} location={c.city} label={s.saveTheDate} />
        </DateCalendar>
      </Reveal>
      <Reveal>
        <VenueCards events={c.events.map((e) => ({ ...e, image: e.image && assetUrl(e.image) }))} date={c.date} locale={c.locale} city={c.city} strings={s} />
      </Reveal>
      {!!c.schedule?.length && <Reveal><Schedule items={c.schedule} locale={c.locale} strings={s} /></Reveal>}
      {/* {c.dressCode && <Reveal><DressCode dress={c.dressCode} locale={c.locale} strings={s} /></Reveal>} */}
      <Reveal><PhotoCarousel photos={gallery} title={s.photoGallery} alt={coupleLine} rtl={rtl} /></Reveal>
      {c.features.rsvp && guest && <Reveal><Rsvp weddingId={weddingId} token={guest.token} guest={guest.guest} deadline={c.rsvp?.deadline} strings={s} /></Reveal>}
      {c.features.guestbook && (
        <Reveal>
          <Guestbook weddingId={weddingId} coupleLine={coupleLine} bg="/d3/backgroundCastle.webp" bgFit="contain" initial={messages} strings={s} />
        </Reveal>
      )}
      {c.features.memories && (
        <Reveal><Memories weddingId={weddingId} coupleLine={coupleLine} dateLine={dateLine} initial={memories} strings={s} /></Reveal>
      )}
    </>
  );
}
