"use client";

import { useMemo } from "react";
import { seededRandom } from "@/lib/math";

/**
 * Geometria do diagrama de metodologia, redesenhada na paleta da IMO
 * (o coral do material original não entra — decisão registrada no briefing).
 *
 * O viewBox é largo de propósito: é ele que dá curso ao scroll horizontal.
 */
export const DIAGRAM = {
  w: 2200,
  h: 620,
  baseline: 405,
  /** Ponto para onde a nuvem do Discover converge. */
  converge: { x: 820, y: 405 },
  gates: { define: 828, validate: 1328 },
  loop: { cx: 1072, cy: 238 },
  stageLabelY: 246,
  captionY: 520,
} as const;

/**
 * A LINHA. Uma única path contínua: nasce do ponto de convergência do
 * Discover, sobe no laço do Create — que se cruza na base — e segue até a
 * abertura em S do Implement.
 */
export const MAIN_PATH = [
  `M ${DIAGRAM.converge.x} ${DIAGRAM.converge.y}`,
  "C 900 405, 950 408, 1020 409",
  "C 1100 410, 1140 380, 1170 300",
  "C 1210 190, 1170 80, 1072 72",
  "C 970 64, 900 150, 908 250",
  "C 916 340, 980 400, 1080 406",
  "C 1160 411, 1230 409, 1328 408",
  "C 1500 400, 1560 140, 1775 122",
].join(" ");

/** Curvas claras que acompanham a principal na abertura do Implement. */
export const FLANK_UP = "M 1328 394 C 1500 386, 1530 90, 1775 68";
export const FLANK_DOWN = "M 1328 421 C 1500 414, 1590 200, 1775 182";

export interface DiscoverDot {
  /** posição final, na composição em funil */
  x: number;
  y: number;
  /** posição inicial, dispersa */
  x0: number;
  y0: number;
  r: number;
  o: number;
}

/**
 * ~60 pontos com tamanhos e opacidades variados, gerados por uma seed fixa
 * para a composição não mudar a cada render (e não quebrar a hidratação).
 */
export function useDiscoverDots(count = 60): DiscoverDot[] {
  return useMemo(() => {
    const rand = seededRandom(20260830);
    // Arredondado: servidor e browser serializam o último dígito de um float
    // de forma diferente, e isso sozinho quebra a hidratação.
    const r2 = (n: number) => Math.round(n * 100) / 100;
    return Array.from({ length: count }, () => {
      const t = rand() ** 0.62;
      const x = 400 + 420 * t;
      const centerY = 238 + (DIAGRAM.converge.y - 238) * t ** 1.6;
      const spread = 172 * (1 - t) ** 1.2 + 3;
      const y = centerY + (rand() * 2 - 1) * spread;
      return {
        x: r2(x),
        y: r2(y),
        // dispersão inicial: mais larga e mais alta; o scroll a fecha no funil
        x0: r2(x - 70 * (1 - t) - rand() * 60),
        y0: r2(centerY + (rand() * 2 - 1) * spread * 2.3),
        r: r2(3 + rand() * 6.2 * (1 - t * 0.45)),
        o: r2(0.34 + rand() * 0.66),
      };
    });
  }, [count]);
}

interface MethodDiagramProps {
  /** id único para os defs (clipPath, path referenciada). */
  uid: string;
  dots: DiscoverDot[];
  captions: { discover: string; ideas: string; solutions: string };
  titles: { discover: string; define: string; create: string; validate: string; implement: string };
  className?: string;
}

