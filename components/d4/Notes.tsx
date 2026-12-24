"use client";
import { useEffect, useId, useState, type FormEvent } from "react";
import { supabase } from "@/lib/supabase";
import { t, type Message } from "@/lib/wedding";
import { fetchMessages } from "../Guestbook";
import { Art, Pair, Pigeon } from "./pieces";
import css from "./khayamiya.module.css";

const MAX = 300, TOP = 780; // TOP: height of notes-top.webp in artwork units
const DEVICE_KEY = "demo4-notes";
const s = t("en");

/** Notes kept on this device, used while the invitation has no wedding row. */
function deviceNotes(): Message[] {
  try { return JSON.parse(localStorage.getItem(DEVICE_KEY) ?? "[]") as Message[]; } catch { return []; }
}

export default function Notes({ a, b, weddingId, initial }: { a: string; b: string; weddingId?: string; initial: Message[] }) {
  const id = useId();
  const [name, setName] = useState("");
  const [body, setBody] = useState("");
  const [errors, setErrors] = useState<{ name?: string; body?: string }>({});
  const [state, setState] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const [notes, setNotes] = useState(initial);

  useEffect(() => {
    if (weddingId) return; // the page already loaded the saved notes
    const id = setTimeout(() => setNotes([...deviceNotes(), ...initial]), 0);
    return () => clearTimeout(id);
  }, [weddingId, initial]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const guest_name = name.trim(), text = body.trim();
    const found = { name: guest_name ? undefined : s.errName, body: text ? undefined : s.errMsg };
    setErrors(found);
    if (found.name || found.body) { setState("idle"); document.getElementById(`${id}-${found.name ? "name" : "body"}`)?.focus(); return; }
    setState("sending");
    if (weddingId) {
      const { error } = await supabase.rpc("post_message", { p_wedding_id: weddingId, p_guest_name: guest_name, p_body: text });
      if (error) { setState("failed"); return; }
      setNotes(await fetchMessages(weddingId));
    } else {
      const saved = [{ id: crypto.randomUUID?.() ?? String(Date.now()), guest_name, body: text, created_at: new Date().toISOString() }, ...deviceNotes()];
      try { localStorage.setItem(DEVICE_KEY, JSON.stringify(saved)); } catch { /* private browsing: shown until reload */ }
      setNotes((list) => [saved[0], ...list]);
    }
    setName(""); setBody(""); setState("sent");
  };

  return (
    <section className={css.notes} aria-labelledby={`${id}-title`}>
      <div className={css.notesTop}>
        <img src="/d4/notes-top.webp" alt="" width={1200} height={TOP} loading="lazy" className={css.slab} />
        <Pair x={4} y={470} w={390} h={TOP}><Pigeon /></Pair>
      </div>
      <div className={css.notesBody}>
        <h2 id={`${id}-title`}>Leave a note for {a} and {b}</h2>
        <p>They will read every one.</p>
        <form className={css.form} onSubmit={submit} noValidate>
          <label htmlFor={`${id}-name`}>{s.yourName}
            <input id={`${id}-name`} type="text" autoComplete="name" maxLength={80} value={name} aria-invalid={!!errors.name} aria-describedby={`${id}-name-error`}
              onChange={(e) => { setName(e.target.value); setErrors((x) => ({ ...x, name: undefined })); }} />
            <span id={`${id}-name-error`} role="alert" className={css.under}>{errors.name && <span className={css.error}>{errors.name}</span>}</span>
          </label>
          <label htmlFor={`${id}-body`}>Your note
            <textarea id={`${id}-body`} rows={4} maxLength={MAX} value={body} placeholder="A wish, a memory, a piece of advice" aria-invalid={!!errors.body} aria-describedby={`${id}-body-error`}
              onChange={(e) => { setBody(e.target.value); setErrors((x) => ({ ...x, body: undefined })); }} />
            <span className={css.under}>
              <span id={`${id}-body-error`} role="alert" className={css.error}>{errors.body}</span>
              <span className={css.count}>{body.length}/{MAX}</span>
            </span>
          </label>
          <button type="submit" disabled={state === "sending"}>{state === "sending" ? s.sending : "Send note"}</button>
          <p role="status" className={css.sent}>{state === "sent" ? "Note sent. Thank you!" : state === "failed" ? "Your note wasn’t sent. Check your connection and try again." : ""}</p>
        </form>
        {notes.length > 0 && (
          <ul className={css.list}>
            {notes.map((n) => (
              <li key={n.id} className={css.card}>
                <Art src="bud" size={[120, 120]} />
                <p dir="auto">{n.body}</p>
                <strong dir="auto">{n.guest_name}</strong>
              </li>
            ))}
          </ul>
        )}
      </div>
      <img src="/d4/notes-end.webp" alt="" width={1200} height={190} loading="lazy" className={css.notesEnd} />
    </section>
  );
}
