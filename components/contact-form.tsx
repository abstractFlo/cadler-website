"use client";

import { type FormEvent, type ReactNode, useState } from "react";

type Words = { email: string; message: string; honeypot: string; send: string; sending: string; sent: string };

/**
 * Writes to us without an email program. The service behind it is contact/server.mts. Without JavaScript the browser
 * sends the form itself and shows the service's answer.
 */
export function ContactForm({ words, failure }: { words: Words; failure: ReactNode }) {
  const [state, setState] = useState<"writing" | "sending" | "sent" | "failed">("writing");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = [...new FormData(event.currentTarget)].map(([name, value]) => [name, String(value)]);
    setState("sending");
    const isSent = await fetch("/api/contact", { method: "POST", body: new URLSearchParams(fields) }).then(
      (answer) => answer.ok,
      () => false,
    );
    setState(isSent ? "sent" : "failed");
  }

  if (state === "sent") {
    return (
      <p role="status" className="text-lead">
        {words.sent}
      </p>
    );
  }
  return (
    <form action="/api/contact" method="post" onSubmit={handleSubmit} className="contact-form">
      <label>
        {words.email}
        <input type="email" name="email" autoComplete="email" maxLength={254} required />
      </label>
      <label>
        {words.message}
        <textarea name="message" rows={8} maxLength={10000} required />
      </label>
      {/* The honeypot: out of sight and out of reach for people, filled in by programs that send spam. */}
      <div className="honeypot" aria-hidden="true">
        <label>
          {words.honeypot}
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      {state === "failed" && <p role="alert">{failure}</p>}
      <button type="submit" className="button" disabled={state === "sending"}>
        {state === "sending" ? words.sending : words.send}
      </button>
    </form>
  );
}
