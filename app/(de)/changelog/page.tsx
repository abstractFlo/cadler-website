import { staticPage } from "@/lib/static-page";
import { ChangelogView } from "@/views/changelog";

const page = staticPage("de", "changelog", ChangelogView);

export const generateMetadata = page.generateMetadata;
export default page.Page;
