"use client";

import { seededRandom } from "@/lib/math";
import { useMemo } from "react";

/**
 * Versão vertical do diagrama, para viewports abaixo de 768px.
 * Mesma gramática e mesmas animações da versão horizontal — só a leitura
 * muda de eixo, em vez de espremer a prancha larga numa tela estreita.
 */
export const VDIAGRAM = {
  w: 440,
  h: 1520,
  /** A espinha fica deslocada à direita: a coluna da esquerda é dos rótulos. */
  converge: { x: 258, y: 470 },
  gates: { define: 508, validate: 1006 },
  loop: { cx: 258, cy: 772 },
} as const;

/** Uma única path contínua, agora descendo. */
export const V_MAIN_PATH = [
  `M ${VDIAGRAM.converge.x} ${VDIAGRAM.converge.y}`,
  "C 258 540, 258 604, 258 664",
  "C 258 704, 318 706, 340 750",
  "C 364 800, 330 852, 273 852",
  "C 216 852, 178 804, 190 752",
  "C 201 704, 233 692, 258 704",
  "C 258 768, 258 836, 258 906",
  "C 258 952, 258 978, 258 1006",
  "C 258 1100, 304 1168, 368 1252",
].join(" ");

export const V_FLANK_A = "M 244 1010 C 232 1104, 252 1196, 298 1296";
export const V_FLANK_B = "M 272 1010 C 288 1086, 348 1134, 412 1200";

export interface VDot {
  x: number;
  y: number;
  x0: number;
  y0: number;
  r: number;
  o: number;
}

/** Mesma nuvem do Discover, afunilando de cima para baixo. */
export function useVerticalDots(count = 46): VDot[] {
  return useMemo(() => {
    const rand = seededRandom(20260830);
    const r2 = (n: number) => Math.round(n * 100) / 100;
    return Array.from({ length: count }, () => {
      const t = rand() ** 0.62;
      const y = 70 + 380 * t;
      const centerX = VDIAGRAM.converge.x;
      const spread = 148 * (1 - t) ** 1.2 + 3;
      const x = centerX + (rand() * 2 - 1) * spread;
      return {
        x: r2(x),
        y: r2(y),
        x0: r2(centerX + (rand() * 2 - 1) * spread * 2.1),
        y0: r2(y - 46 * (1 - t) - rand() * 40),
        r: r2(2.6 + rand() * 5 * (1 - t * 0.45)),
        o: r2(0.34 + rand() * 0.66),
      };
    });
  }, [count]);
}

interface Props {
  uid: string;
  dots: VDot[];
  titles: { discover: string; define: string; create: string; validate: string; implement: string };
  captions: { discover: string; ideas: string; solutions: string };
  className?: string;
}

export function MethodDiagramVertical({ uid, dots, titles, captions, className }: Props) {
  const pathId = `vp-${uid}`;
  const solidId = `vs-${uid}`;
  const revealId = `vr-${uid}`;

  return (
    <svg
      viewBox={`0 0 ${VDIAGRAM.w} ${VDIAGRAM.h}`}
      className={className}
      aria-hidden="true"
      data-method-svg
    >
      <defs>
        <path id={pathId} d={V_MAIN_PATH} />
        <clipPath id={solidId}>
          <rect x={0} y={VDIAGRAM.gates.validate} width={VDIAGRAM.w} height={VDIAGRAM.h} />
        </clipPath>
        <clipPath id={revealId}>
          {/* Cresce para baixo, conduzido pelo scroll. */}
          <rect data-reveal-clip x={0} y={0} width={VDIAGRAM.w} height={VDIAGRAM.converge.y} />
        </clipPath>
      </defs>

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

      {(["define", "validate"] as const).map((gate) => (
        <g key={gate} data-gate={gate} opacity={0}>
          <line
            x1={22}
            y1={VDIAGRAM.gates[gate]}
            x2={VDIAGRAM.w - 22}
            y2={VDIAGRAM.gates[gate]}
            stroke="var(--color-dot)"
            strokeWidth={1.6}
          />
          <text
            x={22}
            y={VDIAGRAM.gates[gate] - 14}
            fill="var(--color-ink-60)"
            style={{ fontSize: 17, fontWeight: 700, letterSpacing: "0.14em" }}
          >
            {gate === "define" ? titles.define : titles.validate}
          </text>
        </g>
      ))}

      <g clipPath={`url(#${revealId})`}>
        <g data-ghost-loops fill="none" stroke="var(--color-ink)" strokeWidth={1.8} opacity={0}>
          <path d={V_MAIN_PATH} strokeDasharray="8 7" opacity={0.28} transform="translate(-8 -6)" />
          <path d={V_MAIN_PATH} strokeDasharray="8 7" opacity={0.2} transform="translate(6 5)" />
        </g>

        <use
          data-main-line
          href={`#${pathId}`}
          fill="none"
          stroke="var(--color-ink)"
          strokeWidth={2.2}
          strokeDasharray="8 7"
          strokeLinecap="round"
        />

        <use
          data-solid-line
          href={`#${pathId}`}
          clipPath={`url(#${solidId})`}
          fill="none"
          stroke="var(--color-ink)"
          strokeWidth={2.2}
          strokeLinecap="round"
          opacity={0}
        />

        <g data-flanks fill="none" stroke="var(--color-ink)" strokeWidth={1.6} opacity={0}>
          <path d={V_FLANK_A} opacity={0.3} />
          <path d={V_FLANK_B} opacity={0.3} />
        </g>
      </g>

      <g fill="var(--color-ink)">
        <text data-stage="discover" x={22} y={300} style={STAGE}>
          {titles.discover}
        </text>
        <text data-stage="create" x={22} y={790} style={STAGE}>
          {titles.create}
        </text>
        <text data-stage="implement" x={22} y={1156} style={STAGE}>
          {titles.implement}
        </text>
      </g>

      <g fill="var(--color-ink-60)" style={{ fontSize: 16 }}>
        <text data-caption x={22} y={326}>
          {captions.discover}
        </text>
        <text data-caption x={22} y={816}>
          {captions.ideas}
        </text>
        <text data-caption x={22} y={1182}>
          {captions.solutions}
        </text>
      </g>
    </svg>
  );
}

const STAGE = { fontSize: 30, fontWeight: 700, letterSpacing: "0.16em" } as const;
