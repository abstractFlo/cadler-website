import type { SendMailOptions } from "nodemailer";
import type { Report } from "./answer.ts";

const subjects = { bug: "Bug", feature: "Feature" } as const;

/** The email of a report. Its files get their names and types here, never from who sent them. */
export function writeReportMail(report: Report, mailbox: string): SendMailOptions {
  const { kind, title, text, email, code, versions, pictures } = report;
  const pictureFiles = pictures.map(({ type, content }, index) => ({
    filename: `picture-${index + 1}.${type === "jpeg" ? "jpg" : type}`,
    contentType: `image/${type}`,
    content,
  }));
  const codeFile = { filename: "part.cdlr", contentType: "text/plain; charset=utf-8", content: code };
  return {
    from: mailbox,
    to: mailbox,
    replyTo: email || undefined,
    subject: `[${subjects[kind]}] ${title}`,
    text: [text, `Email: ${email || "not given"}`, versions].filter(Boolean).join("\n\n"),
    attachments: code ? [codeFile, ...pictureFiles] : pictureFiles,
  };
}
