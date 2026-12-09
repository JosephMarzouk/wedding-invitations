"use client";
import { useState } from "react";
import { ATTENDING, DECLINED, submitRsvp, type Guest } from "@/lib/rsvp";
import type { Strings } from "@/lib/wedding";
import { Spinner } from "../Guestbook";
import { Sprig } from "./Florals";

type Props = { weddingId: string; token: string; guest: Guest; deadline?: string; strings: Strings };

/** Design 3 RSVP for one invited guest (opened from their personal link): attending / declining,
 *  extra guests and an optional note. A guest who already replied sees their answer and can change it. */
export default function Rsvp({ weddingId, token, guest, deadline, strings: s }: Props) {
  const prior = guest.rsvp_status === ATTENDING ? true : guest.rsvp_status === DECLINED ? false : null;
  const [attending, setAttending] = useState<boolean | null>(prior);
  const [plusOnes, setPlusOnes] = useState(guest.plus_ones ?? 0);
  const [note, setNote] = useState("");
  const [err, setErr] = useState<{ attending?: string; send?: string }>({});
  const [state, setState] = useState<"idle" | "sending" | "sent">(prior === null ? "idle" : "sent");
  const [sentAs, setSentAs] = useState<boolean | null>(prior);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (attending === null) { setErr({ attending: s.errAttending }); return; }
    setErr({});
    setState("sending");
    const { error } = await submitRsvp({ weddingId, token, attending, plusOnes, note: note.trim() });
    if (error) { setErr({ send: s.rsvpFailed }); setState("idle"); return; }
    setSentAs(attending);
    setState("sent");
  };

  const choice = (value: boolean, label: string) => (
    <button type="button" role="radio" aria-checked={attending === value} onClick={() => { setAttending(value); setErr({}); }}
      style={{ flex: 1, padding: "14px 12px", borderRadius: 14, border: `1px solid ${attending === value ? "var(--primary)" : "var(--glass-border)"}`, background: attending === value ? "var(--primary)" : "var(--field)", color: attending === value ? "var(--text-on-dark)" : "var(--ink)", fontSize: 15, cursor: "pointer", transition: "background .2s, color .2s" }}>
      {label}
    </button>
  );

  return (
    <section id="rsvp" style={{ position: "relative", padding: "90px 16px 110px", background: "var(--bg-secondary)", overflow: "hidden" }}>
      <Sprig variant={3} size={170} sway={8} style={{ position: "absolute", bottom: -30, insetInlineEnd: -40, opacity: .95 }} rotate={-20} flip />
      <form onSubmit={submit} noValidate style={{ position: "relative", width: "min(480px,100%)", margin: "0 auto", padding: "38px 26px 32px", borderRadius: 24, background: "color-mix(in srgb, white 60%, var(--bg))", border: "1px solid var(--hairline)", display: "flex", flexDirection: "column", gap: 18, textAlign: "start" }}>
        <div style={{ textAlign: "center" }}>
          <h2 style={{ margin: 0, fontWeight: 400, fontSize: "clamp(26px,4vw,32px)", letterSpacing: ".08em", color: "var(--ink)" }}>{s.rsvpTitle}</h2>
          <p style={{ margin: "10px 0 0", fontSize: 20, color: "var(--primary)" }}>{s.dear} {guest.name}</p>
          {deadline && state !== "sent" && <p style={{ margin: "4px 0 0", fontStyle: "italic", color: "var(--soft)" }}>{s.rsvpBy} {deadline}</p>}
        </div>

        {state === "sent" ? (
          <div role="status" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14, textAlign: "center" }}>
            <p style={{ margin: 0, fontSize: 18, color: "var(--ink)" }}>{s.rsvpThanks}</p>
            <p style={{ margin: 0, fontStyle: "italic", color: "var(--soft)" }}>
              {sentAs ? s.attending : s.notAttending}{sentAs && plusOnes > 0 ? ` · +${plusOnes}` : ""}
            </p>
            <button type="button" className="w-pill" onClick={() => setState("idle")} style={{ padding: "12px 26px", fontSize: 13 }}>{s.rsvpChange}</button>
          </div>
        ) : (
          <>
            <div role="radiogroup" aria-label={s.rsvpTitle} style={{ display: "flex", gap: 10 }}>
              {choice(true, s.attending)}
              {choice(false, s.notAttending)}
            </div>
            {err.attending && <span role="alert" className="w-err">{err.attending}</span>}
            {attending && (
              <label className="w-field">{s.plusOnes}
                <select className="w-input" value={plusOnes} onChange={(e) => setPlusOnes(+e.target.value)}>
                  {[0, 1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}</option>)}
                </select>
              </label>
            )}
            <label className="w-field">{s.noteOptional}
              <textarea className="w-input" value={note} onChange={(e) => setNote(e.target.value.slice(0, 300))} rows={3} maxLength={300} style={{ resize: "vertical" }} />
            </label>
            <button type="submit" className="w-btn" disabled={state === "sending"}>
              {state === "sending" && <Spinner />}
              {state === "sending" ? s.sending : s.rsvpSend}
            </button>
            {err.send && <span role="alert" className="w-err" style={{ textAlign: "center" }}>{err.send}</span>}
          </>
        )}
      </form>
    </section>
  );
}
