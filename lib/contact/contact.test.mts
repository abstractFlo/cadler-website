import assert from "node:assert/strict";
import { test } from "node:test";
import { answerContactForm, type ContactMail } from "./answer.ts";
import { makeLimit } from "../mail/limit.ts";
import { findProblems } from "./schema.ts";

/** Sends a form; says how it was answered and which mails went out. */
async function sendForm(fields: Record<string, string>, { isMailServerDown = false, isTooOften = false } = {}) {
  const mails: ContactMail[] = [];
  const request = new Request("https://cadler.example/api/contact", { method: "POST", body: new URLSearchParams(fields) });
  const { status } = await answerContactForm(request, {
    maySend: () => !isTooOften,
    send: async (mail) => {
      if (isMailServerDown) throw new Error("down");
      mails.push(mail);
    },
  });
  return { status, mails };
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

test("a long address that is none is refused at once", async () => {
  const start = performance.now();
  assert.equal((await sendForm({ ...message, email: `a@${".".repeat(100_000)}@` })).status, 400);
  assert.ok(performance.now() - start < 1000);
});

test("an empty message is refused, and one that is too long", async () => {
  assert.equal((await sendForm({ ...message, message: "  " })).status, 400);
  assert.equal((await sendForm({ ...message, message: "a".repeat(10_001) })).status, 400);
  assert.equal((await sendForm({ ...message, message: "a".repeat(200_000) })).status, 413);
});

test("the longest message goes out in any script", async () => {
  assert.equal((await sendForm({ ...message, message: "ж".repeat(10_000) })).status, 200);
});

test("each field has its own problem, and an address with umlauts none", () => {
  assert.deepEqual(findProblems({ email: "", message: " " }), { email: "emailMissing", message: "messageMissing" });
  assert.deepEqual(findProblems({ email: "ada@", message: "a".repeat(10_001) }), { email: "emailInvalid", message: "messageTooLong" });
  assert.deepEqual(findProblems({ email: " ada@müller.de ", message: "Hi" }), {});
});

test("a mail server that does not answer is not told as a success", async () => {
  assert.equal((await sendForm(message, { isMailServerDown: true })).status, 502);
});

test("who sends too often is refused", async () => {
  const { status, mails } = await sendForm(message, { isTooOften: true });
  assert.equal(status, 429);
  assert.deepEqual(mails, []);
});

test("the limit counts each visitor alone, and forgets", () => {
  let time = 0;
  const maySend = makeLimit(2, 1000, () => time);
  assert.deepEqual([maySend("a"), maySend("a"), maySend("a"), maySend("b")], [true, true, false, true]);
  time = 1001;
  assert.equal(maySend("a"), true);
});
