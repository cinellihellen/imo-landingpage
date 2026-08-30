"use client";

import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { SectionTitle } from "@/components/SectionTitle";
import { Reveal } from "@/components/Reveal";
import { projects } from "@/content/imo";

/**
 * Grid editorial assimétrico. Os blocos são placeholders em `--dot` — nunca
 * imagem de banco. Quando as fotos chegarem, basta trocar o conteúdo do
 * `<figure>`: é o único lugar da página onde pode existir cor, e ela fica
 * contida dentro do frame da imagem.
 */
const SPAN: Record<string, string> = {
  tall: "md:col-span-5 md:row-span-2 aspect-[3/4]",
  wide: "md:col-span-7 aspect-[16/10]",
  square: "md:col-span-4 aspect-square",
};

export function ProjectsGrid() {
  const sectionRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const cards = section.querySelectorAll<HTMLElement>("[data-project]");

    if (reduced) {
      gsap.set(cards, { autoAlpha: 1, y: 0 });
      return;
    }

    const ctx = gsap.context(() => {
      cards.forEach((card) => {
        gsap.fromTo(
          card,
          { autoAlpha: 0, y: 46 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 1,
            ease: "power3.out",
            scrollTrigger: { trigger: card, start: "top 88%", once: true },
          },
        );
      });
    }, section);

    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, [reduced]);

  return (
    <section
      ref={sectionRef}
      id="projetos"
      aria-labelledby="projetos-title"
      className="relative w-full bg-bone-2 px-6 py-24 sm:px-10 md:py-32"
    >
      <div className="mx-auto max-w-[1560px]">
        <SectionTitle
          id="projetos-title"
          label={projects.label}
          className="text-[clamp(1.4rem,3.6vw,2.4rem)]"
        />
        <Reveal as="p" className="mt-5 max-w-[46ch] text-[13px] leading-[1.65] text-ink-60">
          {projects.intro}
        </Reveal>

        <ul className="mt-14 grid list-none grid-cols-1 gap-x-6 gap-y-14 p-0 md:grid-cols-12 md:gap-y-20">
          {projects.items.map((item, i) => (
            <li
              key={item.id}
              data-project
              className={`${SPAN[item.span] ?? SPAN.square} ${
                i % 2 === 1 ? "md:mt-16" : ""
              } group relative`}
            >
              <a
                href="#projetos"
                aria-label={`${item.title} — ${item.meta}`}
                data-cursor="hover"
                className="flex h-full w-full flex-col"
                onClick={(e) => e.preventDefault()}
              >
                <figure className="relative m-0 h-full w-full overflow-hidden bg-dot">
                  {/* Revelação por máscara no hover. */}
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 bg-ink/[0.06] transition-[clip-path] duration-[700ms] ease-[var(--ease-imo)] [clip-path:inset(0_0_100%_0)] group-hover:[clip-path:inset(0_0_0_0)] group-focus-within:[clip-path:inset(0_0_0_0)]"
                  />
                  <figcaption className="absolute inset-0 flex items-center justify-center">
                    <span className="text-[10px] uppercase tracking-[0.18em] text-ink/70">
                      {item.placeholder}
                    </span>
                  </figcaption>
                </figure>

                <div className="mt-4 flex items-baseline justify-between gap-4 overflow-hidden">
                  <span className="block translate-y-0 text-[13px] font-medium transition-transform duration-500 ease-[var(--ease-imo)] group-hover:-translate-y-[1px]">
                    {item.title}
                  </span>
                  <span className="shrink-0 text-[11px] text-ink-60">{item.year}</span>
                </div>
                <span className="mt-1 block text-[11px] text-ink-60">{item.meta}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
