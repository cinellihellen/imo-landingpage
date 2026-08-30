"use client";

import Lenis from "lenis";
import { ScrollTrigger, gsap } from "./gsap";

let instance: Lenis | null = null;

export function getLenis(): Lenis | null {
  return instance;
}

/**
 * Cria o smooth scroll e o casa com o ScrollTrigger:
 * o Lenis vira a fonte de verdade do scroll e o ticker do GSAP conduz o rAF.
 */
export function createLenis(): () => void {
  if (typeof window === "undefined") return () => undefined;

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) return () => undefined;

  const lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1, touchMultiplier: 1.6 });
  instance = lenis;

  lenis.on("scroll", ScrollTrigger.update);

  const tick = (time: number) => lenis.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);

  return () => {
    gsap.ticker.remove(tick);
    lenis.destroy();
    instance = null;
  };
}
