/**
 * Takes what the contact form sends (components/contact-form.tsx) and passes it on as an email. Nothing is stored
 * or logged. nginx leads /api/contact here and limits how often one may send (docker/nginx/default.conf).
 */
import { createServer, type IncomingMessage } from "node:http";

export type ContactMail = { replyTo: string; text: string };

const longestBody = 32_000;
const longestMessage = 10_000;

/** One address and nothing that an email header could read as more than that. */
const isEmail = (text: string) => text.length <= 254 && /^[^\s@<>,;:"()[\]\\]+@[^\s@<>,;:"()[\]\\]+\.[^\s@<>,;:"()[\]\\]+$/.test(text);

/** The body, or null where it is longer than any message from the form. */
async function readBody(request: IncomingMessage): Promise<string | null> {
  const parts: Buffer[] = [];
  let length = 0;
  for await (const part of request) {
    length += part.length;
    if (length > longestBody) return null;
    parts.push(part);
  }
  return Buffer.concat(parts).toString("utf8");
}

/** The answers are read by a person only where the browser runs no JavaScript. */
const answers = {
  200: "Danke, deine Nachricht ist angekommen. / Thank you, your message has arrived.",
  400: "Bitte gib eine E-Mail-Adresse und eine Nachricht an. / Please enter an email address and a message.",
  404: "Not found",
  413: "Die Nachricht ist zu lang. / The message is too long.",
  502: "Die Nachricht konnte nicht gesendet werden. / The message could not be sent.",
} as const;

async function takeMessage(request: IncomingMessage, send: (mail: ContactMail) => Promise<unknown>): Promise<keyof typeof answers> {
  if (request.method !== "POST" || request.url !== "/api/contact") return 404;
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
    // The reason only: the message and the address stay out of the log
    console.error("The mail server did not take a message:", (error as { code?: string }).code ?? "unknown reason");
    return 502;
  }
}

export function createContactServer(send: (mail: ContactMail) => Promise<unknown>) {
  return createServer((request, response) => {
    takeMessage(request, send).then(
      (status) => {
        response.writeHead(status, { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" });
        response.end(answers[status]);
      },
      // The visitor went away while sending
      () => response.destroy(),
    );
  });
}
