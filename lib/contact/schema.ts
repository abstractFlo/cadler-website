import { z } from "zod";

/** What can be wrong with a field, by the name of its text in messages/<locale>/contact.json. */
export type ContactProblem = "emailMissing" | "emailInvalid" | "messageMissing" | "messageTooLong";

const problem = (name: ContactProblem) => name;

/** One address and nothing that an email header could read as more than that. Umlauts are allowed, unlike in z.email(). */
export const emailPattern = /^[^\s@<>,;:"()[\]\\]+@[^\s@<>,;:"()[\]\\]+\.[^\s@<>,;:"()[\]\\]+$/;

/** A message of the contact form, checked alike in the browser and on the server. */
export const contactSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, problem("emailMissing"))
    // no further than here with a longer one: the pattern takes hours for some of millions of letters
    .max(254, { error: problem("emailInvalid"), abort: true })
    .regex(emailPattern, problem("emailInvalid")),
  message: z.string().trim().min(1, problem("messageMissing")).max(10_000, problem("messageTooLong")),
});

export type ContactProblems = { email?: ContactProblem; message?: ContactProblem };

/** The first problem of each field; empty where the message can be sent. */
export function findProblems(fields: unknown): ContactProblems {
  const result = contactSchema.safeParse(fields);
  if (result.success) return {};
  const { email, message } = z.flattenError(result.error).fieldErrors;
  // Every text in the schema is one of these names
  return { email: email?.[0] as ContactProblem | undefined, message: message?.[0] as ContactProblem | undefined };
}
