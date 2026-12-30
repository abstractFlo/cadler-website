import { createTransport } from "nodemailer";

/** Opens a mailbox on the mail server from the environment (docker/stacks/production); throws where it is not set. */
export function openMailbox(user: string | undefined, password: string | undefined) {
  const { SMTP_HOST, SMTP_PORT } = process.env;
  if (!SMTP_HOST || !user || !password) {
    throw Object.assign(new Error("No mail server is set"), { code: "The mail server, its user or its password is not set" });
  }
  const port = Number(SMTP_PORT || 587);
  return createTransport({
    host: SMTP_HOST,
    port,
    // 465 speaks TLS from the start, any other port has to change to it before the password goes out
    secure: port === 465,
    requireTLS: true,
    auth: { user, pass: password },
    connectionTimeout: 10_000,
    socketTimeout: 15_000,
  });
}
