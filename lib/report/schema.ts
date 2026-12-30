import { z } from "zod";
import { emailPattern } from "../contact/schema.ts";

/** The most pictures of a report, and how many bytes they may have together. */
export const mostPictures = 8;
export const largestPictures = 10_000_000;

/** A form sends every line break as two signs, which would count twice and stand in the code. */
const writtenText = z.string().transform((text) => text.replaceAll("\r\n", "\n"));

/** The fields of a report beside its pictures. An empty one counts as left out. */
export const reportSchema = z.object({
  kind: z.enum(["bug", "feature"]),
  // On one line, as it becomes the subject of an email
  title: z.string().trim().min(1).max(120).regex(/^\P{Cc}*$/u),
  text: writtenText.pipe(z.string().trim().max(10_000)).default(""),
  // no further than its length with a longer one, as in the contact form
  email: z.union([z.literal(""), z.string().trim().max(254, { abort: true }).regex(emailPattern)]).default(""),
  code: writtenText.pipe(z.string().max(1_000_000)).default(""),
  versions: writtenText.pipe(z.string().trim().max(2_000)).default(""),
});

export type ReportFields = z.infer<typeof reportSchema>;
