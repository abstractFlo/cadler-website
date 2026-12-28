import { staticPage } from "@/lib/static-page";
import { PrintingView } from "@/views/printing";

const page = staticPage("en", "printing", PrintingView);

export const generateMetadata = page.generateMetadata;
export default page.Page;
