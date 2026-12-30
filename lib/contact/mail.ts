import { createTransport } from "nodemailer";
import { contactEmail } from "@/lib/site";
import type { ContactMail } from "./answer";

/** Sends a message to our own mailbox, by the mail server from the environment (docker/stacks/production). */
export function sendContactMail({ replyTo, text }: ContactMail) {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASSWORD) {
    return Promise.reject(Object.assign(new Error("No mail server is set"), { code: "SMTP_HOST, SMTP_USER or SMTP_PASSWORD is not set" }));
  }
  const port = Number(SMTP_PORT || 587);
  const transport = createTransport({
    host: SMTP_HOST,
    port,
    // 465 speaks TLS from the start, any other port has to change to it before the password goes out
    secure: port === 465,
    requireTLS: true,
    auth: { user: SMTP_USER, pass: SMTP_PASSWORD },
    connectionTimeout: 10_000,
    socketTimeout: 15_000,
  });
  // From our own mailbox, as mail servers refuse a sender that is not theirs
  return transport.sendMail({
    from: contactEmail,
    to: contactEmail,
    replyTo,
    subject: "cadler.de: message from the contact form",
    text,
  });
}
