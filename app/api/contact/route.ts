import { answerContactForm } from "@/lib/contact/answer";
import { sendContactMail } from "@/lib/contact/mail";
import { makeLimit } from "@/lib/mail/limit";

const maySend = makeLimit(5, 60_000);

export const POST = (request: Request) => answerContactForm(request, { maySend, send: sendContactMail });
