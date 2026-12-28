import { staticPage } from "@/lib/static-page";
import { PrivacyView } from "@/views/privacy";

const page = staticPage("de", "privacy", PrivacyView);

export const generateMetadata = page.generateMetadata;
export default page.Page;
