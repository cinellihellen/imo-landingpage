import type { CSSProperties, SVGProps } from "react";

/**
 * Marca IMO — reconstrução vetorial.
 *
 * A cliente não enviou o logo em SVG/AI (ver README). A geometria abaixo foi
 * medida em frames do vídeo `univers_imo.mp4` e no canto inferior direito da
 * prancha ARQUITETURA & DESIGN, e é proporcional a R = raio externo do anel:
 *
 *   barra "I"   largura 0.32·R · altura 1.75·largura-do-anel · base 0.82·R acima do centro
 *   anel  "O"   traço 0.36·R
 *   núcleo      ponto sólido no centro do anel
 *   guias       linhas verticais pontilhadas com ponto sólido na ponta (variante "full")
 */

const R = 22;
const RING = { cx: 78, cy: 70, r: R - (0.36 * R) / 2, stroke: 0.36 * R };
const BAR = { x: 42.5, y: 13.5, w: 7, h: 38.5 };
const CORE = 3;

export type LogoVariant = "mark" | "full";

interface LogoProps extends Omit<SVGProps<SVGSVGElement>, "ref"> {
  variant?: LogoVariant;
  /** Refs opcionais para o preloader animar cada parte. */
  barRef?: React.Ref<SVGRectElement>;
  ringRef?: React.Ref<SVGCircleElement>;
  coreRef?: React.Ref<SVGCircleElement>;
  title?: string;
}

export function Logo({
  variant = "mark",
  barRef,
  ringRef,
  coreRef,
  title,
  ...rest
}: LogoProps) {
  const viewBox = variant === "full" ? "28 10 74 84" : "40 10 62 84";

  return (
    <svg
      viewBox={viewBox}
      fill="none"
      role={title ? "img" : "presentation"}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      {...rest}
    >
      {title ? <title>{title}</title> : null}

      {variant === "full" ? (
        <g stroke="currentColor" strokeWidth={1} strokeDasharray="1 6" strokeLinecap="round">
          <line x1={31} y1={26} x2={31} y2={66} />
          <line x1={RING.cx} y1={26} x2={RING.cx} y2={63} />
        </g>
      ) : null}

      {variant === "full" ? (
        <g fill="currentColor">
          <circle cx={31} cy={26} r={1.8} />
          <circle cx={31} cy={66} r={1.8} />
          <circle cx={RING.cx} cy={26} r={1.8} />
        </g>
      ) : null}

      <rect ref={barRef} x={BAR.x} y={BAR.y} width={BAR.w} height={BAR.h} fill="currentColor" />

      <circle
        ref={ringRef}
        cx={RING.cx}
        cy={RING.cy}
        r={RING.r}
        stroke="currentColor"
        strokeWidth={RING.stroke}
      />

      <circle ref={coreRef} cx={RING.cx} cy={RING.cy} r={CORE} fill="currentColor" />
    </svg>
  );
}

/** Circunferência do anel — o preloader usa para o stroke-dashoffset. */
export const RING_CIRCUMFERENCE = 2 * Math.PI * RING.r;

/** Centro do anel em coordenadas do viewBox "mark" — usado pelo hero/footer. */
export const RING_CENTER = { x: RING.cx, y: RING.cy, r: R } as const;

export const logoMarkStyle: CSSProperties = { color: "var(--color-ink)" };
