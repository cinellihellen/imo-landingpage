"use client";

import { useEffect, useRef } from "react";
import { clamp, TAU } from "@/lib/math";
import { universeWords } from "@/content/imo";

/* ------------------------------------------------------------------ */
/* Composição das órbitas                                             */
/* ------------------------------------------------------------------ */

/**
 * Órbitas elípticas em espaço normalizado (0–1 da caixa do hero), com
 * inclinações diferentes e se cruzando — a leitura do vídeo de referência.
 * A rotação é aplicada em espaço normalizado e só depois escalada para
 * pixels, o que mantém a composição legível em qualquer proporção de tela.
 */
interface OrbitSpec {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  /** graus */
  rot: number;
  /** rad/s — movimento lento e contínuo */
  speed: number;
  flocks: FlockSpec[];
}

interface FlockSpec {
  /** ângulo inicial da cabeça do cardume, em voltas (0–1) */
  at: number;
  /** número de pontos em fila */
  count: number;
  /** raio do ponto da cabeça, em px */
  head: number;
  /** espaçamento angular entre os pontos, em rad */
  gap: number;
}

const ORBITS: OrbitSpec[] = [
  // Duas gigantes que saem do quadro — o universo continua fora da tela,
  // como no vídeo. É isso que impede a composição de virar uma gaiola.
  {
    cx: 0.46, cy: 0.44, rx: 0.62, ry: 0.30, rot: -8, speed: 0.048,
    flocks: [
      { at: 0.12, count: 7, head: 4.2, gap: 0.026 },
      { at: 0.64, count: 5, head: 2.6, gap: 0.022 },
    ],
  },
  {
    cx: 0.50, cy: 0.58, rx: 0.55, ry: 0.19, rot: 18, speed: -0.038,
    flocks: [
      { at: 0.41, count: 9, head: 3.6, gap: 0.020 },
      { at: 0.88, count: 5, head: 2.2, gap: 0.026 },
    ],
  },
  // Médias, inteiramente dentro do quadro.
  {
    cx: 0.52, cy: 0.50, rx: 0.40, ry: 0.33, rot: -38, speed: 0.031,
    flocks: [{ at: 0.72, count: 8, head: 4.6, gap: 0.024 }],
  },
  {
    cx: 0.48, cy: 0.52, rx: 0.34, ry: 0.46, rot: 52, speed: -0.026,
    flocks: [{ at: 0.48, count: 8, head: 3.2, gap: 0.022 }],
  },
  {
    cx: 0.52, cy: 0.70, rx: 0.42, ry: 0.20, rot: 10, speed: 0.044,
    flocks: [
      { at: 0.22, count: 7, head: 3.8, gap: 0.026 },
      { at: 0.70, count: 5, head: 2.4, gap: 0.030 },
    ],
  },
  // Laços curtos e rápidos junto ao logo — o contraponto de escala.
  {
    cx: 0.46, cy: 0.43, rx: 0.12, ry: 0.28, rot: 6, speed: -0.070,
    flocks: [
      { at: 0.05, count: 6, head: 3.0, gap: 0.038 },
      { at: 0.55, count: 5, head: 2.4, gap: 0.042 },
    ],
  },
  {
    cx: 0.63, cy: 0.46, rx: 0.15, ry: 0.26, rot: -14, speed: 0.062,
    flocks: [{ at: 0.30, count: 7, head: 3.4, gap: 0.034 }],
  },
  {
    cx: 0.20, cy: 0.54, rx: 0.09, ry: 0.16, rot: 28, speed: -0.088,
    flocks: [{ at: 0.18, count: 6, head: 3.2, gap: 0.052 }],
  },
];

/* ------------------------------------------------------------------ */
/* Mapeamento normalizado -> pixel                                    */
/* ------------------------------------------------------------------ */

/** Margem interna para as palavras não encostarem na borda. */
const INSET = {
  desktop: { x: 0.055, y: 0.1 },
  mobile: { x: 0.04, y: 0.03 },
} as const;

export function wordToPixel(
  nx: number,
  ny: number,
  w: number,
  h: number,
  mobile = false,
): { x: number; y: number } {
  const inset = mobile ? INSET.mobile : INSET.desktop;
  return {
    x: (inset.x + nx * (1 - inset.x * 2)) * w,
    y: (inset.y + ny * (1 - inset.y * 2)) * h,
  };
}

