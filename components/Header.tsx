"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { mainNav } from "@/lib/data";
import { Wordmark } from "./Wordmark";

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    const desktop = window.matchMedia("(min-width: 820px)");
    const onResize = () => {
      if (desktop.matches) setOpen(false);
    };
    desktop.addEventListener("change", onResize);
    document.addEventListener("keydown", onKey);
    return () => {
      desktop.removeEventListener("change", onResize);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const section = pathname.replace(/^\/case-study\//, "/portfolio/").replace(/^\/post\//, "/blog/");
  const isActive = (href: string) => section === href || section.startsWith(href + "/");
  const close = () => setOpen(false);

  const mobileNav = mainNav;

  return (
    <header className={`site-header${scrolled ? " is-scrolled" : ""}${pathname === "/" ? " home-header" : ""}`}>
      <div className="container">
        <nav className="nav-bar" aria-label="Primary">
          <Link href="/" className="wordmark" aria-label="Velnqora Labs home" onClick={close}>
            <Wordmark />
          </Link>
          <ul className="nav-links">
            {mainNav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} aria-current={isActive(item.href) ? "page" : undefined}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="nav-cta">
            <Link href="/contact" className="btn btn--primary">
              Start a project <span aria-hidden="true">↗</span>
            </Link>
          </div>
          <button
            ref={toggleRef}
            type="button"
            className="menu-toggle"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            <span className="menu-toggle-bars" aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
          </button>
        </nav>
        {open && (
          <div id="mobile-menu" className="mobile-menu">
            <ul>
              {mobileNav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} onClick={close} aria-current={isActive(item.href) ? "page" : undefined}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
            <Link href="/contact" className="btn btn--primary" onClick={close}>
              Start a project
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
