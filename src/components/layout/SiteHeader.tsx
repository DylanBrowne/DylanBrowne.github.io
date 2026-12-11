"use client";

import { useEffect, useRef, useState } from "react";
import { profile } from "@/content/profile";
import { navLinks } from "@/content/siteGraph";

/** Tracks which section is being read: the last one whose top has passed 30% of the screen. */
function useCurrentSection() {
  const [current, setCurrent] = useState<string | null>(null);

  useEffect(() => {
    const update = () => {
      const line = window.innerHeight * 0.3;
      let found: string | null = null;
      for (const { id } of navLinks) {
        const element = document.getElementById(id);
        if (element && element.getBoundingClientRect().top <= line) found = id;
      }
      // The last section may be too short to ever reach the line.
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      if (atEnd && window.scrollY > 0) found = navLinks[navLinks.length - 1]?.id ?? found;
      setCurrent(found);
    };
    const frame = requestAnimationFrame(update);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return current;
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const current = useCurrentSection();
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-ink">
      <nav aria-label="Main" className="wrap flex flex-wrap items-center justify-between gap-x-6">
        <a href="#top" className="py-3 font-display font-bold [font-stretch:118%]" onClick={() => setOpen(false)}>
          {profile.name}
        </a>
        <button
          ref={toggle}
          type="button"
          className="button my-2 md:hidden"
          aria-expanded={open}
          aria-controls="site-menu"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? "Close" : "Menu"}
        </button>
        <ul
          id="site-menu"
          className={`${open ? "flex" : "hidden"} w-full flex-col pb-3 md:flex md:w-auto md:flex-row md:gap-6 md:pb-0`}
        >
          {navLinks.map(({ id, label }) => (
            <li key={id}>
              <a
                href={`#${id}`}
                aria-current={current === id ? "location" : undefined}
                onClick={() => setOpen(false)}
                className="block border-b-2 border-transparent py-3 text-muted hover:text-paper aria-[current]:border-built aria-[current]:text-paper"
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <noscript>
        <style>{"#site-menu{display:flex}button[aria-controls=site-menu]{display:none}"}</style>
      </noscript>
    </header>
  );
}
