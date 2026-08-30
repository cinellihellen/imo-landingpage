"use client";

import { useEffect, useRef, type CSSProperties, type Ref, type SVGProps } from "react";
import { gsap } from "@/lib/gsap";
import { useReducedMotion } from "@/lib/useReducedMotion";

/**
 * Marca IMO — **I + M + O**. Componente único, usado no preloader, no hero,
 * na seção de contato e no footer.
 *
 * O achado da marca: o **M é inteiramente pontilhado** (por isso passa
 * despercebido) e **a sua última perna vira o miolo do O**. A primeira
 * diagonal cruza a barra do I por volta de y=38 — é intencional.
 *
 * Geometria medida na marca do canto inferior direito da prancha
 * SERVIÇOS_ ARQUITETURA & DESIGN. A cliente ainda não enviou o vetorial.
 */

export const LOGO_VIEWBOX = "28 10 74 84";

/** I — barra vertical sólida, cantos retos. */
const BAR = { x: 42.5, y: 13.5, w: 7, h: 38.5 } as const;

/** O — anel de traço grosso e o miolo. */
const RING = { cx: 78, cy: 70, r: 18.04, stroke: 7.92 } as const;
const CORE_R = 3;

/**
 * M — uma única polilinha: base da haste esquerda, sobe, desce a diagonal
 * até o vértice, sobe a segunda diagonal, e desce a haste direita até
 * terminar exatamente no miolo do O.
 *
 * A ordem dos pontos é também a ordem do percurso animado no footer.
 */
export const M_POINTS: ReadonlyArray<readonly [number, number]> = [
  [31, 66], // base da haste esquerda
  [31, 26], // topo da haste esquerda
  [54.5, 50], // vértice do meio
  [78, 26], // topo da haste direita
  [78, 70], // miolo do O
];

/** Os 4 vértices do M ganham ponto-âncora sólido; o 5º é o miolo do O. */
const ANCHORS = M_POINTS.slice(0, 4);

/** Período do pontilhado do vocabulário gráfico (`stroke-dasharray: 1 6`). */
const DOT_STEP = 7;
const DOT_R = 0.55;

/* ------------------------------------------------------------------ */
/* Geometria da polilinha do M                                        */
/* ------------------------------------------------------------------ */

const SEGMENTS = M_POINTS.slice(0, -1).map((from, i) => {
  const to = M_POINTS[i + 1]!;
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  return { from, to, dx, dy, len: Math.hypot(dx, dy) };
});

export const M_LENGTH = SEGMENTS.reduce((sum, s) => sum + s.len, 0);

/** Ponto a `dist` unidades do início do percurso do M. */
export function pointOnM(dist: number): { x: number; y: number } {
  let d = Math.max(0, Math.min(M_LENGTH, dist));
  for (const seg of SEGMENTS) {
    if (d <= seg.len) {
      const t = seg.len === 0 ? 0 : d / seg.len;
      return { x: seg.from[0] + seg.dx * t, y: seg.from[1] + seg.dy * t };
    }
    d -= seg.len;
  }
  const last = M_POINTS[M_POINTS.length - 1]!;
  return { x: last[0], y: last[1] };
}

/**
 * Os pontos do M, gerados por comprimento de arco — determinístico, então
 * servidor e cliente produzem exatamente o mesmo SVG.
 */
const M_DOTS = Array.from({ length: Math.floor(M_LENGTH / DOT_STEP) + 1 }, (_, i) => {
  const p = pointOnM(i * DOT_STEP);
  return { x: Math.round(p.x * 100) / 100, y: Math.round(p.y * 100) / 100 };
});

/** Comprimento do anel — o preloader usa para o `stroke-dashoffset`. */
export const RING_CIRCUMFERENCE = 2 * Math.PI * RING.r;

/** Centro e raio externo do anel, em coordenadas do viewBox. */
export const RING_CENTER = { x: RING.cx, y: RING.cy, r: RING.r + RING.stroke / 2 } as const;

/* ------------------------------------------------------------------ */

export interface LogoIMOProps extends Omit<SVGProps<SVGSVGElement>, "ref"> {
  /**
   * `trail` faz um cardume percorrer o traçado do M em loop, terminando no
   * miolo do O — usado no footer. `none` deixa a marca parada.
   */
  animate?: "none" | "trail";
  /** Duração do ciclo do percurso, em segundos. */
  cycle?: number;
  /** Redesenha o M do zero quando o ponteiro entra (footer). */
  redrawOnHover?: boolean;
  /** Refs para o preloader conduzir cada parte da marca. */
  barRef?: Ref<SVGRectElement>;
  ringRef?: Ref<SVGCircleElement>;
  coreRef?: Ref<SVGCircleElement>;
  mRef?: Ref<SVGGElement>;
  title?: string;
}

const COMET = 6;

