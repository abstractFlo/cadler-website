import { staticPage } from "@/lib/static-page";
import { ExamplesView } from "@/views/examples";

const page = staticPage("de", "examples", ExamplesView);

export const generateMetadata = page.generateMetadata;
export default page.Page;
