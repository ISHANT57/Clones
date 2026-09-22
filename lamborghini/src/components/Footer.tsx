import type { Site } from "@/lib/content";
import { Container, RichText, SmartLink } from "./ui";

export default function Footer({ site }: { site: Site }) {
  const links = site.footerMenu.filter((m) => !m.href.includes("#onetrust"));
  return (
    <footer className="border-t border-surface-2 bg-black pt-14 pb-10 text-sm">
      <Container>
        <div className="flex flex-col gap-10 md:flex-row md:justify-between">
          <nav aria-label="Footer">
            <ul className="grid grid-cols-2 gap-x-10 gap-y-3 sm:grid-cols-3">
              {links.map((m) => (
                <li key={m.title}>
                  <SmartLink href={m.href} className="uppercase tracking-[0.12em] text-text-3 hover:text-white">
                    {m.title}
                  </SmartLink>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <p className="mb-4 text-xs uppercase tracking-[0.2em] text-text-5">Follow us</p>
            <ul className="flex flex-wrap gap-x-5 gap-y-2">
              {site.social.map((s) => (
                <li key={s.title}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer" className="text-text-3 hover:text-accent">
                    {s.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {site.disclaimer && <p className="mt-12 max-w-4xl text-xs leading-relaxed text-text-5">{site.disclaimer}</p>}
        <RichText html={site.footerNote ?? undefined} className="mt-4 max-w-4xl text-xs !text-text-5" />
        <p className="mt-8 text-xs text-text-5">
          Unofficial demo rebuilt for learning purposes. All trademarks, images and texts belong to Automobili
          Lamborghini S.p.A.
        </p>
      </Container>
    </footer>
  );
}
