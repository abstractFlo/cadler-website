import { staticPage } from "@/lib/static-page";
import { HomeView } from "@/views/home";

const page = staticPage("de", "home", HomeView);

export const generateMetadata = page.generateMetadata;
export default page.Page;
