"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";

/**
 * Cursor customizado: um anel pequeno que cresce e vira ponto sólido sobre
 * elementos interativos. Só entra em ponteiro fino — em toque, nada muda.
 */
export function Cursor() {
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ring = ringRef.current;
    if (!ring) return;

    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!fine.matches || reduce.matches) return;

    document.documentElement.classList.add("has-custom-cursor");

    const setX = gsap.quickTo(ring, "x", { duration: 0.32, ease: "power3.out" });
    const setY = gsap.quickTo(ring, "y", { duration: 0.32, ease: "power3.out" });
    let shown = false;

    const isInteractive = (el: EventTarget | null): boolean => {
      if (!(el instanceof Element)) return false;
      return Boolean(
        el.closest('a, button, [role="tab"], [data-cursor="hover"], input, textarea, select'),
      );
    };

    const onMove = (e: PointerEvent) => {
      if (!shown) {
        shown = true;
        gsap.to(ring, { autoAlpha: 1, duration: 0.3 });
      }
      setX(e.clientX);
      setY(e.clientY);

      const active = isInteractive(e.target);
      gsap.to(ring, {
        width: active ? 8 : 26,
        height: active ? 8 : 26,
        backgroundColor: active ? "var(--color-ink)" : "transparent",
        borderColor: active ? "transparent" : "var(--color-ink)",
        duration: 0.35,
        ease: "power3.out",
      });
    };

    const onLeave = () => {
      shown = false;
      gsap.to(ring, { autoAlpha: 0, duration: 0.25 });
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);

    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      document.documentElement.classList.remove("has-custom-cursor");
    };
  }, []);

  return (
    <div
      ref={ringRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[95] h-[26px] w-[26px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-ink opacity-0 mix-blend-normal"
      style={{ willChange: "transform" }}
    />
  );
}
