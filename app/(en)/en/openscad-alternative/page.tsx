import { staticPage } from "@/lib/static-page";
import { OpenScadView } from "@/views/openscad";

const page = staticPage("en", "openscad", OpenScadView);

export const generateMetadata = page.generateMetadata;
export default page.Page;
