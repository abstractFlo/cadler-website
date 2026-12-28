import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { exampleBySlug, examples } from "@/lib/examples";
import { exampleMetadata, ExampleView } from "@/views/example";

// Only the examples that exist; every other address is a 404.
export const dynamicParams = false;

export const generateStaticParams = () => examples.map((example) => ({ slug: example.slug.en }));

export async function generateMetadata({ params }: PageProps<"/en/examples/[slug]">) {
  const example = exampleBySlug("en", (await params).slug);
  return example ? exampleMetadata("en", example) : {};
}

export default async function Page({ params }: PageProps<"/en/examples/[slug]">) {
  setRequestLocale("en");
  const example = exampleBySlug("en", (await params).slug);
  if (!example) notFound();
  return <ExampleView example={example} />;
}
