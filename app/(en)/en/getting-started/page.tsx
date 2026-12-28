import { staticPage } from "@/lib/static-page";
import { GettingStartedView } from "@/views/first-steps";

const page = staticPage("en", "gettingStarted", GettingStartedView);

export const generateMetadata = page.generateMetadata;
export default page.Page;