/* ------------------------------------------------------------------ */
/* Estado partilhado com o componente                                 */
/* ------------------------------------------------------------------ */

export interface UniverseState {
  /** id da palavra sob o ponteiro/foco, ou null */
  hovered: string | null;
  /** id da palavra aberta no painel, ou null */
  selected: string | null;
}

interface Options {
  reducedMotion: boolean;
  isMobile: boolean;
  state: React.RefObject<UniverseState>;
  /** Chamado a cada resize com as posições em px das palavras. */
  onLayout: (positions: Map<string, { x: number; y: number }>) => void;
}

const POINTER_RADIUS = 180;
const PARALLAX_MAX = 12;
const ORBIT_SAMPLES = 240;

interface OrbitRuntime {
  spec: OrbitSpec;
  path: Path2D;
  angle: number;
}

/**
 * Motor do universo: desenha órbitas pontilhadas, cardumes de partículas e
 * os pontos-âncora das palavras num canvas 2D.
 *
 * O rAF pausa quando o hero sai da viewport ou a aba perde o foco.
 * Com `prefers-reduced-motion` desenha uma única composição estática.
 */
export function useParticles(
  canvasRef: React.RefObject<HTMLCanvasElement | null>,
  containerRef: React.RefObject<HTMLElement | null>,
  { reducedMotion, isMobile, state, onLayout }: Options,
) {
  const onLayoutRef = useRef(onLayout);
  onLayoutRef.current = onLayout;

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let raf = 0;
    let visible = true;
    let focused = true;

    const orbits: OrbitRuntime[] = ORBITS.map((spec) => ({
      spec,
      path: new Path2D(),
      angle: 0,
    }));

    /** Densidade reduzida em mobile, como pede o briefing. */
    const density = isMobile ? 0.4 : 1;

    const wordPos = new Map<string, { x: number; y: number }>();

    /* --- ponteiro --------------------------------------------------- */
    const pointer = { x: -9999, y: -9999, ex: -9999, ey: -9999, power: 0 };
    const parallax = { x: 0, y: 0, tx: 0, ty: 0 };

    /* --- geometria -------------------------------------------------- */
    const orbitPoint = (spec: OrbitSpec, angle: number) => {
      const rot = (spec.rot * Math.PI) / 180;
      const cos = Math.cos(rot);
      const sin = Math.sin(rot);
      const ex = Math.cos(angle) * spec.rx;
      const ey = Math.sin(angle) * spec.ry;
      return {
        x: (spec.cx + ex * cos - ey * sin) * width,
        y: (spec.cy + ex * sin + ey * cos) * height,
      };
    };

    const buildPaths = () => {
      for (const orbit of orbits) {
        const path = new Path2D();
        for (let i = 0; i <= ORBIT_SAMPLES; i++) {
          const p = orbitPoint(orbit.spec, (i / ORBIT_SAMPLES) * TAU);
          if (i === 0) path.moveTo(p.x, p.y);
          else path.lineTo(p.x, p.y);
        }
        path.closePath();
        orbit.path = path;
      }
    };

    const measure = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      wordPos.clear();
      for (const word of universeWords) {
        const p = isMobile ? word.mobile : word;
        wordPos.set(word.id, wordToPixel(p.x, p.y, width, height, isMobile));
      }
      onLayoutRef.current(new Map(wordPos));

      buildPaths();
    };

    /* --- campo de influência do mouse ------------------------------- */
    const applyField = (x: number, y: number, r: number) => {
      if (pointer.power <= 0.001) return { x, y, r };
      const dx = x - pointer.ex;
      const dy = y - pointer.ey;
      const dist = Math.hypot(dx, dy);
      if (dist > POINTER_RADIUS || dist < 0.001) return { x, y, r };
      const force = (1 - dist / POINTER_RADIUS) ** 2 * pointer.power;
      const push = force * 46;
      return {
        x: x + (dx / dist) * push,
        y: y + (dy / dist) * push,
        r: r * (1 + force * 1.1),
      };
    };

    /* --- desenho ---------------------------------------------------- */
    const drawOrbits = () => {
      ctx.save();
      ctx.translate(parallax.x, parallax.y);
      ctx.strokeStyle = "#b9b8b3";
      ctx.lineWidth = 1;
      ctx.lineCap = "round";
      ctx.setLineDash([1, 6]);
      for (const orbit of orbits) ctx.stroke(orbit.path);
      ctx.setLineDash([]);
      ctx.restore();
    };

    const drawFlocks = () => {
      ctx.save();
      ctx.translate(parallax.x, parallax.y);
      ctx.fillStyle = "#0b0b0b";
      for (const orbit of orbits) {
        for (const flock of orbit.spec.flocks) {
          const total = Math.max(3, Math.round(flock.count * density));
          const headAngle = flock.at * TAU + orbit.angle;
          for (let i = 0; i < total; i++) {
            const t = i / Math.max(1, total - 1);
            const p = orbitPoint(orbit.spec, headAngle - i * flock.gap);
            const baseR = flock.head * (1 - t * 0.82);
            const f = applyField(p.x + parallax.x, p.y + parallax.y, baseR);
            ctx.globalAlpha = 1 - t * 0.72;
            ctx.beginPath();
            ctx.arc(f.x - parallax.x, f.y - parallax.y, Math.max(0.4, f.r), 0, TAU);
            ctx.fill();
          }
        }
      }
      ctx.globalAlpha = 1;
      ctx.restore();
    };

    /** Pontos-âncora das palavras — fixos, não sofrem parallax. */
    const drawWordDots = () => {
      const { hovered, selected } = state.current;
      const dimmed = selected !== null;
      ctx.fillStyle = "#0b0b0b";
      for (const word of universeWords) {
        const p = wordPos.get(word.id);
        if (!p) continue;
        const active = word.id === hovered || word.id === selected;
        const linked =
          selected !== null &&
          universeWords.find((w) => w.id === selected)?.neighbors.includes(word.id);
        ctx.globalAlpha = dimmed && !active && !linked ? 0.22 : 1;
        const r = active ? 5.4 : 3.1;
        const f = applyField(p.x, p.y, r);
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, TAU);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      drawOrbits();
      drawFlocks();
      drawWordDots();
    };

    /* --- loop ------------------------------------------------------- */
    let last = 0;
    const frame = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
      last = now;

      for (const orbit of orbits) orbit.angle += orbit.spec.speed * dt;

      // easing longo na volta do campo de influência e no parallax
      pointer.ex += (pointer.x - pointer.ex) * 0.12;
      pointer.ey += (pointer.y - pointer.ey) * 0.12;
      parallax.x += (parallax.tx - parallax.x) * 0.06;
      parallax.y += (parallax.ty - parallax.y) * 0.06;

      render();
      raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (raf || reducedMotion) return;
      last = 0;
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      if (!raf) return;
      cancelAnimationFrame(raf);
      raf = 0;
    };
    const sync = () => {
      if (visible && focused) start();
      else stop();
    };

    /* --- eventos ---------------------------------------------------- */
    const onPointerMove = (e: PointerEvent) => {
      if (isMobile || e.pointerType === "touch") return;
      const rect = container.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.power = 1;
      parallax.tx = clamp((pointer.x / width - 0.5) * -2 * PARALLAX_MAX, -PARALLAX_MAX, PARALLAX_MAX);
      parallax.ty = clamp((pointer.y / height - 0.5) * -2 * PARALLAX_MAX, -PARALLAX_MAX, PARALLAX_MAX);
    };

    const onPointerLeave = () => {
      pointer.power = 0;
      pointer.x = -9999;
      pointer.y = -9999;
      parallax.tx = 0;
      parallax.ty = 0;
    };

    const onVisibility = () => {
      focused = document.visibilityState === "visible";
      sync();
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry?.isIntersecting ?? false;
        sync();
      },
      { threshold: 0 },
    );

    const ro = new ResizeObserver(() => {
      measure();
      if (reducedMotion) render();
    });

    measure();
    io.observe(container);
    ro.observe(container);
    document.addEventListener("visibilitychange", onVisibility);
    container.addEventListener("pointermove", onPointerMove);
    container.addEventListener("pointerleave", onPointerLeave);

    if (reducedMotion) {
      // Composição estática: nenhuma animação, tudo continua legível.
      render();
    } else {
      sync();
    }

    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      container.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [canvasRef, containerRef, reducedMotion, isMobile, state]);
}
