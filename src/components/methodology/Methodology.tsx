"use client";

import { useEffect, useId, useRef } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { useIsMobile } from "@/lib/useMediaQuery";
import { SectionTitle } from "@/components/SectionTitle";
import { Reveal } from "@/components/Reveal";
import { methodology } from "@/content/imo";
import { DIAGRAM, MethodDiagram, useDiscoverDots } from "./MethodPath";
import { MethodDiagramVertical, VDIAGRAM, useVerticalDots } from "./MethodVertical";

const num = (v: string | undefined): number => Number(v ?? 0);

const titles = {
  discover: "DISCOVER",
  define: "DEFINE",
  create: "CREATE",
  validate: "VALIDATE",
  implement: "IMPLEMENT",
} as const;

const captions = { discover: "Insights", ideas: "Ideas", solutions: "Solutions" } as const;

export function Methodology() {
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const isMobile = useIsMobile();
  const dots = useDiscoverDots();
  const vDots = useVerticalDots();
  const uid = useId().replace(/:/g, "");

  useEffect(() => {
    const section = sectionRef.current;
    const pin = pinRef.current;
    const track = trackRef.current;
    if (!section || !pin || !track) return;

    const q = <T extends Element>(sel: string) => track.querySelectorAll<T>(sel);
    const dotEls = q<SVGCircleElement>("[data-dot]");
    const clip = track.querySelector<SVGRectElement>("[data-reveal-clip]");
    const gateDefine = track.querySelector<SVGGElement>('[data-gate="define"]');
    const gateValidate = track.querySelector<SVGGElement>('[data-gate="validate"]');
    const ghosts = track.querySelector<SVGGElement>("[data-ghost-loops]");
    const solid = track.querySelector<SVGUseElement>("[data-solid-line]");
    const flanks = track.querySelector<SVGGElement>("[data-flanks]");
    const stages = q<SVGTextElement>("[data-stage]");
    const caps = q<SVGTextElement>("[data-caption]");

    /** Estado final: tudo no lugar, nada em movimento. */
    const settle = () => {
      dotEls.forEach((dot) => {
        gsap.set(dot, { attr: { cx: num(dot.dataset.x), cy: num(dot.dataset.y) } });
      });
      if (clip) {
        gsap.set(clip, isMobile ? { attr: { height: VDIAGRAM.h } } : { attr: { width: DIAGRAM.w } });
      }
      gsap.set([gateDefine, gateValidate, ghosts, solid, flanks], { autoAlpha: 1 });
      gsap.set([...stages, ...caps], { autoAlpha: 1, y: 0 });
    };

    if (reduced) {
      settle();
      return;
    }

    const ctx = gsap.context(() => {
      // Curso horizontal: o quanto o diagrama excede a viewport.
      const travel = () => Math.max(0, track.scrollWidth - pin.clientWidth);

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          // O comprimento do pin acompanha o curso horizontal — em telas
          // largas, onde não há curso, ainda sobra scroll para as animações.
          end: () => `+=${Math.max(1400, travel() + 1100)}`,
          pin: pin,
          scrub: 0.6,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      if (!isMobile) {
        tl.to(track, { x: () => -travel(), ease: "none", duration: 1 }, 0);
      }

      // 1. DISCOVER — os pontos convergem para o ponto que dá início à linha.
      dotEls.forEach((dot, i) => {
        tl.fromTo(
          dot,
          { attr: { cx: num(dot.dataset.x0), cy: num(dot.dataset.y0) } },
          {
            attr: { cx: num(dot.dataset.x), cy: num(dot.dataset.y) },
            ease: "power2.inOut",
            duration: 0.22,
          },
          (i / dotEls.length) * 0.06,
        );
      });
      tl.fromTo(stages[0] ?? {}, { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.1 }, 0);
      tl.fromTo(caps[0] ?? {}, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.1 }, 0.05);

      // 2. DEFINE — o portão entra com um "clique" seco de opacidade.
      tl.fromTo(gateDefine, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.02, ease: "none" }, 0.26);

      // 3. A linha se desenha e o laço do Create aparece.
      if (clip) {
        // No eixo vertical o recorte cresce em altura; no horizontal, em largura.
        tl.fromTo(
          clip,
          isMobile
            ? { attr: { height: VDIAGRAM.converge.y } }
            : { attr: { width: DIAGRAM.converge.x } },
          isMobile
            ? { attr: { height: VDIAGRAM.h }, ease: "none", duration: 0.62 }
            : { attr: { width: DIAGRAM.w }, ease: "none", duration: 0.62 },
          0.26,
        );
      }
      tl.fromTo(ghosts, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.12 }, 0.4);
      tl.fromTo(stages[1] ?? {}, { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.1 }, 0.36);
      tl.fromTo(caps[1] ?? {}, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.1 }, 0.42);

      // 4. VALIDATE — segundo portão.
      tl.fromTo(gateValidate, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.02, ease: "none" }, 0.66);

      // 5. IMPLEMENT — as curvas se abrem e o traço passa de tracejado a sólido.
      tl.fromTo(flanks, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.16 }, 0.7);
      tl.fromTo(solid, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.18 }, 0.74);
      tl.fromTo(stages[2] ?? {}, { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.1 }, 0.76);
      tl.fromTo(caps[2] ?? {}, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.1 }, 0.82);

      // O laço pulsa em loop enquanto a seção está pinada.
      if (ghosts) {
        gsap.to(ghosts.children, {
          opacity: 0.06,
          duration: 1.9,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
          stagger: 0.35,
        });
      }
    }, section);

    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, [reduced, isMobile]);

  return (
    <section
      ref={sectionRef}
      id="metodologia"
      aria-labelledby="metodologia-title"
      className="relative w-full bg-bone"
    >
      <div ref={pinRef} className="relative flex h-[100svh] min-h-[560px] flex-col overflow-hidden">
        <div className="shrink-0 px-6 pt-20 sm:px-10 md:pt-24">
          <SectionTitle
            id="metodologia-title"
            label={methodology.label}
            className="text-[clamp(1.4rem,3.6vw,2.4rem)]"
          />
          <Reveal as="p" className="mt-5 max-w-[56ch] text-[13px] leading-[1.65] text-ink-60">
            {methodology.intro}
          </Reveal>
        </div>

        {/*
         * Faixa do scrollytelling. Em telas estreitas o diagrama é escalado
         * para caber inteiro, e o pin conduz só as animações — sem forçar um
         * scroll horizontal minúsculo.
         */}
        <div className="relative flex flex-1 items-center justify-center overflow-hidden">
          {/*
           * O respiro na entrada e na saída garante curso horizontal em
           * qualquer viewport: o diagrama entra pela direita e sai pela
           * esquerda, em vez de simplesmente caber e não andar.
           */}
          <div
            ref={trackRef}
            className="will-change-transform"
            style={{ paddingInline: isMobile ? "0" : "10vw 16vw" }}
          >
            {isMobile ? (
              <MethodDiagramVertical
                uid={uid}
                dots={vDots}
                titles={titles}
                captions={captions}
                className="block h-[calc(100svh-260px)] w-auto max-w-none"
              />
            ) : (
              <MethodDiagram
                uid={uid}
                dots={dots}
                titles={titles}
                captions={captions}
                className="block h-[clamp(280px,54svh,560px)] w-auto max-w-none"
              />
            )}
          </div>
        </div>

        <div className="shrink-0 px-6 pb-10 sm:px-10">
          <p className="text-[11px] italic text-ink-60">{methodology.footnote}</p>
        </div>
      </div>

      {/* As etapas em texto — o diagrama é decorativo, o conteúdo vive aqui. */}
      <div className="mx-auto max-w-[1560px] px-6 pb-24 sm:px-10 md:pb-32">
        <ol className="grid list-none grid-cols-1 gap-x-10 gap-y-10 p-0 sm:grid-cols-2 lg:grid-cols-5">
          {methodology.stages.map((stage) => (
            <li key={stage.id}>
              <Reveal className="border-t border-ink/12 pt-4">
                <span className="imo-node-label block text-[11px]">
                  {stage.title}
                  {stage.kind === "gate" ? (
                    <span className="ml-2 font-light normal-case tracking-normal text-ink-60">
                      portão
                    </span>
                  ) : null}
                </span>
                {stage.caption ? (
                  <span className="mt-1 block text-[11px] italic text-ink-60">{stage.caption}</span>
                ) : null}
                <p className="mt-3 text-[13px] leading-[1.6] text-ink-60">{stage.body}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