export function MethodDiagram({ uid, dots, captions, titles, className }: MethodDiagramProps) {
  const pathId = `mp-${uid}`;
  const clipId = `mc-${uid}`;
  const revealId = `mr-${uid}`;

  return (
    <svg
      viewBox={`0 0 ${DIAGRAM.w} ${DIAGRAM.h}`}
      className={className}
      aria-hidden="true"
      data-method-svg
    >
      <defs>
        <path id={pathId} d={MAIN_PATH} />
        <clipPath id={clipId}>
          {/* Recorta o Implement: é ali que o traço passa de tracejado a sólido. */}
          <rect x={DIAGRAM.gates.validate} y={0} width={DIAGRAM.w} height={DIAGRAM.h} />
        </clipPath>
        <clipPath id={revealId}>
          {/*
           * A linha se desenha por aqui, e não por `stroke-dashoffset`: o traço
           * é um padrão tracejado repetido, então mexer no offset só deslizaria
           * os traços. Este retângulo cresce conduzido pelo scroll.
           */}
          <rect data-reveal-clip x={0} y={0} width={DIAGRAM.converge.x} height={DIAGRAM.h} />
        </clipPath>
      </defs>

      {/* Discover — nuvem de pontos que converge. */}
      <g data-discover>
        {dots.map((dot, i) => (
          <circle
            key={i}
            data-dot
            data-x={dot.x}
            data-y={dot.y}
            data-x0={dot.x0}
            data-y0={dot.y0}
            cx={dot.x0}
            cy={dot.y0}
            r={dot.r}
            fill="var(--color-ink)"
            opacity={dot.o}
          />
        ))}
      </g>

      {/* Portões DEFINE e VALIDATE — linhas verticais finas. */}
      {(["define", "validate"] as const).map((gate) => (
        <g key={gate} data-gate={gate} opacity={0}>
          <line
            x1={DIAGRAM.gates[gate]}
            y1={26}
            x2={DIAGRAM.gates[gate]}
            y2={DIAGRAM.h - 148}
            stroke="var(--color-dot)"
            strokeWidth={2}
          />
          <text
            x={DIAGRAM.gates[gate] - 14}
            y={40}
            transform={`rotate(-90 ${DIAGRAM.gates[gate] - 14} 40)`}
            textAnchor="end"
            fill="var(--color-ink-60)"
            style={{ fontSize: 26, fontWeight: 700, letterSpacing: "0.14em" }}
          >
            {gate === "define" ? titles.define : titles.validate}
          </text>
        </g>
      ))}

      {/* Tudo o que é linha vive dentro do recorte que o scroll faz crescer. */}
      <g clipPath={`url(#${revealId})`}>
      {/* Laços fantasma do Create — as passagens repetidas do material original. */}
      <g data-ghost-loops fill="none" stroke="var(--color-ink)" strokeWidth={2.4} opacity={0}>
        <path d={MAIN_PATH} strokeDasharray="10 9" opacity={0.28} transform="translate(-13 -9)" />
        <path d={MAIN_PATH} strokeDasharray="10 9" opacity={0.2} transform="translate(9 7)" />
      </g>

      {/* A linha contínua, tracejada. */}
      <use
        data-main-line
        href={`#${pathId}`}
        fill="none"
        stroke="var(--color-ink)"
        strokeWidth={3}
        strokeDasharray="11 9"
        strokeLinecap="round"
      />

      {/* A mesma path, recortada no Implement e sólida — o traço "fecha". */}
      <use
        data-solid-line
        href={`#${pathId}`}
        clipPath={`url(#${clipId})`}
        fill="none"
        stroke="var(--color-ink)"
        strokeWidth={3}
        strokeLinecap="round"
        opacity={0}
      />

      {/* As duas curvas claras que se abrem junto com a principal. */}
      <g data-flanks fill="none" stroke="var(--color-ink)" strokeWidth={2.2} opacity={0}>
        <path d={FLANK_UP} opacity={0.3} />
        <path d={FLANK_DOWN} opacity={0.3} />
      </g>
      </g>

      {/* Etapas. */}
      <g fill="var(--color-ink)" textAnchor="middle">
        <text
          data-stage="discover"
          x={610}
          y={DIAGRAM.stageLabelY}
          style={{ fontSize: 54, fontWeight: 700, letterSpacing: "0.16em" }}
        >
          {titles.discover}
        </text>
        <text
          data-stage="create"
          x={DIAGRAM.loop.cx}
          y={DIAGRAM.stageLabelY}
          style={{ fontSize: 54, fontWeight: 700, letterSpacing: "0.16em" }}
        >
          {titles.create}
        </text>
        <text
          data-stage="implement"
          x={1560}
          y={DIAGRAM.stageLabelY}
          style={{ fontSize: 54, fontWeight: 700, letterSpacing: "0.16em" }}
        >
          {titles.implement}
        </text>
      </g>

      {/* Legendas Insights / Ideas / Solutions. */}
      <g fill="var(--color-ink-60)" textAnchor="middle" style={{ fontSize: 26 }}>
        <text data-caption x={610} y={DIAGRAM.captionY}>
          {captions.discover}
        </text>
        <text data-caption x={DIAGRAM.loop.cx} y={DIAGRAM.captionY}>
          {captions.ideas}
        </text>
        <text data-caption x={1560} y={DIAGRAM.captionY}>
          {captions.solutions}
        </text>
      </g>
    </svg>
  );
}
