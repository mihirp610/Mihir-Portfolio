import { useCallback, useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

const CHARSET = "!<>-_\\/[]{}—=+*^?#________";

type TextScrambleProps = {
  defaultText: string;
  phrases: string[];
  className?: string;
  style?: CSSProperties;
  frameMs?: number;
  holdMs?: number;
};

function scrambleFrame(from: string, to: string, progress: number): string {
  const targetLen = Math.max(from.length, to.length);
  const paddedTo = to.padEnd(targetLen);
  let out = "";

  for (let i = 0; i < targetLen; i++) {
    const targetChar = paddedTo[i];
    if (targetChar === " ") {
      out += " ";
      continue;
    }
    if (i < progress) {
      out += targetChar;
    } else {
      out += CHARSET[Math.floor(Math.random() * CHARSET.length)];
    }
  }

  return out.replace(/\s+$/, "");
}

export function TextScramble({
  defaultText,
  phrases,
  className,
  style,
  frameMs = 32,
  holdMs = 2400,
}: TextScrambleProps) {
  const [display, setDisplay] = useState(defaultText);
  const displayRef = useRef(defaultText);
  const hoveredRef = useRef(false);
  const pointerInsideRef = useRef(false);
  const focusWithinRef = useRef(false);
  const rafRef = useRef(0);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const phraseIndexRef = useRef(0);
  const reduceMotion = useReducedMotion();

  const setDisplayBoth = useCallback((text: string) => {
    displayRef.current = text;
    setDisplay(text);
  }, []);

  const cancelAnim = useCallback(() => {
    cancelAnimationFrame(rafRef.current);
    clearTimeout(timeoutRef.current);
  }, []);

  const runScramble = useCallback(
    (from: string, to: string, onDone: () => void) => {
      cancelAnimationFrame(rafRef.current);
      const maxLen = Math.max(from.length, to.length);
      const totalSteps = maxLen + 10;
      const start = performance.now();

      const tick = (now: number) => {
        const elapsed = now - start;
        const progress = Math.min(totalSteps, Math.floor((elapsed / frameMs) * 1.15));
        const frame = scrambleFrame(from, to, progress);
        setDisplayBoth(frame);

        if (progress < totalSteps) {
          rafRef.current = requestAnimationFrame(tick);
        } else {
          setDisplayBoth(to);
          onDone();
        }
      };

      rafRef.current = requestAnimationFrame(tick);
    },
    [frameMs, setDisplayBoth],
  );

  const scheduleNextPhrase = useCallback(() => {
    if (!hoveredRef.current || phrases.length === 0) return;

    const idx = phraseIndexRef.current % phrases.length;
    const next = phrases[idx];
    phraseIndexRef.current += 1;

    const from = displayRef.current;
    runScramble(from, next, () => {
      if (!hoveredRef.current) return;
      timeoutRef.current = setTimeout(scheduleNextPhrase, holdMs);
    });
  }, [phrases, holdMs, runScramble]);

  const activate = () => {
    if (hoveredRef.current) return;
    hoveredRef.current = true;
    phraseIndexRef.current = 0;
    cancelAnim();
    const firstPhrase = phrases[0] ?? defaultText;
    if (reduceMotion) {
      setDisplayBoth(firstPhrase);
      phraseIndexRef.current = 1;
      return;
    }

    runScramble(displayRef.current, firstPhrase, () => {
      if (!hoveredRef.current) return;
      phraseIndexRef.current = 1;
      timeoutRef.current = setTimeout(scheduleNextPhrase, holdMs);
    });
  };

  const deactivate = () => {
    if (pointerInsideRef.current || focusWithinRef.current || !hoveredRef.current) return;
    hoveredRef.current = false;
    cancelAnim();
    if (reduceMotion) {
      setDisplayBoth(defaultText);
      return;
    }
    const from = displayRef.current;
    runScramble(from, defaultText, () => {});
  };

  const advanceRole = () => {
    if (phrases.length === 0) return;
    hoveredRef.current = true;
    cancelAnim();
    const next = phrases[phraseIndexRef.current % phrases.length];
    phraseIndexRef.current += 1;
    if (reduceMotion) {
      setDisplayBoth(next);
      return;
    }

    runScramble(displayRef.current, next, () => {
      if (hoveredRef.current) {
        timeoutRef.current = setTimeout(scheduleNextPhrase, holdMs);
      }
    });
  };

  const handleMouseEnter = () => {
    pointerInsideRef.current = true;
    activate();
  };
  const handleMouseLeave = () => {
    pointerInsideRef.current = false;
    deactivate();
  };
  const handleFocus = () => {
    focusWithinRef.current = true;
    activate();
  };
  const handleBlur = () => {
    focusWithinRef.current = false;
    deactivate();
  };

  useEffect(() => {
    if (!reduceMotion || !hoveredRef.current) return;
    cancelAnim();
    const firstPhrase = phrases[0] ?? defaultText;
    displayRef.current = firstPhrase;
    setDisplay(firstPhrase);
    phraseIndexRef.current = 1;
  }, [cancelAnim, defaultText, phrases, reduceMotion]);

  useEffect(() => () => cancelAnim(), [cancelAnim]);

  return (
    <button
      type="button"
      tabIndex={0}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onFocus={handleFocus}
      onBlur={handleBlur}
      onClick={advanceRole}
      aria-label={`${defaultText}. Focus or activate to explore: ${phrases.join(", ")}.`}
      className={`inline-block cursor-pointer outline-none focus-visible:ring-1 focus-visible:ring-amber/50 focus-visible:ring-offset-4 focus-visible:ring-offset-background ${className ?? ""}`}
      style={{
        appearance: "none",
        background: "none",
        border: 0,
        padding: 0,
        color: "inherit",
        font: "inherit",
        ...style,
      }}
    >
      <span aria-hidden className="inline-block">
        {display}
      </span>
    </button>
  );
}
