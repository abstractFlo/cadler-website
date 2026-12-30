import assert from "node:assert/strict";
import { once } from "node:events";
import type { AddressInfo } from "node:net";
import { test } from "node:test";
import { type ContactMail, createContactServer } from "./server.mts";

/** Sends a form to a service of its own; says how it answered and which mails went out. */
async function sendForm(fields: Record<string, string>, { isMailServerDown = false, path = "/api/contact" } = {}) {
  const mails: ContactMail[] = [];
  const server = createContactServer(async (mail) => {
    if (isMailServerDown) throw new Error("down");
    mails.push(mail);
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  try {
    const { port } = server.address() as AddressInfo;
    const answer = await fetch(`http://127.0.0.1:${port}${path}`, { method: "POST", body: new URLSearchParams(fields) });
    return { status: answer.status, mails };
  } finally {
    server.close();
  }
}

const message = { email: "ada@example.org", message: "Hallo!\nZweite Zeile", website: "" };

test("a message goes out with the address to answer to", async () => {
  const { status, mails } = await sendForm(message);
  assert.equal(status, 200);
  assert.deepEqual(mails, [{ replyTo: "ada@example.org", text: "Hallo!\nZweite Zeile" }]);
});

test("a filled honeypot looks like a success and sends nothing", async () => {
  const { status, mails } = await sendForm({ ...message, website: "https://spam.example" });
  assert.equal(status, 200);
  assert.deepEqual(mails, []);
});

test("an address that could add a header or a recipient is refused", async () => {
  for (const email of ["", "ada", "a@b.example\r\nBcc: c@d.example", "a@b.example,c@d.example", "Ada <a@b.example>"]) {
    const { status, mails } = await sendForm({ ...message, email });
    assert.equal(status, 400, email);
    assert.deepEqual(mails, []);
  }
});

test("an empty message is refused, and one that is too long", async () => {
  assert.equal((await sendForm({ ...message, message: "  " })).status, 400);
  assert.equal((await sendForm({ ...message, message: "a".repeat(10_001) })).status, 413);
  assert.equal((await sendForm({ ...message, message: "a".repeat(40_000) })).status, 413);
});

test("a mail server that does not answer is not told as a success", async () => {
  assert.equal((await sendForm(message, { isMailServerDown: true })).status, 502);
});

test("no other address answers", async () => {
  assert.equal((await sendForm(message, { path: "/" })).status, 404);
});
