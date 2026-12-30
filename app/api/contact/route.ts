import { answerContactForm } from "@/lib/contact/answer";
import { makeLimit } from "@/lib/contact/limit";
import { sendContactMail } from "@/lib/contact/mail";

const maySend = makeLimit(5, 60_000);

export const POST = (request: Request) => answerContactForm(request, { maySend, send: sendContactMail });
