import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useLoader } from "./loader-context";
import { PassageMenu, type PassageMenuLink } from "./PassageMenu";

const links: PassageMenuLink[] = [
  { label: "About", href: "#about", kicker: "01 / Perspective", detail: "A little about me." },
  {
    label: "Experience",
    href: "#experience",
    kicker: "02 / The path so far",
    detail: "The teams and projects that shaped my work.",
  },
  {
    label: "Projects",
    href: "#projects",
    kicker: "03 / Selected work",
    detail: "Estimation work, delivered with care.",
  },
  {
    label: "Skills",
    href: "#skills",
    kicker: "04 / The toolkit",
    detail: "Methods and tools I bring to each project.",
  },
  {
    label: "Contact",
    href: "#contact",
    kicker: "05 / Your next project",
    detail: "Let's talk about what comes next.",
  },
];

export function Nav() {
  const { ready } = useLoader();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [pendingHref, setPendingHref] = useState<string | null>(null);
  const [returnToTop, setReturnToTop] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  const finishMenuExit = useCallback(() => {
    if (pendingHref) {
      const target = document.getElementById(pendingHref.slice(1));
      if (!target) throw new Error(`Passage menu destination not found: ${pendingHref}`);
      window.history.pushState(null, "", pendingHref);
      target.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
        block: "start",
      });
      setPendingHref(null);
      return;
    }

    if (returnToTop) {
      window.history.replaceState(null, "", "#top");
      window.scrollTo({
        top: 0,
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      });
      setReturnToTop(false);
      menuButtonRef.current?.focus();
      return;
    }

    menuButtonRef.current?.focus();
  }, [pendingHref, returnToTop]);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 60);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <>
      <header
        className="fixed top-0 left-0 right-0 z-[110] transition-all duration-300"
        style={{
          backgroundColor: scrolled ? "rgba(8,8,8,0.72)" : "transparent",
          backdropFilter: scrolled ? "blur(18px)" : "none",
        }}
      >
        <div className="flex items-center justify-between px-[5vw] py-5">
          <a href="#top" className="flex min-h-11 items-center gap-3">
            {ready ? (
              <motion.span
                layoutId="brand-mark"
                className="bg-amber text-primary-foreground font-cond font-bold w-8 h-8 grid place-items-center text-sm"
                transition={{ duration: 0.7, ease: [0.7, 0, 0.3, 1] }}
              >
                MP
              </motion.span>
            ) : (
              <span className="w-8 h-8" />
            )}
            <span className="hidden md:inline-flex items-center gap-2 font-cond text-[0.7rem] text-muted-foreground">
              <span className="relative inline-block w-2 h-2">
                <span className="absolute inset-0 rounded-full bg-emerald-400 pulse-dot" />
              </span>
              <span className="text-amber">Currently at CMF Group Inc.</span>
            </span>
          </a>
          <nav className="hidden md:flex items-center gap-9">
            {links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="font-cond text-[0.78rem] text-muted-foreground hover:text-foreground amber-link transition-colors"
              >
                {l.label}
              </a>
            ))}
          </nav>
          <a
            href="#contact"
            className="hidden md:inline-flex items-center gap-2 font-cond text-[0.78rem] text-foreground group"
          >
            <span className="amber-link">Hire Me</span>
            <span className="text-amber transition-transform group-hover:translate-x-0.5">→</span>
          </a>
          <button
            ref={menuButtonRef}
            onClick={() => {
              setPendingHref(null);
              setReturnToTop(false);
              setOpen((value) => !value);
            }}
            className="md:hidden min-h-11 min-w-11 font-cond text-foreground"
            aria-label="Menu"
            aria-expanded={open}
            aria-controls={open ? "passage-navigation" : undefined}
          >
            {open ? "CLOSE" : "MENU"}
          </button>
        </div>
      </header>
      <AnimatePresence onExitComplete={finishMenuExit}>
        {open && (
          <PassageMenu
            key="passage-navigation"
            links={links}
            onClose={() => setOpen(false)}
            onNavigate={(href) => {
              setPendingHref(href);
              setReturnToTop(false);
              setOpen(false);
            }}
            onReturnToTop={() => {
              setPendingHref(null);
              setReturnToTop(true);
              setOpen(false);
            }}
          />
        )}
      </AnimatePresence>
    </>
  );
}
