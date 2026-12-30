import { openMailbox } from "@/lib/mail/mailbox";
import { makeLimit } from "@/lib/mail/limit";
import { makeReportAnswer, type Report } from "@/lib/report/answer";
import { writeReportMail } from "@/lib/report/mail";
import { desktopOrigins, reportEmail, webAppUrl } from "@/lib/site";

const hour = 3_600_000;
const maySendToday = makeLimit(100, 24 * hour);

async function sendReport(report: Report) {
  const { REPORT_SMTP_USER, REPORT_SMTP_PASSWORD } = process.env;
  await openMailbox(REPORT_SMTP_USER, REPORT_SMTP_PASSWORD).sendMail(writeReportMail(report, reportEmail));
}

const cadlerOrigins = [webAppUrl, ...desktopOrigins];

export const POST = makeReportAnswer({
  // `pnpm dev` of cadler reports to `pnpm dev` of this site
  allowedOrigins: process.env.NODE_ENV === "production" ? cadlerOrigins : [...cadlerOrigins, "http://127.0.0.1:1420"],
  maySend: makeLimit(5, hour),
  mayAllSend: () => maySendToday("everyone"),
  send: sendReport,
});
