"use client";

import { Fragment, useEffect, useRef, type ElementType, type ReactNode } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useReducedMotion } from "@/lib/useReducedMotion";

interface RevealProps {
  children: ReactNode;
  as?: ElementType;
  className?: string;
  /** Divide o texto por palavra e sobe cada uma de y:110% -> 0. */
  splitWords?: boolean;
  delay?: number;
  stagger?: number;
}

/**
 * Reveal padrão da página: split por palavra, y 110% -> 0, stagger .03,
 * power3.out — sempre disparado por ScrollTrigger, nunca no load.
 */
export function Reveal({
  children,
  as: Tag = "div",
  className = "",
  splitWords = false,
  delay = 0,
  stagger = 0.03,
}: RevealProps) {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (reduced) {
      gsap.set(el.querySelectorAll("[data-reveal-word]"), { yPercent: 0, autoAlpha: 1 });
      gsap.set(el, { autoAlpha: 1 });
      return;
    }

    const ctx = gsap.context(() => {
      const words = el.querySelectorAll("[data-reveal-word]");
      const targets = words.length > 0 ? words : [el];
      gsap.set(el, { autoAlpha: 1 });
      gsap.fromTo(
        targets,
        words.length > 0 ? { yPercent: 110 } : { autoAlpha: 0, y: 24 },
        {
          yPercent: words.length > 0 ? 0 : undefined,
          autoAlpha: 1,
          y: words.length > 0 ? undefined : 0,
          duration: 0.95,
          delay,
          stagger,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
        },
      );
    }, el);

    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, [reduced, delay, stagger]);

  if (!splitWords) {
    return (
      <Tag ref={ref} className={className}>
        {children}
      </Tag>
    );
  }

  const text = typeof children === "string" ? children : "";
  const words = text.split(" ");
  return (
    <Tag ref={ref} className={className}>
      {words.map((word, i) => (
        <Fragment key={`${word}-${i}`}>
          <span className="imo-line">
            <span data-reveal-word className="imo-word">
              {word}
            </span>
          </span>
          {i < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </Tag>
  );
}
