import { staticPage } from "@/lib/static-page";
import { LegalNoticeView } from "@/views/legal-notice";

const page = staticPage("de", "legalNotice", LegalNoticeView);

export const generateMetadata = page.generateMetadata;
export default page.Page;
