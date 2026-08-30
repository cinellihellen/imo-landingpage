"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { useReducedMotion } from "@/lib/useReducedMotion";
import type { UniverseWord } from "@/content/imo";
import { universeWords } from "@/content/imo";

interface WordPanelProps {
  word: UniverseWord | null;
  onClose: () => void;
}

/**
 * Painel lateral da palavra selecionada — não é um modal centralizado.
 * Fecha com Esc, clique fora ou botão. O foco fica preso enquanto aberto.
 */
export function WordPanel({ word, onClose }: WordPanelProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (!word) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [word, onClose]);

  useEffect(() => {
    if (!word) return;
    closeRef.current?.focus({ preventScroll: true });
  }, [word]);

  useEffect(() => {
    const el = panelRef.current;
    if (!el || !word) return;
    if (reduced) {
      gsap.set(el, { autoAlpha: 1, x: 0 });
      return;
    }
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { autoAlpha: 0, x: 34 },
        { autoAlpha: 1, x: 0, duration: 0.6, ease: "power3.out" },
      );
      gsap.fromTo(
        el.querySelectorAll("[data-panel-stagger]"),
        { autoAlpha: 0, y: 16 },
        { autoAlpha: 1, y: 0, duration: 0.55, stagger: 0.06, delay: 0.1 },
      );
    }, el);
    return () => ctx.revert();
  }, [word, reduced]);

  if (!word) return null;

  const neighbours = word.neighbors
    .map((id) => universeWords.find((w) => w.id === id))
    .filter((w): w is UniverseWord => Boolean(w));

  return (
    <>
      {/* Clique fora fecha. Não é um overlay escuro — o universo continua visível. */}
      <div
        className="fixed inset-0 z-40"
        onClick={onClose}
        aria-hidden="true"
        data-cursor="close"
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="false"
        aria-labelledby="word-panel-title"
        className="fixed right-0 top-0 z-50 flex h-[100dvh] w-full max-w-[420px] flex-col justify-between border-l border-ink/12 bg-bone-2 px-6 py-8 sm:px-10 sm:py-12"
      >
        <div>
          <div className="flex items-start justify-between gap-6">
            <span
              data-panel-stagger
              className="text-[10px] font-medium uppercase tracking-[0.18em] text-ink-60"
            >
              Universo IMO
            </span>
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label="Fechar painel"
              data-cursor="hover"
              className="-mr-2 -mt-2 flex h-10 w-10 items-center justify-center text-ink transition-opacity hover:opacity-55"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
                <path
                  d="M4 4 L20 20 M20 4 L4 20"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  fill="none"
                />
              </svg>
            </button>
          </div>

          <h3
            id="word-panel-title"
            data-panel-stagger
            className="mt-10 text-[clamp(2rem,5vw,2.9rem)] font-light leading-[1.02] tracking-[-0.02em]"
          >
            {word.label}
          </h3>

          <div data-panel-stagger className="imo-hairline mt-8" />

          <p
            data-panel-stagger
            className="mt-8 max-w-[34ch] text-[0.95rem] leading-[1.65] text-ink-60"
          >
            {word.body}
          </p>
        </div>

        <div data-panel-stagger className="mt-10">
          <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-ink-60">
            Conecta com
          </span>
          <ul className="mt-4 space-y-1.5">
            {neighbours.map((n) => (
              <li key={n.id} className="flex items-center gap-3 text-sm text-ink">
                <span className="h-[3px] w-[3px] shrink-0 rounded-full bg-ink" aria-hidden="true" />
                {n.label}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}
