import { staticPage } from "@/lib/static-page";
import { ExamplesView } from "@/views/examples";

const page = staticPage("en", "examples", ExamplesView);

export const generateMetadata = page.generateMetadata;
export default page.Page;
