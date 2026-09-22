import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Blocks from "@/components/Blocks";
import { getPage, getRoutes } from "@/lib/content";

// Only the pages extracted from the mirror exist; anything else is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return getRoutes().map((route) => ({
    slug: route === "/" ? [] : route.slice(1).split("/"),
  }));
}

async function load(params: PageProps<"/[[...slug]]">["params"]) {
  const { slug } = await params;
  const route = "/" + (slug ?? []).map(decodeURIComponent).join("/");
  return getPage(route);
}

export async function generateMetadata({ params }: PageProps<"/[[...slug]]">): Promise<Metadata> {
  const page = await load(params);
  if (!page) return {};
  return {
    title: page.title,
    description: page.description ?? undefined,
    openGraph: {
      title: page.title,
      description: page.description ?? undefined,
      images: page.ogImage ? [page.ogImage] : undefined,
    },
  };
}

export default async function Page({ params }: PageProps<"/[[...slug]]">) {
  const page = await load(params);
  if (!page) notFound();

  const first = page.blocks[0]?.type;
  const hasOwnHeader = first === "heroBanner" || first === "newsBasics";
  const heading = page.title.split("|")[0].trim();

  return (
    <>
      {first !== "newsBasics" && (
        <h1 className={hasOwnHeader ? "sr-only" : "mx-auto max-w-[1440px] px-4 pt-28 text-4xl font-semibold uppercase md:px-10 md:pt-36 md:text-6xl"}>
          {heading}
        </h1>
      )}
      <Blocks blocks={page.blocks} />
      {page.disclaimer && (
        <aside className="mx-auto mt-10 max-w-[1440px] px-4 text-xs leading-relaxed text-text-5 md:px-10 [&_li]:mb-1">
          <div dangerouslySetInnerHTML={{ __html: page.disclaimer }} />
        </aside>
      )}
    </>
  );
}
