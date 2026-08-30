"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { useIsBoardVertical } from "@/lib/useMediaQuery";
import { SectionTitle } from "@/components/SectionTitle";
import { Reveal } from "@/components/Reveal";
import { serviceBoards } from "@/content/imo";
import { ServiceBoard } from "./ServiceBoard";

export function ServicesSection() {
  const [activeId, setActiveId] = useState(serviceBoards[0]?.id ?? "");
  const stageRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const vertical = useIsBoardVertical();

  const board = serviceBoards.find((b) => b.id === activeId) ?? serviceBoards[0];

  /* --- trocar de prancha: os nós saem e entram em stagger, sem corte seco --- */
  const previous = useRef(activeId);
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || previous.current === activeId) {
      previous.current = activeId;
      return;
    }
    previous.current = activeId;
    if (reduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        stage.querySelectorAll("[data-service-node], li"),
        { autoAlpha: 0, y: 26 },
        { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.08, ease: "power3.out" },
      );
      gsap.fromTo(
        stage.querySelectorAll("svg"),
        { autoAlpha: 0 },
        { autoAlpha: 1, duration: 0.6, ease: "power2.out" },
      );
    }, stage);
    return () => ctx.revert();
  }, [activeId, reduced]);

  if (!board) return null;

  return (
    <section
      id="servicos"
      aria-labelledby="servicos-title"
      className="relative w-full bg-bone-2 px-6 py-24 sm:px-10 md:py-32"
    >
      <div className="mx-auto max-w-[1560px]">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div>
            <SectionTitle
              id="servicos-title"
              label={board.label}
              name={board.name}
              className="text-[clamp(1.5rem,4.4vw,3rem)]"
            />
            <p className="mt-5 max-w-[62ch] text-[11px] uppercase leading-[1.6] tracking-[0.06em] text-ink-60">
              {board.subtitle}
            </p>
          </div>

          {/* Seletor de prancha. */}
          <div role="tablist" aria-label="Pranchas de serviço" className="flex shrink-0 gap-8">
            {serviceBoards.map((b) => {
              const active = b.id === board.id;
              return (
                <button
                  key={b.id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  aria-controls="services-board-panel"
                  id={`tab-${b.id}`}
                  onClick={() => setActiveId(b.id)}
                  data-cursor="hover"
                  className="group relative pb-2 text-left"
                >
                  <span
                    className="imo-node-label block text-[11px] transition-opacity duration-300"
                    style={{ opacity: active ? 1 : 0.62 }}
                  >
                    {b.name}
                  </span>
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-0 h-px w-full origin-left bg-ink transition-transform duration-500 ease-[var(--ease-imo)]"
                    style={{ transform: `scaleX(${active ? 1 : 0})` }}
                  />
                </button>
              );
            })}
          </div>
        </div>

        <Reveal
          as="p"
          className="mt-6 max-w-[52ch] text-[13px] leading-[1.6] text-ink-60"
        >
          {board.note}
        </Reveal>

        <div
          ref={stageRef}
          id="services-board-panel"
          role="tabpanel"
          aria-labelledby={`tab-${board.id}`}
          className="mt-12 md:mt-16"
        >
          <ServiceBoard key={board.id} board={board} isMobile={vertical} />
        </div>
      </div>
    </section>
  );
}
