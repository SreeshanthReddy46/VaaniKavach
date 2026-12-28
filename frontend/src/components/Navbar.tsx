"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";

const NAV_LINKS = [
  { href: "#overview", label: "Overview" },
  { href: "#replay", label: "Replay Lab" },
  { href: "#about", label: "About" },
  { href: "#limits", label: "Limits" },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <motion.header
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      className={`fixed top-0 right-0 left-0 z-40 transition-all duration-300 ${
        scrolled
          ? "border-b border-[#0F0E0D]/12 bg-[#FAF7F2]/85 backdrop-blur-md"
          : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-20 max-w-6xl items-center justify-between px-6">
        <a href="#top" className="group flex items-center gap-3">
          <span
            className="flex h-8 w-10 items-center justify-center gap-1.5 rounded-lg bg-[#0F0E0D] transition-transform duration-300 group-hover:scale-105"
            aria-hidden="true"
          >
            <span className="block h-2 w-1.5 rounded-full bg-[#FAF7F2]" />
            <span className="block h-2 w-1.5 rounded-full bg-[#FAF7F2]" />
          </span>
          <span className="font-[family-name:var(--font-display)] text-lg font-bold tracking-[-0.03em] text-[#0F0E0D]">
            VaaniKavach
          </span>
        </a>

        <nav className="hidden items-center gap-8 md:flex" aria-label="Primary">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="group relative text-sm font-medium text-[#3A3530] transition-colors hover:text-[#0F0E0D]"
            >
              {link.label}
              <span className="absolute -bottom-1 left-0 h-px w-0 bg-[#0F0E0D] transition-all duration-300 group-hover:w-full" />
            </a>
          ))}
          <a
            href="#replay"
            className="rounded-full bg-[#0F0E0D] px-5 py-2.5 text-sm font-medium text-[#FAF7F2] transition-transform duration-200 hover:scale-[1.03]"
          >
            Listen
          </a>
        </nav>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#0F0E0D]/15 text-[#0F0E0D] md:hidden"
          aria-label="Toggle menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-b border-[#0F0E0D]/12 bg-[#FAF7F2] md:hidden"
            aria-label="Mobile"
          >
            <div className="flex flex-col gap-4 px-6 py-6">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="text-lg font-medium text-[#0F0E0D]"
                >
                  {link.label}
                </a>
              ))}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
