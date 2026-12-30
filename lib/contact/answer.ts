/**
 * Takes what the contact form sends (components/contact-form.tsx) and passes it on as an email. Nothing is stored,
 * and neither the message nor the address reaches the log.
 */

export type ContactMail = { replyTo: string; text: string };

const longestBody = 32_000;
const longestMessage = 10_000;

/** One address and nothing that an email header could read as more than that. */
const isEmail = (text: string) =>
  text.length <= 254 && /^[^\s@<>,;:"()[\]\\]+@[^\s@<>,;:"()[\]\\]+\.[^\s@<>,;:"()[\]\\]+$/.test(text);

/** The body, or null where it is longer than any message from the form. */
async function readBody(request: Request): Promise<string | null> {
  const parts: Uint8Array[] = [];
  let length = 0;
  const reader = request.body?.getReader();
  for (let part = await reader?.read(); part?.value; part = await reader?.read()) {
    length += part.value.length;
    if (length > longestBody) {
      await reader?.cancel();
      return null;
    }
    parts.push(part.value);
  }
  return Buffer.concat(parts).toString("utf8");
}

/** The answers are read by a person only where the browser runs no JavaScript. */
const answers = {
  200: "Danke, deine Nachricht ist angekommen. / Thank you, your message has arrived.",
  400: "Bitte gib eine E-Mail-Adresse und eine Nachricht an. / Please enter an email address and a message.",
  413: "Die Nachricht ist zu lang. / The message is too long.",
  429: "Zu viele Nachrichten, bitte warte eine Minute. / Too many messages, please wait a minute.",
  502: "Die Nachricht konnte nicht gesendet werden. / The message could not be sent.",
} as const;

type Way = {
  /** Whether this visitor has not sent too often. */
  maySend: (visitor: string) => boolean;
  send: (mail: ContactMail) => Promise<unknown>;
};

async function takeMessage(request: Request, { maySend, send }: Way): Promise<keyof typeof answers> {
  // The reverse proxy writes the visitor's address there itself, whatever the visitor sent
  if (!maySend(request.headers.get("x-forwarded-for") ?? "")) return 429;
  const body = await readBody(request);
  if (body === null) return 413;
  const fields = new URLSearchParams(body);
  // The honeypot: people do not see this field. A program that fills it is told that all went well, so that it does
  // not try again.
  if (fields.get("website")) return 200;
  const replyTo = fields.get("email")?.trim() ?? "";
  const text = fields.get("message")?.trim() ?? "";
  if (!isEmail(replyTo) || !text) return 400;
  if (text.length > longestMessage) return 413;
  try {
    await send({ replyTo, text });
    return 200;
  } catch (error) {
    console.error("A message of the contact form was not sent:", (error as { code?: string }).code ?? "unknown reason");
    return 502;
  }
}

export async function answerContactForm(request: Request, way: Way): Promise<Response> {
  const status = await takeMessage(request, way);
  return new Response(answers[status], {
    status,
    headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" },
  });
}
