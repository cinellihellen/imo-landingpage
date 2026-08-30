"use client";

import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { useIsMobile } from "@/lib/useMediaQuery";
import { SectionTitle } from "@/components/SectionTitle";
import { Reveal } from "@/components/Reveal";
import { LogoIMO } from "@/components/LogoIMO";
import { contact } from "@/content/imo";
import { Convergence } from "./Convergence";

export function Contact() {
  const sectionRef = useRef<HTMLElement>(null);
  const ctaRef = useRef<HTMLAnchorElement>(null);
  const reduced = useReducedMotion();
  const isMobile = useIsMobile();

  /* --- botão magnético: segue o cursor num raio curto --- */
  useEffect(() => {
    const cta = ctaRef.current;
    if (!cta || reduced || isMobile) return;

    const label = cta.querySelector<HTMLElement>("[data-cta-label]");
    const RADIUS = 90;
    const setX = gsap.quickTo(cta, "x", { duration: 0.55, ease: "power3.out" });
    const setY = gsap.quickTo(cta, "y", { duration: 0.55, ease: "power3.out" });
    const labelX = label ? gsap.quickTo(label, "x", { duration: 0.7, ease: "power3.out" }) : null;
    const labelY = label ? gsap.quickTo(label, "y", { duration: 0.7, ease: "power3.out" }) : null;

    const onMove = (e: PointerEvent) => {
      const rect = cta.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy);
      const reach = RADIUS + rect.width / 2;

      if (dist < reach) {
        const pull = 1 - dist / reach;
        setX(dx * 0.34 * pull);
        setY(dy * 0.34 * pull);
        labelX?.(dx * 0.14 * pull);
        labelY?.(dy * 0.14 * pull);
      } else {
        setX(0);
        setY(0);
        labelX?.(0);
        labelY?.(0);
      }
    };

    window.addEventListener("pointermove", onMove);
    return () => {
      window.removeEventListener("pointermove", onMove);
      gsap.set([cta, label].filter(Boolean), { x: 0, y: 0 });
    };
  }, [reduced, isMobile]);

  /* --- entrada da seção --- */
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const items = section.querySelectorAll<HTMLElement>("[data-contact-item]");

    if (reduced) {
      gsap.set(items, { autoAlpha: 1, y: 0 });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        items,
        { autoAlpha: 0, y: 26 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.9,
          stagger: 0.08,
          ease: "power3.out",
          scrollTrigger: { trigger: section, start: "top 74%", once: true },
        },
      );
    }, section);

    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, [reduced]);

  return (
    <footer
      ref={sectionRef}
      id="contato"
      aria-labelledby="contato-title"
      className="relative w-full overflow-hidden bg-bone"
    >
      {/* Fecha o ciclo aberto no hero: as partículas convergem para dentro do anel. */}
      <div className="relative flex min-h-[70svh] items-center justify-center px-6 py-28 sm:px-10">
        <Convergence />

        <div className="relative z-10 flex flex-col items-center text-center">
          <LogoIMO
            title="IMO"
            className="h-[clamp(72px,9vw,128px)] w-auto text-ink"
            data-contact-item
          />

          <Reveal
            as="h2"
            splitWords
            className="mt-12 max-w-[18ch] text-[clamp(1.9rem,5.4vw,4rem)] font-light leading-[1.06] tracking-[-0.025em]"
          >
            {contact.headline}
          </Reveal>

          <p
            data-contact-item
            className="mt-7 max-w-[46ch] text-[13px] leading-[1.65] text-ink-60"
          >
            {contact.body}
          </p>

          <a
            ref={ctaRef}
            href={contact.cta.href}
            data-contact-item
            data-cursor="hover"
            className="group relative mt-14 inline-flex h-[152px] w-[152px] items-center justify-center rounded-full"
          >
            <svg viewBox="0 0 152 152" className="absolute inset-0 h-full w-full" aria-hidden="true">
              <circle
                cx="76"
                cy="76"
                r="75"
                fill="none"
                stroke="var(--color-ink)"
                strokeWidth="1.2"
                strokeLinecap="round"
                strokeDasharray="1 6"
              />
            </svg>
            <span
              data-cta-label
              className="imo-node-label relative z-10 text-[10.5px] leading-[1.4]"
            >
              {contact.cta.label}
            </span>
          </a>
        </div>
      </div>

      {/* Rodapé: contato · logo animada · frase da cliente. */}
      <div className="relative border-t border-ink/12 px-6 py-14 sm:px-10">
        <div className="mx-auto grid max-w-[1560px] grid-cols-1 items-start gap-12 md:grid-cols-[auto_1fr_auto] md:gap-16">
          {/* Coluna 1 — contato, com o Instagram junto. */}
          <div data-contact-item>
            <SectionTitle
              id="contato-title"
              as="h3"
              label={contact.label}
              className="text-[11px] tracking-[0.18em] text-ink-60"
            />
            <ul className="mt-6 list-none space-y-2 p-0">
              {contact.fields.map((field) => (
                <li key={field.id} className="flex gap-4 text-[13px]">
                  <span className="w-[70px] shrink-0 text-ink-60">{field.label}</span>
                  {field.href ? (
                    <a
                      href={field.href}
                      data-cursor="hover"
                      className="text-ink underline decoration-ink/25 underline-offset-4 transition-colors hover:decoration-ink"
                    >
                      {field.value}
                    </a>
                  ) : (
                    <span className="text-ink">{field.value}</span>
                  )}
                </li>
              ))}
              <li className="flex gap-4 text-[13px]">
                <span className="w-[70px] shrink-0 text-ink-60">
                  {contact.instagram.label}
                </span>
                <a
                  href={contact.instagram.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="hover"
                  className="text-ink underline decoration-ink/25 underline-offset-4 transition-colors hover:decoration-ink"
                >
                  {contact.instagram.handle}
                </a>
              </li>
            </ul>
          </div>

          {/*
           * Coluna 2 — a marca animada. Os pontos percorrem o traçado do M e
           * somem no miolo do O; I e O ficam parados. O contraste entre fixo e
           * móvel é a mesma linguagem do vídeo original.
           */}
          <div data-contact-item className="flex justify-center py-2 md:py-0">
            <LogoIMO
              animate="trail"
              redrawOnHover
              cycle={6}
              title="IMO"
              className="h-[clamp(96px,13vw,168px)] w-auto text-ink"
            />
          </div>

          {/* Coluna 3 — a frase da cliente e a assinatura. */}
          <div data-contact-item className="md:text-right">
            <p className="max-w-[46em] text-[13.5px] leading-[1.7] text-ink-60 md:ml-auto">
              {contact.statement}
            </p>
            <p className="mt-5 text-[13px] text-ink">
              <strong className="font-bold">{contact.signature.name}</strong>{" "}
              <span className="text-ink-60">{contact.signature.rest}</span>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
