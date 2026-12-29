"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { BotEyes } from "@/components/BotEyes";

const NAV_LINKS = [
  { id: "overview", href: "/#overview", label: "Overview" },
  { id: "replay", href: "/#replay", label: "Replay Lab" },
  { id: "about", href: "/#about", label: "About" },
  { id: "docs", href: "/docs", label: "Docs" },
];

function RollingLabel({ text }: { text: string }) {
  return (
    <span className="relative inline-flex overflow-hidden leading-tight">
      <span className="block transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-full">
        {text}
      </span>
      <span
        aria-hidden="true"
        className="absolute inset-0 block translate-y-full transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0"
      >
        {text}
      </span>
    </span>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const isDocsPage = pathname === "/docs";
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState<string>(isDocsPage ? "docs" : "overview");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const updateNav = () => {
      setScrolled(window.scrollY > 44);
      if (isDocsPage) {
        setActiveId("docs");
        return;
      }

      const probeLine = window.innerHeight * 0.36;
      let current = NAV_LINKS[0].id;
      for (const link of NAV_LINKS) {
        if (link.id === "docs") continue;
        const el = document.getElementById(link.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= probeLine) {
          current = link.id;
        }
      }

      // Snap to About when scrolled near the bottom of the home page.
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 48) {
        current = "about";
      }
      setActiveId(current);
    };

    updateNav();
    window.addEventListener("scroll", updateNav, { passive: true });
    window.addEventListener("resize", updateNav, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateNav);
      window.removeEventListener("resize", updateNav);
    };
  }, [isDocsPage]);

  const useLightText = !scrolled && !isDocsPage;

  return (
    <header className="pointer-events-none fixed top-0 right-0 left-0 z-40 px-4 pt-3 sm:px-6 sm:pt-4">
      <motion.div
        layout
        initial={{ y: -32, opacity: 0 }}
        animate={{
          y: 0,
          opacity: 1,
          maxWidth: scrolled ? "760px" : "1152px",
        }}
        transition={{
          duration: 0.55,
          ease: [0.22, 1, 0.36, 1],
          layout: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
        }}
        className={`pointer-events-auto relative mx-auto overflow-hidden transition-all duration-500 ${
          scrolled
            ? "rounded-full border border-[#0F0E0D]/15 bg-[#FAF7F2]/88 px-4 py-2 shadow-[0_14px_45px_rgba(15,14,13,0.12)] backdrop-blur-xl sm:px-6"
            : "rounded-2xl border border-transparent bg-transparent px-2 py-3 sm:px-4"
        }`}
      >
      <div className="flex items-center justify-between gap-2 sm:gap-4">
          <Link href="/" className="group flex min-w-0 shrink-0 items-center gap-2 sm:gap-3">
            <BotEyes
              size="sm"
              inverted={useLightText}
              className="transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-3"
            />
            <span
              className={`font-[family-name:var(--font-display)] text-base font-bold tracking-[-0.03em] transition-colors duration-300 sm:text-lg ${
                useLightText ? "text-[#FAF7F2]" : "text-[#0F0E0D]"
              }`}
            >
              VaaniKavach
            </span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
            {NAV_LINKS.map((link) => {
              const isActive = activeId === link.id;
              return (
                <Link
                  key={link.id}
                  href={link.href}
                  onClick={() => setActiveId(link.id)}
                  className={`group relative px-3.5 py-2 text-sm font-medium transition-colors ${
                    !useLightText
                      ? isActive
                        ? "text-[#0F0E0D]"
                        : "text-[#6E665C] hover:text-[#0F0E0D]"
                      : isActive
                        ? "text-[#FAF7F2]"
                        : "text-[#FAF7F2]/65 hover:text-[#FAF7F2]"
                  }`}
                >
                  <RollingLabel text={link.label} />
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-underline"
                      transition={{ type: "spring", stiffness: 360, damping: 32 }}
                      className={`absolute right-3.5 bottom-0.5 left-3.5 h-[2px] ${
                        !useLightText ? "bg-[#0F0E0D]" : "bg-[#FAF7F2]"
                      }`}
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/#replay"
              className={`hidden border-b pb-0.5 text-sm font-semibold transition-all hover:opacity-70 md:inline-block ${
                !useLightText
                  ? "border-[#0F0E0D] text-[#0F0E0D]"
                  : "border-[#FAF7F2] text-[#FAF7F2]"
              }`}
            >
              Listen
            </Link>

            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border transition md:hidden ${
                !useLightText
                  ? "border-[#0F0E0D]/15 text-[#0F0E0D] hover:bg-[#0F0E0D] hover:text-[#FAF7F2]"
                  : "border-[#FAF7F2]/30 text-[#FAF7F2] hover:bg-[#FAF7F2] hover:text-[#0F0E0D]"
              }`}
              aria-label="Toggle menu"
            >
              <AnimatePresence mode="wait" initial={false}>
                {open ? (
                  <motion.span
                    key="close"
                    initial={{ rotate: -90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: 90, opacity: 0 }}
                    transition={{ duration: 0.18 }}
                  >
                    <X className="h-4 w-4" />
                  </motion.span>
                ) : (
                  <motion.span
                    key="menu"
                    initial={{ rotate: 90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: -90, opacity: 0 }}
                    transition={{ duration: 0.18 }}
                  >
                    <Menu className="h-4 w-4" />
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          </div>
        </div>
      </motion.div>

      {/* Animated mobile drawer */}
      <AnimatePresence>
        {open && (
          <motion.nav
            initial={{ opacity: 0, y: -14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.97 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-auto mx-auto mt-2 max-w-sm overflow-hidden rounded-3xl border border-[#0F0E0D]/15 bg-[#FAF7F2]/95 p-6 shadow-[0_20px_50px_rgba(15,14,13,0.16)] backdrop-blur-xl md:hidden"
            aria-label="Mobile"
          >
            <div className="flex flex-col gap-4">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.id}
                  href={link.href}
                  onClick={() => {
                    setActiveId(link.id);
                    setOpen(false);
                  }}
                  className={`font-[family-name:var(--font-display)] text-xl font-semibold tracking-[-0.02em] ${
                    activeId === link.id ? "text-[#0F0E0D] underline underline-offset-4" : "text-[#6E665C]"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
