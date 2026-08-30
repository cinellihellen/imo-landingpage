"use client";

import { Fragment, useEffect, useMemo, useRef } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { seededRandom, TAU } from "@/lib/math";
import { manifesto } from "@/content/imo";

interface Drifter {
  x: number;
  y: number;
  r: number;
  o: number;
  /** amplitude e fase da deriva lenta */
  ax: number;
  ay: number;
  ph: number;
}

export function Manifesto() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();

  /** Pontos remanescentes do universo, à deriva ao fundo. Seed fixa. */
  const drifters = useMemo<Drifter[]>(() => {
    const rand = seededRandom(51771);
    return Array.from({ length: 26 }, () => ({
      x: rand(),
      y: rand(),
      r: 1.2 + rand() * 3.2,
      o: 0.1 + rand() * 0.32,
      ax: 12 + rand() * 26,
      ay: 8 + rand() * 20,
      ph: rand() * TAU,
    }));
  }, []);

  const words = useMemo(() => manifesto.text.split(" "), []);

  /* --- revelação palavra por palavra, conduzida pelo scroll --- */
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const targets = section.querySelectorAll<HTMLElement>("[data-mword]");

    if (reduced) {
      gsap.set(targets, { autoAlpha: 1, yPercent: 0 });
      return;
    }

    const ctx = gsap.context(() => {
      /*
       * A frase se revela durante a entrada da seção e termina **antes** de
       * ela ficar centralizada: quando o leitor está diante do manifesto, o
       * texto já está inteiro. Amarrar o fim ao `bottom` da seção obrigava a
       * rolar até quase sair dela para ver a última palavra.
       */
      gsap.fromTo(
        targets,
        { autoAlpha: 0.12, yPercent: 100 },
        {
          autoAlpha: 1,
          yPercent: 0,
          duration: 0.6,
          ease: "power2.out",
          stagger: 0.08,
          scrollTrigger: {
            trigger: section,
            start: "top 85%",
            end: "center 58%",
            scrub: 0.6,
          },
        },
      );
    }, section);

    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, [reduced]);

  /* --- pontos à deriva no fundo --- */
  useEffect(() => {
    const canvas = canvasRef.current;
    const section = sectionRef.current;
    if (!canvas || !section) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = 0;
    let h = 0;
    let raf = 0;
    let visible = true;

    const measure = () => {
      const rect = section.getBoundingClientRect();
      w = Math.max(1, rect.width);
      h = Math.max(1, rect.height);
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#0b0b0b";
      for (const d of drifters) {
        const x = d.x * w + Math.cos(t * 0.00007 + d.ph) * d.ax;
        const y = d.y * h + Math.sin(t * 0.00005 + d.ph) * d.ay;
        ctx.globalAlpha = d.o;
        ctx.beginPath();
        ctx.arc(x, y, d.r, 0, TAU);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const frame = (now: number) => {
      draw(now);
      raf = requestAnimationFrame(frame);
    };

    const sync = () => {
      if (visible && document.visibilityState === "visible" && !reduced) {
        if (!raf) raf = requestAnimationFrame(frame);
      } else if (raf) {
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
      draw(0);
    });

    measure();
    draw(0);
    io.observe(section);
    ro.observe(section);
    document.addEventListener("visibilitychange", sync);
    sync();

    return () => {
      if (raf) cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [drifters, reduced]);

  return (
    <section
      ref={sectionRef}
      id="manifesto"
      aria-labelledby="manifesto-title"
      className="relative w-full overflow-hidden bg-bone px-6 py-32 sm:px-10 md:py-44"
    >
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden="true" />

      <div className="relative mx-auto max-w-[1200px]">
        <h2
          id="manifesto-title"
          className="imo-section-title text-[11px] tracking-[0.18em] text-ink-60"
        >
          {manifesto.label}
        </h2>

        <p className="mt-12 text-[clamp(1.35rem,3.4vw,2.85rem)] font-light leading-[1.28] tracking-[-0.015em]">
          {words.map((word, i) => (
            <Fragment key={`${word}-${i}`}>
              <span className="imo-line">
                <span data-mword className="imo-word">
                  {word}
                </span>
              </span>
              {i < words.length - 1 ? " " : null}
            </Fragment>
          ))}
        </p>

        <p className="mt-14 text-[11px] uppercase tracking-[0.14em] text-ink-60">
          {manifesto.signature}
        </p>
      </div>
    </section>
  );
}
