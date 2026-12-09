import { supabase } from "./supabase";

/** One invited guest, as `get_guest(p_wedding_id, p_token)` returns them. RSVP is per-guest:
 *  each guest opens their own link (`/<slug>?g=<token>`) and their reply updates their row. */
export type Guest = { id: string; name: string; rsvp_status: string | null; plus_ones: number | null };

// guests.rsvp_status is CHECKed to 'pending' | 'yes' | 'no'; 'pending' means "not replied yet".
export const ATTENDING = "yes";
export const DECLINED = "no";

/** The guest behind a personal link, or null when the token is missing, wrong, or the wedding is
 *  not published (get_guest checks that, so preview links never show the RSVP form). */
export async function getGuest(weddingId: string, token: string | null): Promise<Guest | null> {
  if (!token) return null;
  const { data, error } = await supabase.rpc("get_guest", { p_wedding_id: weddingId, p_token: token });
  if (error || !data) return null;
  return data as Guest;
}

export type RsvpReply = { weddingId: string; token: string; attending: boolean; plusOnes: number; note: string };

/** Saves the guest's reply through `submit_rsvp`. */
export async function submitRsvp(r: RsvpReply): Promise<{ error: string | null }> {
  const { error } = await supabase.rpc("submit_rsvp", {
    p_wedding_id: r.weddingId,
    p_token: r.token,
    p_status: r.attending ? ATTENDING : DECLINED,
    p_plus_ones: r.attending ? r.plusOnes : 0,
    p_note: r.note || null,
  });
  return { error: error ? error.message : null };
}