export function LogoIMO({
  animate = "none",
  cycle = 6,
  redrawOnHover = false,
  barRef,
  ringRef,
  coreRef,
  mRef,
  title,
  ...rest
}: LogoIMOProps) {
  const rootRef = useRef<SVGSVGElement>(null);
  const reduced = useReducedMotion();

  /* --- o cardume percorre o M e some no miolo do O --- */
  useEffect(() => {
    const root = rootRef.current;
    if (!root || animate !== "trail" || reduced) return;

    const comet = [...root.querySelectorAll<SVGCircleElement>("[data-comet]")];
    const core = root.querySelector<SVGCircleElement>("[data-core]");
    const dots = [...root.querySelectorAll<SVGCircleElement>("[data-m-dot]")];
    if (comet.length === 0) return;

    const state = { head: 0 };

    const place = () => {
      comet.forEach((dot, i) => {
        // O rastro tem espaçamento e escala decrescentes, como no hero.
        const d = state.head - i * (DOT_STEP * 1.15);
        if (d < 0 || d > M_LENGTH) {
          dot.setAttribute("opacity", "0");
          return;
        }
        const p = pointOnM(d);
        dot.setAttribute("cx", String(p.x));
        dot.setAttribute("cy", String(p.y));
        dot.setAttribute("r", String(2.1 * (1 - i / COMET) + 0.5));
        // some ao entrar no miolo do O
        const fade = Math.min(1, (M_LENGTH - d) / 9);
        dot.setAttribute("opacity", String((1 - i / (COMET + 1)) * fade));
      });
    };

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.35 });
      tl.fromTo(
        state,
        { head: 0 },
        {
          head: M_LENGTH + DOT_STEP * 1.15 * COMET,
          duration: cycle,
          ease: "none",
          onUpdate: place,
        },
      );
      // ao chegar, o miolo pulsa uma vez
      if (core) {
        tl.to(core, { attr: { r: CORE_R * 1.75 }, duration: 0.28, ease: "power2.out" }, cycle - 0.1);
        tl.to(core, { attr: { r: CORE_R }, duration: 0.5, ease: "power2.inOut" });
      }
    }, root);

    place();
    return () => {
      ctx.revert();
      dots.forEach((d) => d.removeAttribute("opacity"));
    };
  }, [animate, cycle, reduced]);

  /* --- hover: o M se redesenha do zero --- */
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !redrawOnHover || reduced) return;

    const dots = [...root.querySelectorAll<SVGCircleElement>("[data-m-dot]")];
    if (dots.length === 0) return;

    // O traço é `1 6` repetido: `stroke-dashoffset` só deslizaria os pontos.
    // Quem "desenha" é o stagger dos próprios pontos, na ordem do percurso.
    const redraw = () => {
      gsap.killTweensOf(dots);
      gsap.fromTo(
        dots,
        { autoAlpha: 0, scale: 0.4, transformOrigin: "center" },
        {
          autoAlpha: 1,
          scale: 1,
          duration: 0.5,
          stagger: 0.022,
          ease: "power2.out",
          overwrite: true,
        },
      );
    };

    root.addEventListener("pointerenter", redraw);
    return () => {
      root.removeEventListener("pointerenter", redraw);
      gsap.killTweensOf(dots);
      gsap.set(dots, { clearProps: "opacity,visibility,transform,scale" });
    };
  }, [redrawOnHover, reduced]);

  return (
    <svg
      ref={rootRef}
      viewBox={LOGO_VIEWBOX}
      fill="none"
      role={title ? "img" : "presentation"}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      {...rest}
    >
      {title ? <title>{title}</title> : null}

      {/* M — pontilhado, atrás do I e do O. */}
      <g ref={mRef} fill="currentColor">
        {M_DOTS.map((dot, i) => (
          <circle key={i} data-m-dot cx={dot.x} cy={dot.y} r={DOT_R} />
        ))}
      </g>

      {/* Pontos-âncora dos vértices do M. */}
      <g fill="currentColor">
        {ANCHORS.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={1.8} />
        ))}
      </g>

      {/* Cardume que percorre o M (só quando animado). */}
      {animate === "trail" ? (
        <g fill="currentColor">
          {Array.from({ length: COMET }, (_, i) => (
            <circle key={i} data-comet cx={M_POINTS[0]![0]} cy={M_POINTS[0]![1]} r={0} opacity={0} />
          ))}
        </g>
      ) : null}

      {/* I */}
      <rect ref={barRef} x={BAR.x} y={BAR.y} width={BAR.w} height={BAR.h} fill="currentColor" />

      {/* O */}
      <circle
        ref={ringRef}
        cx={RING.cx}
        cy={RING.cy}
        r={RING.r}
        stroke="currentColor"
        strokeWidth={RING.stroke}
      />

      {/* Miolo do O — término da haste direita do M. */}
      <circle ref={coreRef} data-core cx={RING.cx} cy={RING.cy} r={CORE_R} fill="currentColor" />
    </svg>
  );
}

export const logoMarkStyle: CSSProperties = { color: "var(--color-ink)" };
