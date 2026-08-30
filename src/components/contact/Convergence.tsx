"use client";

import { useEffect, useRef } from "react";
import { seededRandom, TAU } from "@/lib/math";
import { useReducedMotion } from "@/lib/useReducedMotion";

interface Comer {
  /** ângulo e raio de partida, em fração do menor lado */
  a: number;
  d: number;
  speed: number;
  r: number;
  o: number;
  /** posição no ciclo, 0 = longe, 1 = dentro do anel */
  t: number;
}

const COUNT = 54;

/**
 * O contraponto do hero: em vez de correr em órbita, as partículas
 * convergem para o centro do anel — o ciclo aberto lá em cima se fecha aqui.
 */
export function Convergence() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rand = seededRandom(90210);
    const comers: Comer[] = Array.from({ length: COUNT }, () => ({
      a: rand() * TAU,
      d: 0.42 + rand() * 0.55,
      speed: 0.018 + rand() * 0.05,
      r: 1 + rand() * 3.4,
      o: 0.18 + rand() * 0.62,
      t: rand(),
    }));

    let w = 0;
    let h = 0;
    let raf = 0;
    let visible = true;

    const measure = () => {
      const rect = wrap.getBoundingClientRect();
      w = Math.max(1, rect.width);
      h = Math.max(1, rect.height);
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const render = () => {
      ctx.clearRect(0, 0, w, h);
      const cx = w / 2;
      // O anel fica um pouco acima do centro do bloco, alinhado ao logo.
      const cy = h * 0.36;
      const reach = Math.min(w, h);
      ctx.fillStyle = "#0b0b0b";

      for (const c of comers) {
        // easing na chegada: acelera ao se aproximar do núcleo
        const k = (1 - c.t) ** 1.7;
        const dist = c.d * reach * k;
        const angle = c.a + c.t * 0.9;
        ctx.globalAlpha = c.o * Math.min(1, c.t * 2.2) * (1 - c.t * 0.15);
        ctx.beginPath();
        ctx.arc(cx + Math.cos(angle) * dist, cy + Math.sin(angle) * dist, c.r * (1 - c.t * 0.4), 0, TAU);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const step = (dt: number) => {
      for (const c of comers) {
        c.t += c.speed * dt;
        if (c.t >= 1) {
          c.t = 0;
          c.a = rand() * TAU;
          c.d = 0.42 + rand() * 0.55;
        }
      }
    };

    let last = 0;
    const frame = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
      last = now;
      step(dt);
      render();
      raf = requestAnimationFrame(frame);
    };

    const sync = () => {
      const on = visible && document.visibilityState === "visible" && !reduced;
      if (on && !raf) {
        last = 0;
        raf = requestAnimationFrame(frame);
      } else if (!on && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };

    const io = new IntersectionObserver(([e]) => {
      visible = e?.isIntersecting ?? false;
      sync();
    });
    const ro = new ResizeObserver(() => {
      measure();
      render();
    });

    measure();
    render();
    io.observe(wrap);
    ro.observe(wrap);
    document.addEventListener("visibilitychange", sync);
    sync();

    return () => {
      if (raf) cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [reduced]);

  return (
    <div ref={wrapRef} className="pointer-events-none absolute inset-0" aria-hidden="true">
      <canvas ref={canvasRef} className="h-full w-full" />
    </div>
  );
}
