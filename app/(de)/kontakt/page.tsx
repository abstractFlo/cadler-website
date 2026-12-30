import { staticPage } from "@/lib/static-page";
import { ContactView } from "@/views/contact";

const page = staticPage("de", "contact", ContactView);

export const generateMetadata = page.generateMetadata;
export default page.Page;
