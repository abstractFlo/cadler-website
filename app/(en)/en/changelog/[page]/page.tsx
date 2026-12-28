import { setRequestLocale } from "next-intl/server";
import { olderChangelogPages } from "@/lib/changelog";
import { changelogMetadata, ChangelogView } from "@/views/changelog";

// From page 2 on; the first one is /changelog, and /changelog/1 is a 404.
export const dynamicParams = false;

export const generateStaticParams = () => olderChangelogPages;

export async function generateMetadata({ params }: PageProps<"/en/changelog/[page]">) {
  return changelogMetadata("en", Number((await params).page));
}

export default async function Page({ params }: PageProps<"/en/changelog/[page]">) {
  setRequestLocale("en");
  return <ChangelogView page={Number((await params).page)} />;
}
