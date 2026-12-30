import assert from "node:assert/strict";
import { test } from "node:test";
import { createTransport } from "nodemailer";
import { readBody } from "../mail/body.ts";
import { nameVisitor } from "../mail/visitor.ts";
import { makeReportAnswer, type Report } from "./answer.ts";
import { writeReportMail } from "./mail.ts";

const png = Buffer.from("\x89PNG\r\n\x1a\nrest", "latin1");
const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0]);
const webp = Buffer.from("RIFF\0\0\0\0WEBPVP8 ", "latin1");
const app = "https://app.cadler.example";
const fields = { kind: "bug", title: "It fails", text: "First\nsecond", versions: "cadler 0.3.1" };

type Settings = {
  pictures?: (Buffer | string)[];
  origin?: string;
  isVisitorTooOften?: boolean;
  isDayFull?: boolean;
  isMailServerDown?: boolean;
};

async function makeRequest(entries: Record<string, string | Blob>, pictures: (Buffer | string)[] = [], origin = app) {
  const form = new FormData();
  for (const [name, value] of Object.entries(entries)) form.append(name, value);
  for (const picture of pictures) {
    // Named as a picture, whatever is in it
    if (typeof picture === "string") form.append("pictures", picture);
    else form.append("pictures", new Blob([new Uint8Array(picture)], { type: "image/png" }), "view.png");
  }
  // Written out first: Node fails on a form that is not read to its end
  const written = new Response(form);
  const headers = { origin, "content-type": written.headers.get("content-type") ?? "" };
  return new Request("https://cadler.example/api/report", { method: "POST", body: await written.arrayBuffer(), headers });
}

/** Sends a report; says how it was answered and which reports went out. */
async function sendReport(entries: Record<string, string | Blob>, settings: Settings = {}) {
  const reports: Report[] = [];
  const answer = makeReportAnswer({
    allowedOrigins: [app],
    maySend: () => !settings.isVisitorTooOften,
    mayAllSend: () => !settings.isDayFull,
    send: async (report) => {
      if (settings.isMailServerDown) throw new Error("down");
      reports.push(report);
    },
  });
  const response = await answer(await makeRequest(entries, settings.pictures, settings.origin));
  return { status: response.status, response, reports };
}

test("a report goes out with its pictures, code and address, and cadler can read the answer", async () => {
  const entries = { ...fields, email: "ada@example.org", code: "const width = 3;" };
  const { status, response, reports } = await sendReport(entries, { pictures: [png, jpeg, webp] });
  assert.equal(status, 200);
  assert.equal(response.headers.get("access-control-allow-origin"), app);
  assert.deepEqual(reports[0]?.pictures.map(({ type }) => type), ["png", "jpeg", "webp"]);
  assert.equal(reports[0]?.code, "const width = 3;");
});

test("only the kind and the title are needed", async () => {
  assert.equal((await sendReport({ kind: "feature", title: "Threads" })).status, 200);
  assert.equal((await sendReport({ kind: "feature", title: " " })).status, 400);
  assert.equal((await sendReport({ kind: "other", title: "Threads" })).status, 400);
});

test("a line break counts as one letter, and the code stays as it was written", async () => {
  const code = "const a = 1;\nconst b = 2;\n";
  const { status, reports } = await sendReport({ ...fields, text: `${"a\n".repeat(4999)}ab`, code });
  assert.equal(status, 200);
  assert.equal(reports[0]?.code, code);
});

test("what is no picture is refused, whatever it is called", async () => {
  const zip = Buffer.from("PK\x03\x04 and more", "latin1");
  for (const file of [zip, Buffer.from("%PDF-1.7"), Buffer.from("<svg/>"), Buffer.alloc(0), "text"]) {
    const { status, reports } = await sendReport(fields, { pictures: [png, file] });
    assert.equal(status, 400, String(file));
    assert.deepEqual(reports, []);
  }
});

test("a file in any other field is refused", async () => {
  assert.equal((await sendReport({ ...fields, code: new Blob(["PK"]) })).status, 400);
  assert.equal((await sendReport({ ...fields, archive: new Blob(["PK"]) })).status, 400);
});

test("too many pictures are refused, and too large ones", async () => {
  assert.equal((await sendReport(fields, { pictures: Array(8).fill(png) })).status, 200);
  assert.equal((await sendReport(fields, { pictures: Array(9).fill(png) })).status, 400);
  const large = Buffer.concat([png, Buffer.alloc(6_000_000)]);
  assert.equal((await sendReport(fields, { pictures: [large] })).status, 200);
  assert.equal((await sendReport(fields, { pictures: [large, large] })).status, 400);
  assert.equal((await sendReport(fields, { pictures: [large, large, large] })).status, 413);
});

test("nothing can add a header or a recipient", async () => {
  assert.equal((await sendReport({ ...fields, title: "a\r\nBcc: c@d.example" })).status, 400);
  assert.equal((await sendReport({ ...fields, email: "a@b.example,c@d.example" })).status, 400);
});

