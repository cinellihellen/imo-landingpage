"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { clamp } from "@/lib/math";
import { gsap } from "@/lib/gsap";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { useIsMobile } from "@/lib/useMediaQuery";
import { LogoIMO } from "@/components/LogoIMO";
import {
  hero,
  universeLogo,
  universeLogoMobile,
  universePlus,
  universePlusMobile,
  universeWords,
  type UniverseWord,
  type UniverseWordId,
} from "@/content/imo";
import { useParticles, wordToPixel, type UniverseState } from "./useParticles";
import { WordPanel } from "./WordPanel";

type Pos = { x: number; y: number };

export function Universe() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const linesRef = useRef<SVGGElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const reduced = useReducedMotion();
  const isMobile = useIsMobile();

  const [hovered, setHovered] = useState<string | null>(null);
  const [selected, setSelected] = useState<UniverseWordId | null>(null);
  /** Palavras por onde o usuário passou — vira o rastro no topo do painel. */
  const [trail, setTrail] = useState<UniverseWordId[]>([]);
  const [positions, setPositions] = useState<Map<string, Pos>>(new Map());
  /** Deslocamento vertical aplicado só ao rótulo, para resolver colisões. */
  const [nudges, setNudges] = useState<Map<string, number>>(new Map());
  const [size, setSize] = useState({ w: 0, h: 0 });

  // O motor do canvas lê o estado por ref para não reiniciar o rAF a cada hover.
  const stateRef = useRef<UniverseState>({ hovered: null, selected: null });
  stateRef.current = { hovered, selected };

  const onLayout = useCallback((map: Map<string, Pos>) => {
    setPositions(map);
    const el = stageRef.current;
    if (el) setSize({ w: el.clientWidth, h: el.clientHeight });
  }, []);

  useParticles(canvasRef, stageRef, {
    reducedMotion: reduced,
    isMobile,
    state: stateRef,
    onLayout,
  });

  const selectedWord: UniverseWord | null = useMemo(
    () => universeWords.find((w) => w.id === selected) ?? null,
    [selected],
  );

  /** Palavra ativa para as linhas de conexão: seleção tem prioridade sobre hover. */
  const activeId = selected ?? hovered;

  const connections = useMemo(() => {
    if (!activeId || positions.size === 0) return [];
    const source = universeWords.find((w) => w.id === activeId);
    const from = positions.get(activeId);
    if (!source || !from) return [];
    return source.neighbors
      .map((id) => {
        const to = positions.get(id);
        return to ? { id, from, to } : null;
      })
      .filter((c): c is { id: UniverseWordId; from: Pos; to: Pos } => c !== null);
  }, [activeId, positions]);

  /*
   * As linhas pontilhadas se desenham da palavra até as vizinhas.
   * O traço é `1 6` (padrão repetido), então `stroke-dashoffset` só deslizaria
   * os pontos: quem desenha de fato é a ponta (x2,y2) saindo da origem.
   */
  const connectionKey = connections.map((c) => c.id).join("|");

  useEffect(() => {
    const group = linesRef.current;
    if (!group) return;
    const lines = [...group.querySelectorAll<SVGLineElement>("line")];
    if (lines.length === 0) return;

    if (reduced) {
      gsap.set(lines, { autoAlpha: 1 });
      return;
    }

    const ctx = gsap.context(() => {
      lines.forEach((line, i) => {
        const x1 = Number(line.dataset.x1);
        const y1 = Number(line.dataset.y1);
        const x2 = Number(line.dataset.x2);
        const y2 = Number(line.dataset.y2);
        if (![x1, y1, x2, y2].every(Number.isFinite)) return;
        gsap.set(line, { autoAlpha: 1 });
        gsap.fromTo(
          line,
          { attr: { x2: x1, y2: y1 } },
          { attr: { x2, y2 }, duration: 0.62, delay: i * 0.07, ease: "power2.out" },
        );
      });
    }, group);
    return () => ctx.revert();
  }, [connectionKey, reduced]);

  /*
   * Teste de colisão entre os rótulos: onde dois se sobrepõem, cada um é
   * empurrado meio caminho na vertical. O ponto-âncora não se move — só o
   * texto —, então a composição do vídeo é preservada.
   */
  useEffect(() => {
    const list = listRef.current;
    if (!list || positions.size === 0) return;

    type Box = { id: string; left: number; width: number; height: number; y: number; dy: number };
    const boxes: Box[] = [];

    for (const word of universeWords) {
      const el = list.querySelector<HTMLElement>(`[data-word-id="${word.id}"]`);
      const p = positions.get(word.id);
      if (!el || !p) continue;
      const rect = el.getBoundingClientRect();
      const place = isMobile ? word.mobile : word;
      boxes.push({
        id: word.id,
        left: place.align === "right" ? p.x - 12 - rect.width : p.x + 12,
        width: rect.width,
        height: rect.height,
        y: p.y,
        dy: 0,
      });
    }

    const PAD_X = 8;
    const PAD_Y = 5;

    for (let pass = 0; pass < 24; pass++) {
      let moved = false;
      for (let i = 0; i < boxes.length; i++) {
        for (let j = i + 1; j < boxes.length; j++) {
          const a = boxes[i]!;
          const b = boxes[j]!;
          // Sem sobreposição horizontal, não há colisão a resolver.
          if (a.left + a.width + PAD_X < b.left || b.left + b.width + PAD_X < a.left) continue;

          const ay = a.y + a.dy;
          const by = b.y + b.dy;
          const need = (a.height + b.height) / 2 + PAD_Y;
          const gap = Math.abs(ay - by);
          if (gap >= need) continue;

          const push = (need - gap) / 2;
          if (ay <= by) {
            a.dy -= push;
            b.dy += push;
          } else {
            a.dy += push;
            b.dy -= push;
          }
          moved = true;
        }
      }
      if (!moved) break;
    }

    const next = new Map<string, number>();
    for (const box of boxes) {
      const dy = clamp(box.dy, -30, 30);
      if (Math.abs(dy) >= 0.5) next.set(box.id, Math.round(dy));
    }

    setNudges((prev) => {
      if (prev.size === next.size && [...next].every(([k, v]) => prev.get(k) === v)) return prev;
      return next;
    });
  }, [positions, isMobile]);

  /* --- entrada do hero: só as palavras e o logo, canvas já em movimento --- */
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    if (reduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-universe-word]",
        { autoAlpha: 0, y: 10 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.9,
          stagger: { each: 0.035, from: "random" },
          delay: 0.15,
        },
      );
      gsap.fromTo(
        "[data-universe-chrome]",
        { autoAlpha: 0, y: 14 },
        { autoAlpha: 1, y: 0, duration: 1, stagger: 0.1, delay: 0.5 },
      );
      // micro-movimento independente do "+"
      gsap.to("[data-universe-plus]", {
        y: 10,
        x: -5,
        rotate: 6,
        duration: 7,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
    }, section);
    return () => ctx.revert();
  }, [reduced]);

  const logoPos = useMemo(() => {
    const p = isMobile ? universeLogoMobile : universeLogo;
    return wordToPixel(p.x, p.y, size.w || 1, size.h || 1, isMobile);
  }, [size, isMobile]);

  const plusPos = useMemo(() => {
    const p = isMobile ? universePlusMobile : universePlus;
    return wordToPixel(p.x, p.y, size.w || 1, size.h || 1, isMobile);
  }, [size, isMobile]);

  const toggle = useCallback(
    (id: UniverseWordId) => {
      if (selected === id) {
        setSelected(null);
        setTrail([]);
        return;
      }
      setTrail((t) => (selected ? [...t, selected].slice(-6) : []));
      setSelected(id);
    },
    [selected],
  );

  /**
   * Caminhada pelo universo: navegar de uma conexão para outra troca o
   * conteúdo do painel e o destaque no canvas, sem fechar e reabrir.
   * Clicar numa palavra já visitada volta até ela e corta o rastro ali.
   */
  const navigate = useCallback(
    (id: UniverseWordId) => {
      setTrail((t) => {
        const at = t.indexOf(id);
        if (at !== -1) return t.slice(0, at);
        return selected ? [...t, selected].slice(-6) : t;
      });
      setSelected(id);
    },
    [selected],
  );

  const close = useCallback(() => {
    setSelected(null);
    setTrail([]);
  }, []);

  /*
   * Se a palavra selecionada ficar sob o painel, o palco desliza o suficiente
   * para trazê-la de volta — deslocamento curto e suave, sem "pulo".
   */
  const stageShift = useMemo(() => {
    if (!selected || size.w === 0 || size.w < 900) return 0;
    const p = positions.get(selected);
    if (!p) return 0;
    const panelEdge = size.w - Math.min(420, size.w * 0.32);
    const overlap = p.x - (panelEdge - 48);
    return overlap > 0 ? -Math.min(overlap, 260) : 0;
  }, [selected, positions, size]);

  return (
    <section
      ref={sectionRef}
      id="universo"
      aria-labelledby="universo-title"
      className="relative w-full overflow-hidden bg-bone"
    >
      <div
        ref={stageRef}
        className="relative h-[100svh] min-h-[560px] w-full transition-transform duration-[700ms] ease-[var(--ease-imo)] motion-reduce:transition-none"
        style={{ transform: `translateX(${stageShift}px)` }}
      >
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden="true" />

        {/* Linhas de conexão entre a palavra ativa e as vizinhas conceituais. */}
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full"
          viewBox={`0 0 ${size.w || 1} ${size.h || 1}`}
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {/* Traço mais fechado que o das órbitas para ler como conexão, não como órbita. */}
          <g
            ref={linesRef}
            stroke="var(--color-ink)"
            strokeWidth={1.3}
            strokeLinecap="round"
            strokeDasharray="1 4"
          >
            {connections.map((c) => (
              <line
                key={`${activeId}-${c.id}`}
                x1={c.from.x}
                y1={c.from.y}
                x2={c.to.x}
                y2={c.to.y}
                data-x1={c.from.x}
                data-y1={c.from.y}
                data-x2={c.to.x}
                data-y2={c.to.y}
                opacity={0}
              />
            ))}
          </g>
        </svg>

        {/* Logo I O — estático, como no vídeo. */}
        {size.w > 0 ? (
          <div
            className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-1/2"
            style={{ left: logoPos.x, top: logoPos.y }}
          >
            <LogoIMO
              className="h-[clamp(88px,15vw,224px)] w-auto text-ink"
              style={{ opacity: selected ? 0.3 : 1, transition: "opacity .5s var(--ease-imo)" }}
            />
          </div>
        ) : null}

        {/* O "+" flutuante do vídeo. */}
        {size.w > 0 ? (
          <span
            data-universe-plus
            aria-hidden="true"
            className="pointer-events-none absolute z-10 select-none text-[clamp(22px,2.6vw,38px)] font-light leading-none text-ink"
            style={{ left: plusPos.x, top: plusPos.y, opacity: selected ? 0.3 : 1 }}
          >
            +
          </span>
        ) : null}

        {/* As 17 palavras — DOM sobre o canvas: selecionáveis, acessíveis, focáveis. */}
        <ul ref={listRef} className="absolute inset-0 z-20 m-0 list-none p-0">
          {universeWords.map((word) => {
            const p = positions.get(word.id);
            if (!p) return null;
            const place = isMobile ? word.mobile : word;
            const isActive = word.id === activeId;
            const isNeighbour =
              activeId !== null &&
              universeWords.find((w) => w.id === activeId)?.neighbors.includes(word.id);
            const dim = selected !== null && !isActive && !isNeighbour;

            return (
              <li
                key={word.id}
                className="absolute"
                style={{
                  left: p.x,
                  top: p.y,
                  transform: `translate(${
                    place.align === "right" ? "calc(-100% - 12px)" : "12px"
                  }, -50%) translateY(${nudges.get(word.id) ?? 0}px)`,
                }}
              >
                {/*
                  * Camada só do GSAP (entrada em stagger): o React controla o
                  * transform do <li> e o peso/opacidade do botão. Escrever
                  * `transform` nos dois lugares faria um sobrescrever o outro.
                  */}
                <span data-universe-word className="block">
                <button
                  type="button"
                  data-word-id={word.id}
                  onClick={() => toggle(word.id)}
                  onPointerEnter={() => !isMobile && setHovered(word.id)}
                  onPointerLeave={() => !isMobile && setHovered(null)}
                  onFocus={() => setHovered(word.id)}
                  onBlur={() => setHovered(null)}
                  aria-expanded={selected === word.id}
                  aria-controls="universe-word-panel"
                  data-cursor="hover"
                  className="block whitespace-nowrap px-1 py-1 text-left text-[clamp(10px,1.05vw,14px)] leading-none text-ink transition-[opacity,font-weight] duration-500"
                  style={{
                    fontWeight: isActive ? 600 : 400,
                    opacity: dim ? 0.38 : 1,
                  }}
                >
                  {word.label}
                </button>
                </span>
              </li>
            );
          })}
        </ul>

        {/* Título, olho-vivo e dica — a semântica do hero. */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 px-6 pb-8 sm:px-10 sm:pb-10">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p
                data-universe-chrome
                className="text-[10px] font-medium uppercase tracking-[0.18em] text-ink-60"
              >
                {hero.eyebrow}
              </p>
              <h1
                id="universo-title"
                data-universe-chrome
                className="imo-section-title mt-3 text-[clamp(1.6rem,6vw,3.4rem)]"
              >
                O UNIVERSO <strong>IMO</strong>
              </h1>
            </div>
            <p
              data-universe-chrome
              className="max-w-[26ch] text-[11px] leading-[1.5] text-ink-60 sm:text-right"
            >
              {hero.hint}
            </p>
          </div>
        </div>
      </div>

      {/*
       * Contêiner permanente: o `aria-controls` das 17 palavras aponta para
       * um id que precisa existir mesmo com o painel fechado.
       */}
      <div id="universe-word-panel">
        <WordPanel
          word={selectedWord}
          trail={trail}
          onNavigate={navigate}
          onClose={close}
        />
      </div>
    </section>
  );
}
