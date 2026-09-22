import Link from "next/link";
import type { Cta, Img } from "@/lib/content";

/** Responsive image: uses the mobile crop below 768px when the CMS provides one. */
export function Picture({
  img,
  className = "",
  eager = false,
}: {
  img: Img;
  className?: string;
  eager?: boolean;
}) {
  return (
    <picture>
      {img.mobile && <source media="(max-width: 767px)" srcSet={img.mobile} />}
      <img
        src={img.src}
        alt={img.alt}
        width={img.w ?? undefined}
        height={img.h ?? undefined}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : undefined}
        decoding="async"
        className={className}
      />
    </picture>
  );
}

const CTA_STYLES: Record<string, string> = {
  primary: "bg-white text-black hover:bg-text-3",
  accent: "bg-accent text-black hover:bg-accent-hover",
  secondary: "border border-white text-white hover:bg-white hover:text-black",
  tertiary: "text-white underline-offset-4 hover:underline px-0",
  ghost: "text-white underline-offset-4 hover:underline px-0",
};

export function SmartLink({
  href,
  external,
  className,
  children,
  ...rest
}: {
  href: string;
  external?: boolean;
  className?: string;
  children: React.ReactNode;
  "aria-label"?: string;
}) {
  if (external || /^https?:/.test(href)) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={className} {...rest}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={className} {...rest}>
      {children}
    </Link>
  );
}

export function CtaButton({ cta, className = "" }: { cta: Cta; className?: string }) {
  const style = CTA_STYLES[cta.style] ?? CTA_STYLES.primary;
  const flat = cta.style === "tertiary" || cta.style === "ghost";
  return (
    <SmartLink
      href={cta.href}
      external={cta.external}
      className={`inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.15em] transition-colors ${
        flat ? "" : "cut-corner px-6 py-3.5"
      } ${style} ${className}`}
    >
      {cta.label}
      <Arrow />
    </SmartLink>
  );
}

export function CtaRow({ ctas, className = "" }: { ctas?: Cta[]; className?: string }) {
  if (!ctas?.length) return null;
  return (
    <div className={`flex flex-wrap items-center gap-4 ${className}`}>
      {ctas.map((c) => (
        <CtaButton key={c.label + c.href} cta={c} />
      ))}
    </div>
  );
}

export function Arrow({ className = "size-3.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden>
      <path d="M2 8h11M9 4l4 4-4 4" />
    </svg>
  );
}

export function Chevron({ dir = "right", className = "size-5" }: { dir?: "left" | "right" | "down"; className?: string }) {
  const rot = dir === "left" ? "rotate-180" : dir === "down" ? "rotate-90" : "";
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" className={`${className} ${rot}`} aria-hidden>
      <path d="M6 3l5 5-5 5" />
    </svg>
  );
}

/** Section heading in the Lamborghini style: small overline + big uppercase title. */
export function Heading({
  title,
  subtitle,
  as: Tag = "h2",
  className = "",
}: {
  title?: string;
  subtitle?: string;
  as?: "h1" | "h2" | "h3";
  className?: string;
}) {
  if (!title && !subtitle) return null;
  return (
    <div className={className}>
      {subtitle && <p className="mb-2 text-xs uppercase tracking-[0.25em] text-text-3">{subtitle}</p>}
      {title && (
        <Tag className="text-3xl font-semibold uppercase leading-none tracking-tight md:text-5xl">{title}</Tag>
      )}
    </div>
  );
}

/** CMS rich text. Plain strings are wrapped in a paragraph. */
export function RichText({ html, className = "" }: { html?: string; className?: string }) {
  if (!html) return null;
  const isHtml = /<[a-z][\s\S]*>/i.test(html);
  if (!isHtml) return <p className={`text-text-2 leading-relaxed ${className}`}>{html}</p>;
  return (
    <div
      className={`prose-lambo text-text-2 leading-relaxed ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

export function Container({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-[1440px] px-4 md:px-10 ${className}`}>{children}</div>;
}
