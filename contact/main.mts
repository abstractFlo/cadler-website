/** Starts the contact form's service with the mailbox from the environment (docker/stacks/production). */
import { createTransport } from "nodemailer";
import { createContactServer } from "./server.mts";

function readSetting(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set`);
  return value;
}

const port = Number(readSetting("SMTP_PORT"));
const mailbox = readSetting("CONTACT_EMAIL");
const transport = createTransport({
  host: readSetting("SMTP_HOST"),
  port,
  // 465 speaks TLS from the start, any other port has to change to it before the password goes out
  secure: port === 465,
  requireTLS: true,
  auth: { user: readSetting("SMTP_USER"), pass: readSetting("SMTP_PASSWORD") },
  connectionTimeout: 10_000,
  socketTimeout: 15_000,
});

const server = createContactServer(({ replyTo, text }) =>
  // From our own mailbox, as mail servers refuse a sender that is not theirs
  transport.sendMail({ from: mailbox, to: mailbox, replyTo, subject: "cadler.de: message from the contact form", text }),
);
server.listen(8080);
process.on("SIGTERM", () => server.close());
