import { staticPage } from "@/lib/static-page";
import { AiView } from "@/views/ai";

const page = staticPage("en", "ai", AiView);

export const generateMetadata = page.generateMetadata;
export default page.Page;
