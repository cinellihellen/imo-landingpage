"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { getLenis } from "@/lib/lenis";
import { sections } from "@/content/imo";

/**
 * Indicador de progresso: uma linha pontilhada vertical na lateral, com um
 * ponto que desce conforme o scroll e marca as seções. Cada marca é um link
 * real, então serve também de navegação por teclado.
 */
export function ScrollProgress() {
  const railRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLSpanElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const rail = railRef.current;
    const dot = dotRef.current;
    if (!rail || !dot) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const setY = reduce
      ? (v: number) => gsap.set(dot, { y: v })
      : gsap.quickTo(dot, "y", { duration: 0.5, ease: "power3.out" });

    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      setY(p * rail.clientHeight);
    };

    const triggers = sections.map((section, i) =>
      ScrollTrigger.create({
        trigger: `#${section.id}`,
        start: "top 45%",
        end: "bottom 45%",
        onToggle: (self) => {
          if (self.isActive) setActive(i);
        },
      }),
    );

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    onScroll();

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      triggers.forEach((t) => t.kill());
    };
  }, []);

  const goTo = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(el, { offset: 0 });
    else el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <nav
      aria-label="Progresso e seções"
      className="pointer-events-none fixed right-5 top-1/2 z-[80] hidden -translate-y-1/2 lg:block"
    >
      <div ref={railRef} className="relative h-[42vh] w-4">
        {/* trilho pontilhado */}
        <span
          aria-hidden="true"
          className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2"
          style={{
            backgroundImage:
              "repeating-linear-gradient(to bottom, var(--color-ink) 0 1px, transparent 1px 7px)",
            opacity: 0.45,
          }}
        />
        {/* ponto que desce */}
        <span
          ref={dotRef}
          aria-hidden="true"
          className="absolute left-1/2 top-0 h-[7px] w-[7px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-ink"
        />

        <ul className="pointer-events-auto absolute inset-0 m-0 flex list-none flex-col justify-between p-0">
          {sections.map((section, i) => (
            <li key={section.id} className="relative flex justify-center">
              <button
                type="button"
                onClick={() => goTo(section.id)}
                aria-current={active === i ? "true" : undefined}
                data-cursor="hover"
                className="group relative flex h-4 w-4 items-center justify-center"
              >
                <span className="sr-only">{section.label}</span>
                <span
                  aria-hidden="true"
                  className="h-[3px] w-[3px] rounded-full bg-ink transition-transform duration-300"
                  style={{ transform: `scale(${active === i ? 2 : 1})` }}
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-full mr-3 whitespace-nowrap text-[10px] uppercase tracking-[0.14em] text-ink opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
                >
                  {section.label}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
