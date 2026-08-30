"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/useReducedMotion";
import { LogoIMO, RING_CIRCUMFERENCE } from "@/components/LogoIMO";

/**
 * Preloader: a marca IMO se desenha — a barra do I sobe, os pontos do M
 * entram na ordem do traçado, o anel fecha via `stroke-dashoffset` e o miolo
 * pulsa — com um contador 000 → 100.
 *
 * Alvo de 1,6 s; nunca segura mais que 2,5 s. Se os assets já estiverem
 * prontos antes disso, encurta.
 */
const TARGET = 1.6;
const HARD_CAP = 2.5;

export function Preloader() {
  const rootRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<SVGRectElement>(null);
  const ringRef = useRef<SVGCircleElement>(null);
  const coreRef = useRef<SVGCircleElement>(null);
  const mRef = useRef<SVGGElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    const bar = barRef.current;
    const ring = ringRef.current;
    const core = coreRef.current;
    const mGroup = mRef.current;
    const count = countRef.current;
    if (!root || !bar || !ring || !core || !mGroup || !count) return;

    document.documentElement.dataset.loading = "true";

    const finish = () => {
      document.documentElement.dataset.loading = "false";
      setDone(true);
    };

    if (prefersReducedMotion()) {
      finish();
      return;
    }

    let assetsReady = document.readyState === "complete";
    const onLoad = () => {
      assetsReady = true;
    };
    window.addEventListener("load", onLoad);

    const progress = { n: 0 };
    const ctx = gsap.context(() => {
      gsap.set(ring, {
        strokeDasharray: RING_CIRCUMFERENCE,
        strokeDashoffset: RING_CIRCUMFERENCE,
      });
      gsap.set(bar, { scaleY: 0, transformOrigin: "bottom center" });
      gsap.set(core, { scale: 0, transformOrigin: "center" });
      const mDots = mGroup.querySelectorAll("[data-m-dot]");
      gsap.set(mDots, { autoAlpha: 0 });

      const tl = gsap.timeline({
        onComplete: finish,
        // Se os assets já carregaram, o preloader encurta em vez de esperar.
        onUpdate: () => {
          if (assetsReady && tl.timeScale() < 1.85 && tl.progress() > 0.35) {
            tl.timeScale(1.85);
          }
        },
      });

      tl.to(bar, { scaleY: 1, duration: TARGET * 0.42, ease: "power3.out" }, 0)
        // o M entra na ordem do traçado, terminando no miolo do O
        .to(
          mDots,
          { autoAlpha: 1, duration: 0.3, stagger: (TARGET * 0.6) / mDots.length },
          TARGET * 0.15,
        )
        .to(ring, { strokeDashoffset: 0, duration: TARGET * 0.72, ease: "power2.inOut" }, 0.1)
        .to(core, { scale: 1, duration: TARGET * 0.3, ease: "back.out(2.2)" }, TARGET * 0.55)
        .to(
          core,
          { scale: 0.72, duration: TARGET * 0.22, yoyo: true, repeat: 1, ease: "sine.inOut" },
          TARGET * 0.8,
        )
        .to(
          progress,
          {
            n: 100,
            duration: TARGET * 0.94,
            ease: "power1.inOut",
            onUpdate: () => {
              count.textContent = String(Math.round(progress.n)).padStart(3, "0");
            },
          },
          0,
        )
        // A tela sobe e dissolve, revelando o hero já em movimento.
        .to(root, { yPercent: -100, duration: 0.85, ease: "power4.inOut" }, TARGET * 0.99)
        .to(root, { autoAlpha: 0, duration: 0.4 }, TARGET * 0.99 + 0.35);
    }, root);

    // Trava de segurança: nunca bloqueia além do teto.
    const cap = window.setTimeout(finish, HARD_CAP * 1000);

    return () => {
      window.clearTimeout(cap);
      window.removeEventListener("load", onLoad);
      ctx.revert();
      document.documentElement.dataset.loading = "false";
    };
  }, []);

  if (done) return null;

  return (
    <div
      ref={rootRef}
      role="status"
      aria-live="polite"
      aria-label="Carregando"
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-bone"
    >
      <LogoIMO
        barRef={barRef}
        ringRef={ringRef}
        coreRef={coreRef}
        mRef={mRef}
        className="h-[clamp(96px,12vw,160px)] w-auto text-ink"
      />
      <span
        ref={countRef}
        className="mt-10 text-[11px] font-bold tabular-nums tracking-[0.22em] text-ink"
      >
        000
      </span>
    </div>
  );
}
