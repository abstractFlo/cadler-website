"use client";

import { type FormEvent, type ReactNode, useState } from "react";
import { type ContactProblem, type ContactProblems, findProblems } from "@/lib/contact/schema";

type Words = {
  email: string;
  message: string;
  honeypot: string;
  send: string;
  sending: string;
  sent: string;
  problems: Record<ContactProblem, string>;
};
type State = "writing" | "sending" | "sent" | "failed" | "tooOften";

const readFields = (form: HTMLFormElement) =>
  Object.fromEntries([...new FormData(form)].map(([name, value]) => [name, String(value)]));

async function send(fields: Record<string, string>): Promise<State> {
  try {
    const answer = await fetch("/api/contact", { method: "POST", body: new URLSearchParams(fields) });
    if (answer.ok) return "sent";
    return answer.status === 429 ? "tooOften" : "failed";
  } catch {
    return "failed";
  }
}

/**
 * Writes to us without an email program (app/api/contact). Without JavaScript the browser sends the form itself and
 * shows the server's answer.
 */
export function ContactForm({ words, failures }: { words: Words; failures: Record<"failed" | "tooOften", ReactNode> }) {
  const [state, setState] = useState<State>("writing");
  const [problems, setProblems] = useState<ContactProblems>({});

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = readFields(form);
    const found = findProblems(fields);
    setProblems(found);
    const first = found.email ? "email" : found.message ? "message" : null;
    if (first) {
      form.querySelector<HTMLElement>(`[name=${first}]`)?.focus();
      return;
    }
    setState("sending");
    setState(await send(fields));
  }

  /** A problem goes as soon as it is solved, but none comes up while one is still typing. */
  function handleChange(event: FormEvent<HTMLFormElement>) {
    const found = findProblems(readFields(event.currentTarget));
    setProblems((shown) => ({ email: shown.email && found.email, message: shown.message && found.message }));
  }

  if (state === "sent") {
    return (
      <p role="status" className="text-lead">
        {words.sent}
      </p>
    );
  }
  return (
    <form action="/api/contact" method="post" noValidate onSubmit={handleSubmit} onChange={handleChange} className="contact-form">
      <div className="field">
        <label htmlFor="contact-email">{words.email}</label>
        <input id="contact-email" type="email" name="email" autoComplete="email" {...describe("email", problems.email)} />
        <Problem field="email" text={problems.email && words.problems[problems.email]} />
      </div>
      <div className="field">
        <label htmlFor="contact-message">{words.message}</label>
        <textarea id="contact-message" name="message" rows={8} {...describe("message", problems.message)} />
        <Problem field="message" text={problems.message && words.problems[problems.message]} />
      </div>
      {/* The honeypot: out of sight and out of reach for people, filled in by programs that send spam. */}
      <div className="honeypot" aria-hidden="true">
        <label>
          {words.honeypot}
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      {(state === "failed" || state === "tooOften") && (
        <p role="alert" className="problem">
          {failures[state]}
        </p>
      )}
      <button type="submit" className="button" disabled={state === "sending"}>
        {state === "sending" ? words.sending : words.send}
      </button>
    </form>
  );
}

const problemId = (field: string) => `contact-${field}-problem`;

/** Tells a screen reader that a field is required, and what is wrong with it. */
const describe = (field: string, problem: ContactProblem | undefined) => ({
  "aria-required": true,
  "aria-invalid": problem !== undefined,
  "aria-describedby": problem && problemId(field),
});

function Problem({ field, text }: { field: string; text: string | undefined }) {
  if (!text) return null;
  return (
    <p id={problemId(field)} className="problem">
      {text}
    </p>
  );
}