test("another page is refused, and what is no page is not", async () => {
  assert.equal((await sendReport(fields, { origin: "https://evil.example" })).status, 403);
  const request = await makeRequest(fields);
  request.headers.delete("origin");
  const answer = makeReportAnswer({ allowedOrigins: [app], maySend: () => true, mayAllSend: () => true, send: async () => {} });
  assert.equal((await answer(request)).status, 200);
});

test("a body that is no form is refused", async () => {
  const request = new Request("https://cadler.example/api/report", { method: "POST", body: "{}" });
  const answer = makeReportAnswer({ allowedOrigins: [], maySend: () => true, mayAllSend: () => true, send: async () => {} });
  assert.equal((await answer(request)).status, 400);
});

test("a filled honeypot looks like a success and sends nothing", async () => {
  const { status, reports } = await sendReport({ ...fields, website: "https://spam.example" });
  assert.equal(status, 200);
  assert.deepEqual(reports, []);
});

test("both limits hold, and a mail server that is down is not told as a success", async () => {
  assert.equal((await sendReport(fields, { isVisitorTooOften: true })).status, 429);
  assert.equal((await sendReport(fields, { isDayFull: true })).status, 429);
  assert.equal((await sendReport(fields, { isMailServerDown: true })).status, 502);
});

test("no more than four reports are taken at once", async () => {
  const { promise, resolve } = Promise.withResolvers<void>();
  const answer = makeReportAnswer({ allowedOrigins: [app], maySend: () => true, mayAllSend: () => true, send: () => promise });
  const makeFrom = async (visitor: string) => {
    const request = await makeRequest(fields);
    request.headers.set("x-forwarded-for", visitor);
    return request;
  };
  const first = [answer(await makeFrom("192.0.2.1"))];
  assert.equal((await answer(await makeFrom("192.0.2.1"))).status, 503, "a second one of the same visitor");
  for (const visitor of ["192.0.2.2", "192.0.2.3", "192.0.2.4"]) first.push(answer(await makeFrom(visitor)));
  assert.equal((await answer(await makeFrom("192.0.2.5"))).status, 503);
  resolve();
  for (const { status } of await Promise.all(first)) assert.equal(status, 200);
  assert.equal((await answer(await makeRequest(fields))).status, 200);
});

test("the email says what it is, whom to answer, and names its files itself", async () => {
  const report: Report = {
    ...{ kind: "feature", title: "Gewinde für Ø 6", text: "Bitte", email: "ada@example.org", code: "const a = 1;", versions: "cadler 0.3.1" },
    pictures: [{ type: "jpeg", content: jpeg }],
  };
  const mail = writeReportMail(report, "no-reply@cadler.example");
  assert.equal(mail.subject, "[Feature] Gewinde für Ø 6");
  assert.equal(mail.replyTo, "ada@example.org");
  assert.equal(mail.text, "Bitte\n\nEmail: ada@example.org\n\ncadler 0.3.1");
  const { message } = await createTransport({ streamTransport: true, buffer: true }).sendMail(mail);
  const source = message.toString();
  assert.match(source, /filename=part\.cdlr/);
  assert.match(source, /Content-Type: image\/jpeg; name=picture-1\.jpg/);
  assert.equal(writeReportMail({ ...report, kind: "bug", email: "", code: "" }, "x@y.example").replyTo, undefined);
});

test("a long address that is none is refused at once", async () => {
  const start = performance.now();
  assert.equal((await sendReport({ ...fields, email: `a@${".".repeat(200_000)}@` })).status, 400);
  assert.ok(performance.now() - start < 1000);
});

test("a form of the other kind is refused before it is read", async () => {
  let isRead = false;
  const body = new ReadableStream({
    pull(controller) {
      isRead = true;
      controller.enqueue(new TextEncoder().encode("a&".repeat(1000)));
      controller.close();
    },
  }, { highWaterMark: 0 });
  const headers = { "content-type": "application/x-www-form-urlencoded" };
  const init = { method: "POST", body, headers, duplex: "half" };
  const answer = makeReportAnswer({ allowedOrigins: [], maySend: () => true, mayAllSend: () => true, send: async () => {} });
  assert.equal((await answer(new Request("https://cadler.example/api/report", init))).status, 400);
  assert.equal(isRead, false);
});

test("who sends too slowly is not waited for", async () => {
  const body = new ReadableStream({ start: (controller) => controller.enqueue(new Uint8Array(1)) });
  const init = { method: "POST", body, duplex: "half" };
  assert.equal(await readBody(new Request("https://cadler.example/", init), 100, 20), null);
});

test("all addresses of one connection are one visitor", () => {
  const name = (address: string) =>
    nameVisitor(new Request("https://cadler.example/", { headers: { "x-forwarded-for": address } }));
  assert.equal(name("2001:db8:1:2:3:4:5:6"), name("2001:DB8:1:2::9"));
  assert.notEqual(name("2001:db8:1:2::1"), name("2001:db8:1:3::1"));
  assert.equal(name("2001:db8::1"), "2001:db8:0:0");
  assert.equal(name("192.0.2.1"), "192.0.2.1");
  assert.notEqual(name("::ffff:192.0.2.1"), name("::ffff:192.0.2.2"));
});
