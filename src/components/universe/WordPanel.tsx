"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { useReducedMotion } from "@/lib/useReducedMotion";
import type { UniverseWord, UniverseWordId } from "@/content/imo";
import { universeWords } from "@/content/imo";

interface WordPanelProps {
  word: UniverseWord | null;
  /** Últimas palavras visitadas, da mais antiga para a mais recente. */
  trail: UniverseWordId[];
  /** Navega para outra palavra sem fechar o painel. */
  onNavigate: (id: UniverseWordId) => void;
  onClose: () => void;
}

/**
 * Painel lateral da palavra selecionada — não é um modal centralizado.
 *
 * As palavras de `CONECTA COM` são botões: clicar troca o conteúdo do painel
 * e o destaque no canvas, encadeadamente. É a caminhada pelo universo — a
 * materialização literal de "conectar os pontos".
 *
 * Abaixo de 900px vira um bottom sheet: como painel lateral ele espremeria
 * o universo a ponto de não sobrar composição.
 */
export function WordPanel({ word, trail, onNavigate, onClose }: WordPanelProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const reduced = useReducedMotion();

  const wasOpen = useRef(false);
  const previousId = useRef<string | null>(null);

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

  /* --- foco só na abertura; navegar entre palavras não rouba o foco --- */
  useEffect(() => {
    if (!word) {
      wasOpen.current = false;
      previousId.current = null;
      return;
    }
    if (!wasOpen.current) {
      wasOpen.current = true;
      closeRef.current?.focus({ preventScroll: true });
    }
  }, [word]);

  /* --- entrada do painel e troca de conteúdo --- */
  useEffect(() => {
    const panel = panelRef.current;
    const body = bodyRef.current;
    if (!panel || !body || !word) return;

    const isSwap = previousId.current !== null && previousId.current !== word.id;
    previousId.current = word.id;

    if (reduced) {
      gsap.set([panel, body], { autoAlpha: 1, x: 0, y: 0 });
      return;
    }

    const ctx = gsap.context(() => {
      if (isSwap) {
        // Troca de palavra: o conteúdo novo entra, sem fechar e reabrir.
        gsap.fromTo(
          body.querySelectorAll("[data-panel-stagger]"),
          { autoAlpha: 0, y: 12 },
          { autoAlpha: 1, y: 0, duration: 0.25, stagger: 0.035, ease: "power2.out" },
        );
      } else {
        gsap.fromTo(
          panel,
          { autoAlpha: 0, x: 34 },
          { autoAlpha: 1, x: 0, duration: 0.6, ease: "power3.out" },
        );
        gsap.fromTo(
          body.querySelectorAll("[data-panel-stagger]"),
          { autoAlpha: 0, y: 16 },
          { autoAlpha: 1, y: 0, duration: 0.55, stagger: 0.06, delay: 0.1 },
        );
      }
    }, panel);
    return () => ctx.revert();
  }, [word, reduced]);

  if (!word) return null;

  // A palavra ativa nunca aparece na própria lista de conexões.
  const neighbours = word.neighbors
    .filter((id) => id !== word.id)
    .map((id) => universeWords.find((w) => w.id === id))
    .filter((w): w is UniverseWord => Boolean(w));

  // Rastro sem a palavra atual, no máximo 4.
  const crumbs = trail.filter((id) => id !== word.id).slice(-4);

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
        className="fixed inset-x-0 bottom-0 z-50 flex h-[60dvh] w-full flex-col justify-between overflow-hidden border-t border-ink/12 bg-bone-2 px-6 py-7 min-[900px]:inset-x-auto min-[900px]:bottom-auto min-[900px]:right-0 min-[900px]:top-0 min-[900px]:h-[100dvh] min-[900px]:max-w-[420px] min-[900px]:border-l min-[900px]:border-t-0 min-[900px]:px-10 min-[900px]:py-12"
      >
        <div ref={bodyRef} className="no-scrollbar min-h-0 flex-1 overflow-y-auto overflow-x-hidden">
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
              aria-label="Fechar"
              data-cursor="hover"
              className="-mr-2 -mt-2 flex h-10 w-10 shrink-0 items-center justify-center text-ink transition-opacity hover:opacity-55"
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

          {/* Rastro de navegação: por onde o usuário passou. */}
          {crumbs.length > 0 ? (
            <nav
              data-panel-stagger
              aria-label="Palavras visitadas"
              className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-1"
            >
              {crumbs.map((id, i) => {
                const w = universeWords.find((x) => x.id === id);
                if (!w) return null;
                return (
                  <span key={`${id}-${i}`} className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onNavigate(id)}
                      data-cursor="hover"
                      className="text-[10px] uppercase tracking-[0.12em] text-ink-60 underline decoration-ink/20 underline-offset-4 transition-colors hover:text-ink hover:decoration-ink"
                    >
                      {w.label}
                    </button>
                    <span aria-hidden="true" className="text-[10px] text-ink-60">
                      ·
                    </span>
                  </span>
                );
              })}
            </nav>
          ) : null}

          <h3
            id="word-panel-title"
            data-panel-stagger
            className="mt-7 text-[clamp(1.7rem,5vw,2.9rem)] font-light leading-[1.02] tracking-[-0.02em] min-[900px]:mt-10"
          >
            {word.label}
          </h3>

          <div data-panel-stagger className="imo-hairline mt-6 min-[900px]:mt-8" />

          <p
            data-panel-stagger
            className="mt-6 max-w-[46ch] text-[0.95rem] leading-[1.65] text-ink-60 min-[900px]:mt-8 min-[900px]:max-w-[34ch]"
          >
            {word.body}
          </p>
        </div>

        {/* Cada conexão é um botão: leva o painel e o canvas para a palavra. */}
        <div data-panel-stagger className="mt-7 shrink-0 min-[900px]:mt-10">
          <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-ink-60">
            Conecta com
          </span>
          <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-1.5 min-[900px]:block min-[900px]:space-y-1.5">
            {neighbours.map((n) => (
              <li key={n.id}>
                <button
                  type="button"
                  onClick={() => onNavigate(n.id)}
                  data-cursor="hover"
                  className="group flex items-center gap-3 text-left text-sm text-ink"
                >
                  <span
                    className="h-[3px] w-[3px] shrink-0 rounded-full bg-ink transition-transform duration-300 group-hover:scale-[2.2]"
                    aria-hidden="true"
                  />
                  <span className="underline decoration-transparent underline-offset-4 transition-colors duration-300 group-hover:decoration-ink">
                    {n.label}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}
