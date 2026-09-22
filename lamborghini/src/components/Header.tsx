"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { MenuItem } from "@/lib/content";
import { Chevron, Picture, SmartLink } from "./ui";

export default function Header({ logo, menu }: { logo: string; menu: MenuItem[] }) {
  const pathname = usePathname();
  // The overlay remembers the page it was opened on, so it closes itself after navigation.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const setOpen = (value: boolean) => setOpenOn(value ? pathname : null);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpenOn(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const current = menu[active];

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
          scrolled || open ? "bg-black/95 backdrop-blur" : "bg-gradient-to-b from-black/70 to-transparent"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-4 md:h-20 md:px-10">
          <nav aria-label="Main" className="hidden flex-1 items-center gap-7 lg:flex">
            {menu.slice(0, 5).map((m) => (
              <SmartLink
                key={m.title}
                href={m.href}
                className="text-xs font-semibold uppercase tracking-[0.2em] text-white/90 hover:text-accent"
              >
                {m.title}
              </SmartLink>
            ))}
          </nav>
          <button
            type="button"
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-controls="menu-overlay"
            className="flex flex-1 items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] lg:hidden"
          >
            <Burger open={open} />
            {open ? "Close" : "Menu"}
          </button>
          <Link href="/" aria-label="Lamborghini homepage" className="shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element -- SVG logo */}
            <img src={logo} alt="Lamborghini" className="h-9 w-auto md:h-12" />
          </Link>
          <div className="flex flex-1 justify-end">
            <button
              type="button"
              onClick={() => setOpen(!open)}
              aria-expanded={open}
              aria-controls="menu-overlay"
              className="hidden items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] lg:flex"
            >
              {open ? "Close" : "Menu"}
              <Burger open={open} />
            </button>
          </div>
        </div>
      </header>

      <div
        id="menu-overlay"
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        hidden={!open}
        className="fixed inset-0 z-40 overflow-y-auto bg-black pt-16 md:pt-20"
      >
        <div className="mx-auto grid max-w-[1440px] gap-10 px-4 py-8 md:px-10 lg:grid-cols-[280px_1fr]">
          <ul className="space-y-1">
            {menu.map((m, i) => (
              <li key={m.title}>
                {m.children?.length ? (
                  <button
                    type="button"
                    onClick={() => setActive(i)}
                    aria-expanded={active === i}
                    className={`flex w-full items-center justify-between py-2 text-left text-2xl font-semibold uppercase tracking-tight transition-colors ${
                      active === i ? "text-accent" : "text-white hover:text-accent"
                    }`}
                  >
                    {m.title}
                    <Chevron className="size-4" />
                  </button>
                ) : (
                  <SmartLink
                    href={m.href}
                    className="block py-2 text-2xl font-semibold uppercase tracking-tight text-white hover:text-accent"
                  >
                    {m.title}
                  </SmartLink>
                )}
              </li>
            ))}
          </ul>

          {current?.children?.length ? (
            <div>
              <SmartLink
                href={current.href}
                className="mb-6 inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-text-3 hover:text-white"
              >
                View all {current.title} <Chevron className="size-3" />
              </SmartLink>
              <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {current.children.map((c) => (
                  <li key={c.title}>
                    <SmartLink
                      href={c.href}
                      className="group block border border-surface-2 p-4 transition-colors hover:border-accent"
                    >
                      {c.image && (
                        <Picture
                          img={c.image}
                          className="mb-3 aspect-[2.6/1] w-full object-contain transition-transform duration-500 group-hover:scale-105"
                        />
                      )}
                      <p className="text-lg font-semibold uppercase">{c.title}</p>
                      {c.specs && (
                        <dl className="mt-2 grid grid-cols-3 gap-2 text-[11px] text-text-5">
                          {c.specs.map((s) => (
                            <div key={s.k}>
                              <dt className="uppercase">{s.k}</dt>
                              <dd className="text-sm text-white">{s.v}</dd>
                            </div>
                          ))}
                        </dl>
                      )}
                    </SmartLink>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </div>
    </>
  );
}

function Burger({ open }: { open: boolean }) {
  return (
    <span className="relative block h-3 w-6" aria-hidden>
      <span
        className={`absolute left-0 h-px w-6 bg-current transition-transform ${open ? "top-1.5 rotate-45" : "top-0"}`}
      />
      <span
        className={`absolute left-0 h-px w-6 bg-current transition-transform ${open ? "top-1.5 -rotate-45" : "top-3"}`}
      />
    </span>
  );
}
