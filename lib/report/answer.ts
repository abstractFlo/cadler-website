/**
 * Takes a report of a bug or a wish from cadler and passes it on as an email. Nothing is stored, and nothing of the
 * report reaches the log.
 */
import { readBody } from "../mail/body.ts";
import { findPictureType, type PictureType } from "./pictures.ts";
import { largestPictures, mostPictures, type ReportFields, reportSchema } from "./schema.ts";

export type Picture = { type: PictureType; content: Buffer };
export type Report = ReportFields & { pictures: Picture[] };

/** In bytes: the pictures, and room for the longest code and text. */
const largestBody = largestPictures + 3_000_000;

/** Each report is held in memory while it comes in and goes out, and the server has little of it. */
const mostAtOnce = 4;

type Way = {
  /** Other pages may not send, as they could have their visitors flood the mailbox. */
  allowedOrigins: readonly string[];
  /** Whether this visitor has not sent too often. */
  maySend: (visitor: string) => boolean;
  /** Whether all visitors together have not. */
  mayAllSend: () => boolean;
  send: (report: Report) => Promise<unknown>;
};

/** What was sent as a form; null where it is none. */
async function readForm(body: Buffer<ArrayBuffer>, type: string): Promise<FormData | null> {
  try {
    return await new Response(body, { headers: { "content-type": type } }).formData();
  } catch {
    return null;
  }
}

/** Null where one is no picture, or where they are too many or too large. */
async function readPictures(form: FormData): Promise<Picture[] | null> {
  const files = form.getAll("pictures");
  if (files.length > mostPictures) return null;
  const pictures: Picture[] = [];
  let size = 0;
  for (const file of files) {
    if (typeof file === "string") return null;
    const content = Buffer.from(await file.arrayBuffer());
    const type = findPictureType(content);
    size += content.length;
    if (!type || size > largestPictures) return null;
    pictures.push({ type, content });
  }
  return pictures;
}

async function readReport(form: FormData): Promise<Report | null> {
  // A file in any other field is no text, which the schema refuses
  const fields = reportSchema.strict().safeParse(
    Object.fromEntries([...form].filter(([name]) => name !== "pictures" && name !== "website")),
  );
  const pictures = await readPictures(form);
  return fields.success && pictures ? { ...fields.data, pictures } : null;
}

async function takeReport(request: Request, { mayAllSend, send }: Way): Promise<number> {
  const body = await readBody(request, largestBody);
  if (body === null) return 413;
  const form = await readForm(body, request.headers.get("content-type") ?? "");
  if (!form) return 400;
  // The honeypot, as in the contact form
  if (form.get("website")) return 200;
  const report = await readReport(form);
  if (!report) return 400;
  if (!mayAllSend()) return 429;
  try {
    await send(report);
    return 200;
  } catch (error) {
    console.error("A report was not sent:", (error as { code?: string }).code ?? "unknown reason");
    return 502;
  }
}

export function makeReportAnswer(way: Way) {
  let open = 0;

  const findStatus = async (request: Request, origin: string | null): Promise<number> => {
    // The desktop app is no page and names none
    if (origin !== null && !way.allowedOrigins.includes(origin)) return 403;
    if (open >= mostAtOnce) return 503;
    // The reverse proxy writes the visitor's address there itself, whatever the visitor sent
    if (!way.maySend(request.headers.get("x-forwarded-for") ?? "")) return 429;
    open++;
    try {
      return await takeReport(request, way);
    } finally {
      open--;
    }
  };

  return async (request: Request): Promise<Response> => {
    const origin = request.headers.get("origin");
    const status = await findStatus(request, origin);
    const headers = new Headers({ "cache-control": "no-store", vary: "Origin" });
    // Otherwise cadler could not read how its report was answered
    if (origin !== null && status !== 403) headers.set("access-control-allow-origin", origin);
    return new Response(null, { status, headers });
  };
}
