import { openMailbox } from "@/lib/mail/mailbox";
import { contactEmail } from "@/lib/site";
import type { ContactMail } from "./answer";

/** Sends a message to our own mailbox. */
export async function sendContactMail({ replyTo, text }: ContactMail) {
  const { SMTP_USER, SMTP_PASSWORD } = process.env;
  // From our own mailbox, as mail servers refuse a sender that is not theirs
  await openMailbox(SMTP_USER, SMTP_PASSWORD).sendMail({
    from: contactEmail,
    to: contactEmail,
    replyTo,
    subject: "cadler.de: message from the contact form",
    text,
  });
}
