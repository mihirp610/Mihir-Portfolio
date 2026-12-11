import { useEffect } from "react";
import Lenis from "lenis";

export function SmoothScroll() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let lenis: Lenis | undefined;
    let raf: number | undefined;
    const tick = (time: number) => {
      if (!lenis || document.hidden) return;
      lenis.raf(time);
      raf = requestAnimationFrame(tick);
    };
    const stop = () => {
      if (raf !== undefined) cancelAnimationFrame(raf);
      raf = undefined;
      lenis?.destroy();
      lenis = undefined;
    };
    const start = () => {
      if (motionPreference.matches || document.hidden || lenis) return;
      lenis = new Lenis({
        duration: 1.15,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        touchMultiplier: 1.2,
      });
      raf = requestAnimationFrame(tick);
    };
    const onMotionChange = () => {
      if (motionPreference.matches) stop();
      else start();
    };
    const onVisibilityChange = () => {
      if (document.hidden) stop();
      else start();
    };

    start();
    motionPreference.addEventListener("change", onMotionChange);
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      motionPreference.removeEventListener("change", onMotionChange);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      stop();
    };
  }, []);
  return null;
}
