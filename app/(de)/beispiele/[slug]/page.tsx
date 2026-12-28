import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { exampleBySlug, examples } from "@/lib/examples";
import { exampleMetadata, ExampleView } from "@/views/example";

// Only the examples that exist; every other address is a 404.
export const dynamicParams = false;

export const generateStaticParams = () => examples.map((example) => ({ slug: example.slug.de }));

export async function generateMetadata({ params }: PageProps<"/beispiele/[slug]">) {
  const example = exampleBySlug("de", (await params).slug);
  return example ? exampleMetadata("de", example) : {};
}

export default async function Page({ params }: PageProps<"/beispiele/[slug]">) {
  setRequestLocale("de");
  const example = exampleBySlug("de", (await params).slug);
  if (!example) notFound();
  return <ExampleView example={example} />;
}
