import type { Block } from "@/lib/content";
import { HeroSlider, Slider, Tabs } from "./client";
import { Arrow, Container, CtaRow, Heading, Picture, RichText, SmartLink } from "./ui";

type Props = { block: Block; first?: boolean };

const RENDERERS: Record<string, (p: Props) => React.ReactNode> = {
  heroBanner: ({ block, first }) => {
    const slides = (block.items ?? []).filter((s) => s.images?.length);
    return slides.length ? <HeroSlider slides={slides} compact={!first} /> : null;
  },
  smartTitle: ({ block }) => (
    <Container className="flex flex-wrap items-end justify-between gap-6 pt-20 md:pt-28">
      <Heading title={block.title} subtitle={block.subtitle} />
      <CtaRow ctas={block.ctas} />
    </Container>
  ),
  familiesGallery: Families,
  wrapperWithTabs: ({ block }) => {
    const tabs = block.items ?? [];
    return (
      <Section>
        <Tabs
          center
          labels={tabs.map((t, i) => t.title ?? `Tab ${i + 1}`)}
          panels={tabs.map((t, i) => (
            <div key={i}>
              {(t.items ?? []).map((b, j) => (
                <BlockView key={j} block={b} />
              ))}
            </div>
          ))}
        />
      </Section>
    );
  },
  modelsChooser: ({ block }) => {
    const items = block.items ?? [];
    return (
      <Section>
        <Tabs
          center
          labels={items.map((m) => m.title ?? "")}
          panels={items.map((m, i) => (
            <div key={i} className="text-center">
              {m.subtitle && <p className="text-xs uppercase tracking-[0.3em] text-text-3">{m.subtitle}</p>}
              <p className="mt-2 text-3xl font-semibold uppercase md:text-5xl">{m.title}</p>
              {m.images?.[0] && <Picture img={m.images[0]} className="mx-auto mt-6 w-full max-w-5xl" />}
              <CtaRow ctas={m.ctas} className="mt-6 justify-center" />
            </div>
          ))}
        />
      </Section>
    );
  },
  banner: ({ block }) => (
    <section className="relative my-16 overflow-hidden md:my-24">
      {block.images?.[0] && <Picture img={block.images[0]} className="h-[60vh] max-h-[560px] w-full object-cover md:h-auto" />}
      <div className="absolute inset-0 flex items-center bg-black/50">
        <Container>
          <Heading title={block.title} subtitle={block.subtitle} />
          <RichText html={block.text} className="mt-4 max-w-xl" />
          <CtaRow ctas={block.ctas} className="mt-8" />
        </Container>
      </div>
    </section>
  ),
  newsList: ({ block }) => <NewsGrid block={block} />,
  newsBasics: ({ block }) => (
    <header className="pt-28 md:pt-36">
      <Container className="max-w-4xl">
        <p className="text-xs uppercase tracking-[0.3em] text-accent">
          {[block.label, block.date].filter(Boolean).join(" · ")}
        </p>
        <h1 className="mt-4 text-3xl font-semibold uppercase leading-tight md:text-5xl">{block.title}</h1>
        <RichText html={block.text} className="mt-6 text-lg" />
      </Container>
      {block.images?.[0] && (
        <Container className="mt-10">
          <Picture img={block.images[0]} eager className="w-full object-cover" />
        </Container>
      )}
      <Container className="mt-6 max-w-4xl">
        <CtaRow ctas={block.ctas} />
      </Container>
    </header>
  ),
  paragraphs: ({ block }) => (
    <Container className="my-10 max-w-4xl">
      <Heading title={block.title} as="h3" className="mb-4" />
      <RichText html={block.text} className="text-base md:text-lg" />
    </Container>
  ),
  overview: ({ block }) => (
    <Section className="text-center">
      {block.logo && <Picture img={block.logo} className="mx-auto mb-10 h-14 w-auto md:h-20" />}
      <Heading title={block.title} subtitle={block.subtitle} className="mb-6" />
      <RichText html={block.text} className="mx-auto max-w-3xl text-lg md:text-xl" />
      <CtaRow ctas={block.ctas} className="mt-8 justify-center" />
    </Section>
  ),
  valuesBanner: ({ block }) => (
    <Container className="py-10">
      <dl className="grid grid-cols-1 divide-y divide-surface-2 border-y border-surface-2 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {(block.items ?? []).map((v, i) => (
          <div key={i} className="px-6 py-8 text-center">
            <dt className="text-xs uppercase tracking-[0.2em] text-text-5">{v.title}</dt>
            <dd className="mt-3 text-5xl font-semibold md:text-6xl">
              {v.value}
              <span className="ml-1 text-lg font-normal text-text-3">{v.unit}</span>
            </dd>
          </div>
        ))}
      </dl>
    </Container>
  ),
  chapterHeader: ({ block }) =>
    block.title || block.images?.length ? (
      <section className="pt-20 md:pt-28">
        <Container className="max-w-4xl text-center">
          <Heading title={block.title} subtitle={block.subtitle} />
          <RichText html={block.text} className="mt-6 text-lg" />
        </Container>
        {block.images?.[0] && (
          <Picture img={block.images[0]} className="mt-12 max-h-[80vh] w-full object-cover" />
        )}
      </section>
    ) : null,
  carousel: ({ block }) => (
    <section className="py-12">
      {block.title && <Heading title={block.title} className="mx-auto mb-8 max-w-[1440px] px-4 md:px-10" />}
      <Slider label={block.title}>
        {(block.items ?? []).map((s, i) => (
          <article key={i} className="w-[85vw] shrink-0 snap-start md:w-[46vw] lg:w-[40vw]">
            {s.images?.[0] && <Picture img={s.images[0]} className="aspect-[16/10] w-full object-cover" />}
            <h3 className="mt-5 text-lg font-semibold uppercase tracking-wide">{s.title}</h3>
            <RichText html={s.text} className="mt-2 text-sm" />
          </article>
        ))}
      </Slider>
    </section>
  ),
  gallery: ({ block }) =>
    block.images?.length ? (
      <section className="py-12">
        <Slider label="Gallery">
          {block.images.map((img, i) => (
            <Picture key={i} img={img} className="aspect-[16/9] w-[88vw] shrink-0 snap-start object-cover md:w-[70vw]" />
          ))}
        </Slider>
      </section>
    ) : null,
  videoWithPreview: MediaPoster,
  modalVideoFull: MediaPoster,
  inlineImageText: ({ block }) => (
    <Section>
      <div className="grid items-center gap-10 md:grid-cols-2">
        {block.images?.[0] && <Picture img={block.images[0]} className="w-full object-cover" />}
        <div>
          {block.logo && <Picture img={block.logo} className="mb-6 h-10 w-auto md:h-14" />}
          <Heading title={block.title} subtitle={block.subtitle} className="mb-4" />
          <RichText html={block.text} />
          <CtaRow ctas={block.ctas} className="mt-8" />
        </div>
      </div>
    </Section>
  ),
  technicalSpecification: ({ block }) => (
    <Section>
      <Heading title="Technical specifications" className="mb-10" />
      <div className="divide-y divide-surface-2 border-y border-surface-2">
        {(block.items ?? []).map((g, i) => (
          <details key={i} open={i === 0} className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between py-5 text-lg font-semibold uppercase tracking-wide">
              {g.title}
              <span className="text-2xl text-accent transition-transform group-open:rotate-45" aria-hidden>
                +
              </span>
            </summary>
            <dl className="grid gap-x-10 gap-y-4 pb-8 sm:grid-cols-2">
              {(g.specs ?? []).map((s, j) => (
                <div key={j} className="border-l border-surface-3 pl-4">
                  <dt className="text-xs uppercase tracking-[0.15em] text-text-5">{s.k}</dt>
                  <dd className="mt-1">{s.v}</dd>
                </div>
              ))}
            </dl>
          </details>
        ))}
      </div>
    </Section>
  ),
  connectedCarFeatures: ({ block }) => (
    <Section>
      <Heading title="Connected services" className="mb-10" />
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {(block.items ?? []).map((f, i) => (
          <div key={i} className="cut-corner bg-surface-1 p-6">
            <h3 className="font-semibold uppercase tracking-wide text-accent">{f.title}</h3>
            <RichText html={f.text} className="mt-2 text-sm" />
            {f.points && (
              <ul className="mt-4 space-y-1.5 text-sm text-text-3">
                {f.points.map((p) => (
                  <li key={p} className="flex gap-2">
                    <span className="text-accent">—</span>
                    {p}
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>
    </Section>
  ),
  drivingDynamics: ({ block }) => (
    <Section>
      <div className="space-y-20">
        {(block.items ?? []).map((f, i) => (
          <div key={i} className="grid items-center gap-8 md:grid-cols-2">
            {f.images?.[0] && (
              <Picture img={f.images[0]} className={`w-full object-cover ${i % 2 ? "md:order-2" : ""}`} />
            )}
            <div>
              <Heading title={f.subtitle} subtitle={f.title} className="mb-4" as="h3" />
              <RichText html={f.textExtended?.join(" ") || f.text} />
            </div>
          </div>
        ))}
      </div>
    </Section>
  ),
  feelTheEngineSection: ({ block }) => (
    <Section className="text-center">
      <Heading title={block.title} className="mb-4" />
      <RichText html={block.text} className="mx-auto max-w-2xl" />
      {(block.items ?? []).map((e, i) => (
        <div key={i} className="mt-10">
          {e.images?.[0] && <Picture img={e.images[0]} className="mx-auto w-full max-w-4xl" />}
          {e.audio && (
            <audio controls preload="none" src={e.audio} className="mx-auto mt-6 w-full max-w-md">
              <track kind="captions" />
            </audio>
          )}
        </div>
      ))}
    </Section>
  ),
  crosslinksEndPage: ({ block }) => (
    <Container className="grid gap-4 py-6 md:grid-cols-2">
      {(block.items ?? []).map((c, i) => (
        <SmartLink key={i} href={c.href ?? "/"} className="group relative block overflow-hidden md:[&:only-child]:col-span-2">
          {c.images?.[0] && (
            <Picture
              img={c.images[0]}
              className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-105 md:aspect-[2.2/1]"
            />
          )}
          <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/80 to-transparent p-6 md:p-10">
            <p className="text-xs uppercase tracking-[0.3em] text-text-3">{c.subtitle}</p>
            <p className="mt-1 flex items-center gap-3 text-2xl font-semibold uppercase md:text-4xl">
              {c.title}
              <Arrow className="size-6 transition-transform group-hover:translate-x-1" />
            </p>
          </div>
        </SmartLink>
      ))}
    </Container>
  ),
  gridWrapper: ({ block }) => (
    <Container className="grid gap-6 py-10 md:grid-cols-2">
      {(block.items ?? []).map((c, i) => (
        <div key={i} className="md:[&:only-child]:col-span-2">
          {c.images?.[0] && <Picture img={c.images[0]} className="w-full object-cover" />}
          <Heading title={c.title} subtitle={c.subtitle} as="h3" className="mt-5" />
          <CtaRow ctas={c.ctas} className="mt-5" />
        </div>
      ))}
    </Container>
  ),
  imagesS: ({ block }) => (
    <Section>
      <Heading title={block.title} subtitle={block.subtitle} className="mb-6" />
      <RichText html={block.text} className="mb-10 max-w-3xl" />
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
        {(block.images ?? []).map((img, i) => (
          <Picture key={i} img={img} className={`h-full w-full object-cover ${i === 3 ? "col-span-2 md:col-span-3" : ""}`} />
        ))}
      </div>
    </Section>
  ),
};

function Section({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <Container className={`py-16 md:py-24 ${className}`}>{children}</Container>;
}

function MediaPoster({ block }: Props) {
  // Videos were served by a third-party player (Meride) that is not part of the mirror;
  // show the poster frame instead.
  const img = block.images?.[0];
  if (!img) return null;
  return (
    <Container className="py-10">
      <Picture img={img} className="aspect-video w-full object-cover" />
    </Container>
  );
}

function Families({ block }: Props) {
  const families = block.items ?? [];
  return (
    <Section>
      {block.title && !block.title.match(/^models$/i) && <Heading title={block.title} className="mb-10" />}
      <Tabs
        labels={families.map((f) => f.title ?? "")}
        panels={families.map((f, i) => (
          <div key={i}>
            {f.images?.[0] && <Picture img={f.images[0]} className="mx-auto mb-10 h-12 w-auto md:h-16" />}
            <div className={`grid gap-10 ${(f.items?.length ?? 0) > 1 ? "lg:grid-cols-2" : ""}`}>
              {(f.items ?? []).map((m, j) => (
                <div key={j} className="text-center">
                  {m.images?.[0] && <Picture img={m.images[0]} className="mx-auto w-full max-w-4xl" />}
                  <p className="mt-4 text-2xl font-semibold uppercase">{m.title}</p>
                  {m.subtitle && <p className="mt-1 text-sm uppercase tracking-[0.2em] text-text-3">{m.subtitle}</p>}
                  <CtaRow ctas={m.ctas} className="mt-6 justify-center" />
                </div>
              ))}
            </div>
          </div>
        ))}
      />
    </Section>
  );
}

function NewsGrid({ block }: Props) {
  const items = block.items ?? [];
  if (!items.length) return null;
  return (
    <Section>
      {block.title && <Heading title={block.title} className="mb-10" />}
      <ul className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((n, i) => (
          <li key={i}>
            <SmartLink href={n.href ?? "/news"} className="group block">
              <div className="overflow-hidden">
                {n.images?.[0] && (
                  <Picture
                    img={n.images[0]}
                    className="aspect-[16/10] w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                )}
              </div>
              <p className="mt-4 text-[11px] uppercase tracking-[0.25em] text-text-5">
                {[n.label, n.date].filter(Boolean).join(" · ")}
              </p>
              <h3 className="mt-2 text-lg font-semibold uppercase leading-snug group-hover:text-accent">{n.title}</h3>
              <RichText html={n.text} className="mt-2 line-clamp-2 text-sm" />
            </SmartLink>
          </li>
        ))}
      </ul>
    </Section>
  );
}

/** Fallback for components without a dedicated renderer. */
function Generic({ block }: Props) {
  const hasContent = block.title || block.text || block.images?.length || block.ctas?.length;
  return (
    <>
      {hasContent && (
        <Section>
          <Heading title={block.title} subtitle={block.subtitle} className="mb-4" />
          <RichText html={block.text} className="max-w-3xl" />
          {block.images?.[0] && <Picture img={block.images[0]} className="mt-8 w-full" />}
          <CtaRow ctas={block.ctas} className="mt-8" />
        </Section>
      )}
      {block.items?.map((b, i) => <BlockView key={i} block={b} />)}
    </>
  );
}

export function BlockView(props: Props) {
  const Render = RENDERERS[props.block.type] ?? Generic;
  return <Render {...props} />;
}

export default function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <>
      {blocks.map((b, i) => (
        <BlockView key={i} block={b} first={i === 0} />
      ))}
    </>
  );
}
