import { motion, useReducedMotion } from "framer-motion";
import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type TouchEvent,
  type WheelEvent,
} from "react";

export type PassageMenuLink = {
  label: string;
  href: string;
  kicker: string;
  detail: string;
};

type PassageMenuProps = {
  links: PassageMenuLink[];
  onClose: () => void;
  onNavigate: (href: string) => void;
  onReturnToTop: () => void;
};

export function PassageMenu({ links, onClose, onNavigate, onReturnToTop }: PassageMenuProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const reducedMotion = useReducedMotion() ?? false;
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const touchStartY = useRef<number | null>(null);
  const lastWheelTime = useRef(0);

  const move = (step: number) => {
    const nextIndex = activeIndex + step;
    if (nextIndex < 0) return;
    if (nextIndex >= links.length) {
      onReturnToTop();
      return;
    }

    setDirection(step);
    setActiveIndex(nextIndex);
  };

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const previousRootOverflow = document.documentElement.style.overflow;
    const menu = dialogRef.current;
    const preventWheelScroll = (event: globalThis.WheelEvent) => {
      if (event.cancelable) event.preventDefault();
    };

    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    menu?.addEventListener("wheel", preventWheelScroll, { passive: false });
    closeButtonRef.current?.focus();

    return () => {
      menu?.removeEventListener("wheel", preventWheelScroll);
      document.body.style.overflow = previousOverflow;
      document.documentElement.style.overflow = previousRootOverflow;
    };
  }, []);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      onClose();
      return;
    }

    if (event.key === "ArrowDown" || event.key === "PageDown" || event.key === " ") {
      event.preventDefault();
      move(1);
      return;
    }

    if (event.key === "ArrowUp" || event.key === "PageUp") {
      event.preventDefault();
      move(-1);
      return;
    }

    if (event.key === "Tab") {
      const focusable = Array.from(
        dialogRef.current?.querySelectorAll<HTMLElement>("button:not([disabled]), a[href]") ?? [],
      );
      const first = focusable[0];
      const last = focusable.at(-1);
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    }
  };

  const handleWheel = (event: WheelEvent<HTMLDivElement>) => {
    event.stopPropagation();
    if (Math.abs(event.deltaY) < 20) return;

    const now = performance.now();
    const wheelCooldown = reducedMotion ? 0 : 620;
    if (now - lastWheelTime.current < wheelCooldown) return;

    lastWheelTime.current = now;
    move(Math.sign(event.deltaY));
  };

  const handleTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    touchStartY.current = event.touches[0]?.clientY ?? null;
  };

  const handleTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    const startY = touchStartY.current;
    const endY = event.changedTouches[0]?.clientY;
    touchStartY.current = null;
    if (startY === null || endY === undefined || Math.abs(startY - endY) < 42) return;
    move(startY > endY ? 1 : -1);
  };

  const activeLink = links[activeIndex];
  const transitionDuration = reducedMotion ? 0.01 : 0.48;

  return (
    <motion.div
      ref={dialogRef}
      id="passage-navigation"
      className="passage-menu"
      role="dialog"
      aria-modal="true"
      aria-label="Portfolio navigation"
      data-lenis-prevent
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: transitionDuration }}
      onKeyDown={handleKeyDown}
      onWheel={handleWheel}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className="passage-menu__ambient" aria-hidden="true" />
      <div className="passage-menu__topline">
        <span className="font-cond text-[0.65rem] text-amber">Mihir Prajapati</span>
        <button
          ref={closeButtonRef}
          type="button"
          className="passage-menu__close font-cond"
          onClick={onClose}
        >
          Close <span aria-hidden="true">×</span>
        </button>
      </div>

      <div className="passage-menu__stage">
        <span className="passage-menu__ghost-number" aria-hidden="true">
          {String(activeIndex + 1).padStart(2, "0")}
        </span>
        <div className="passage-menu__passage">
          <div className="passage-menu__live sr-only" aria-live="polite">
            Menu option {activeIndex + 1} of {links.length}: {activeLink.label}
          </div>
          <motion.div
            key={activeIndex}
            className="passage-menu__copy"
            initial={{ opacity: 0, y: direction > 0 ? 28 : -28, filter: "blur(12px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: direction > 0 ? -28 : 28, filter: "blur(12px)" }}
            transition={{ duration: transitionDuration, ease: [0.2, 0.7, 0.2, 1] }}
          >
            <span className="passage-menu__kicker font-cond">{activeLink.kicker}</span>
            <a
              className="passage-menu__link"
              href={activeLink.href}
              onClick={(event) => {
                event.preventDefault();
                onNavigate(activeLink.href);
              }}
            >
              <span className="passage-menu__index font-cond">
                {String(activeIndex + 1).padStart(2, "0")}
              </span>
              <h2 id="passage-menu-title" className="font-display">
                {activeLink.label}
              </h2>
              <span className="passage-menu__arrow text-amber" aria-hidden="true">
                ↗
              </span>
            </a>
            <p className="passage-menu__detail">{activeLink.detail}</p>
          </motion.div>
        </div>
      </div>

      <div className="passage-menu__footer">
        <span className="font-cond">
          {String(activeIndex + 1).padStart(2, "0")} / {String(links.length).padStart(2, "0")}
        </span>
        <div className="passage-menu__progress" aria-hidden="true">
          <motion.div
            initial={false}
            animate={{ scaleX: (activeIndex + 1) / links.length }}
            transition={{ duration: transitionDuration }}
          />
        </div>
        <span className="font-cond">Scroll or use ↑ ↓</span>
      </div>
    </motion.div>
  );
}
