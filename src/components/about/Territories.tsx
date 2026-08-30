"use client";

import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { SectionTitle } from "@/components/SectionTitle";
import { Reveal } from "@/components/Reveal";
import { about } from "@/content/imo";

export function Territories() {
  const sectionRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const blocks = section.querySelectorAll<HTMLElement>("[data-territory]");
    const counters = section.querySelectorAll<HTMLElement>("[data-counter]");

    const setFinal = () => {
      counters.forEach((el) => {
        el.textContent = String(el.dataset.value ?? "");
      });
    };

    if (reduced) {
      gsap.set(blocks, { autoAlpha: 1, y: 0 });
      setFinal();
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        blocks,
        { autoAlpha: 0, y: 40 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 1,
          stagger: 0.14,
          ease: "power3.out",
          scrollTrigger: { trigger: section, start: "top 78%", once: true },
        },
      );

      counters.forEach((el) => {
        const target = Number(el.dataset.value ?? 0);
        const box = { n: 0 };
        gsap.to(box, {
          n: target,
          duration: 1.9,
          ease: "power2.out",
          scrollTrigger: { trigger: el, start: "top 92%", once: true },
          onUpdate: () => {
            el.textContent = String(Math.round(box.n));
          },
        });
      });
    }, section);

    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, [reduced]);

  return (
    <section
      ref={sectionRef}
      id="territorios"
      aria-labelledby="territorios-title"
      className="relative w-full bg-bone px-6 py-24 sm:px-10 md:py-32"
    >
      <div className="mx-auto max-w-[1560px]">
        <SectionTitle
          id="territorios-title"
          label={about.label}
          className="text-[clamp(1.4rem,3.6vw,2.4rem)]"
        />
        <Reveal as="p" className="mt-5 max-w-[46ch] text-[13px] leading-[1.65] text-ink-60">
          {about.intro}
        </Reveal>

        <div className="mt-16 grid grid-cols-1 gap-x-10 gap-y-12 md:grid-cols-3">
          {about.blocks.map((block, i) => (
            <article key={block.id} data-territory className="border-t border-ink/12 pt-6">
              <span className="text-[11px] tabular-nums text-ink-60">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-4 text-[clamp(1.5rem,2.6vw,2.1rem)] font-light leading-[1.1] tracking-[-0.02em]">
                {block.title}
              </h3>
              <p className="mt-4 max-w-[34ch] text-[13px] leading-[1.65] text-ink-60">
                {block.body}
              </p>
            </article>
          ))}
        </div>

        {/* Contadores — números placeholder, declarados como tal. */}
        <div className="mt-20 grid grid-cols-1 gap-x-10 gap-y-10 border-t border-ink/12 pt-10 sm:grid-cols-3">
          {about.stats.map((stat) => (
            <div key={stat.id} data-territory>
              <p className="text-[clamp(2.4rem,6vw,4.2rem)] font-light leading-none tracking-[-0.03em] tabular-nums">
                <span data-counter data-value={stat.value}>
                  0
                </span>
                {stat.suffix}
              </p>
              <p className="mt-3 text-[11px] uppercase tracking-[0.14em] text-ink-60">
                {stat.label}
                {stat.placeholder ? (
                  <span className="ml-2 normal-case tracking-normal text-ink-60">
                    (placeholder)
                  </span>
                ) : null}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
