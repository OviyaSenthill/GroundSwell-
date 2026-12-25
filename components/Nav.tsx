"use client";

import { useEffect, useRef, useState } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { WaveMark } from "@/components/visuals/WaveMark";
import { nav, site } from "@/content";

export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    const frame = requestAnimationFrame(onScroll); // page may load mid-scroll
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  // While the mobile menu is open: lock scroll, take the page out of the tab
  // order, and close on Escape or when the layout switches to desktop.
  useEffect(() => {
    if (!open) return;
    const page = document.querySelectorAll<HTMLElement>("main, footer");
    const desktop = window.matchMedia("(min-width: 64rem)");
    const close = () => setOpen(false);
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      close();
      toggleRef.current?.focus();
    };
    page.forEach((el) => (el.inert = true));
    document.documentElement.style.overflow = "hidden";
    desktop.addEventListener("change", close);
    window.addEventListener("keydown", onKey);
    return () => {
      page.forEach((el) => (el.inert = false));
      document.documentElement.style.overflow = "";
      desktop.removeEventListener("change", close);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div
        aria-hidden="true"
        className={`absolute inset-0 border-b border-glass/15 bg-ink/75 backdrop-blur-md transition-opacity duration-500 ${
          scrolled && !open ? "opacity-100" : "opacity-0"
        }`}
      />
      <nav
        aria-label="Main"
        className="shell relative z-10 flex h-18 items-center justify-between"
      >
        <a
          href="#main"
          onClick={() => setOpen(false)}
          className="flex min-h-11 items-center gap-2.5 font-display text-lg font-medium tracking-[-0.01em]"
        >
          <WaveMark className="size-7 text-glass" />
          {site.name}
        </a>

        <div className="hidden items-center gap-9 lg:flex">
          <ul className="flex items-center gap-8">
            {nav.links.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className="py-3 text-[0.9375rem] text-mist transition-colors duration-300 hover:text-foam"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          <ButtonLink href={nav.cta.href} size="sm">
            {nav.cta.label}
          </ButtonLink>
        </div>

        <button
          ref={toggleRef}
          type="button"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((v) => !v)}
          className="min-h-11 rounded-full border border-glass/40 bg-ink/40 px-5 text-sm font-medium lg:hidden"
        >
          {open ? "Close" : "Menu"}
        </button>
      </nav>

      <div
        id="mobile-menu"
        className={`fixed inset-0 overflow-y-auto bg-ink transition-[opacity,visibility] duration-300 lg:hidden ${
          open ? "visible opacity-100" : "invisible opacity-0"
        }`}
      >
        <div className="shell flex min-h-full flex-col justify-between gap-10 pb-10 pt-28">
          <ul>
            {nav.links.map((link) => (
              <li key={link.href} className="border-b border-glass/15">
                <a
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="block py-5 font-display text-3xl font-medium tracking-[-0.02em]"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          <ButtonLink href={nav.cta.href} onClick={() => setOpen(false)}>
            {nav.cta.label}
          </ButtonLink>
        </div>
      </div>
    </header>
  );
}
