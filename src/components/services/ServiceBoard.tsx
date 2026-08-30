"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useReducedMotion } from "@/lib/useReducedMotion";
import type { ServiceBoardData } from "@/content/imo";
import { BOARD, layoutBoard } from "./layout";
import { ServiceNode } from "./ServiceNode";
import { ServiceBoardMobile } from "./ServiceBoardMobile";

/** `dataset` devolve `string | undefined`; aqui vira número seguro para o GSAP. */
const num = (v: string | undefined): number => Number(v ?? 0);

interface ServiceBoardProps {
  board: ServiceBoardData;
  isMobile: boolean;
}

/**
 * Renderiza uma prancha inteira a partir dos dados de `imo.ts`.
 * O SVG desenha o vocabulário gráfico (timeline pontilhada, círculos de
 * contorno pontilhado, conectores); os botões são HTML sobreposto.
 */
export function ServiceBoard({ board, isMobile }: ServiceBoardProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const uid = useId().replace(/:/g, "");

  const [openNode, setOpenNode] = useState<string | null>(null);
  const [openItem, setOpenItem] = useState<number | null>(null);
  /** Engrossa o contorno pontilhado no hover — deixa claro que é clicável. */
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);

  const nodes = useMemo(() => layoutBoard(board), [board]);

  // Trocar de prancha zera o estado aberto.
  useEffect(() => {
    setOpenNode(null);
    setOpenItem(null);
  }, [board.id]);

  /* --- a timeline se desenha da esquerda para a direita --- */
  useEffect(() => {
    const root = rootRef.current;
    if (!root || isMobile) return;

    const clip = root.querySelector<SVGRectElement>("[data-timeline-clip]");
    const cards = root.querySelectorAll<HTMLElement>("[data-service-node]");

    if (reduced) {
      if (clip) gsap.set(clip, { attr: { width: BOARD.w } });
      gsap.set(cards, { autoAlpha: 1, y: 0 });
      return;
    }

    const ctx = gsap.context(() => {
      if (clip) {
        gsap.fromTo(
          clip,
          { attr: { width: 0 } },
          {
            attr: { width: BOARD.w },
            duration: 1.5,
            ease: "power2.inOut",
            scrollTrigger: { trigger: root, start: "top 78%", once: true },
          },
        );
      }
      gsap.fromTo(
        cards,
        { autoAlpha: 0, y: 22 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.85,
          stagger: 0.12,
          delay: 0.35,
          scrollTrigger: { trigger: root, start: "top 78%", once: true },
        },
      );
    }, root);

    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, [reduced, isMobile, board.id]);

  /* --- abrir/fechar um nó: crescer, girar o contorno, irradiar sub-bolhas --- */
  useEffect(() => {
    const root = rootRef.current;
    if (!root || isMobile) return;

    const ctx = gsap.context(() => {
      for (const layout of nodes) {
        const open = openNode === layout.node.id;
        const ring = root.querySelector<SVGCircleElement>(`[data-ring="${layout.node.id}"]`);
        const subs = root.querySelectorAll<HTMLElement>(
          `[data-subs="${layout.node.id}"] [data-sub-bubble]`,
        );
        const subRings = root.querySelectorAll<SVGGElement>(
          `[data-subring="${layout.node.id}"] > g`,
        );

        if (ring) {
          gsap.to(ring, {
            attr: { r: layout.r * (open ? 1.1 : 1) },
            strokeWidth: open ? 1.6 : 1.2,
            duration: reduced ? 0.15 : 0.7,
            ease: "power3.out",
          });
          gsap.killTweensOf(ring, "rotation");
          if (open && !reduced) {
            // o contorno pontilhado gira lentamente enquanto o nó está aberto
            gsap.to(ring, {
              rotation: 360,
              duration: 44,
              repeat: -1,
              ease: "none",
              svgOrigin: `${layout.cx} ${layout.cy}`,
            });
          } else {
            gsap.set(ring, { clearProps: "transform,rotation,transformOrigin" });
          }
        }

        if (reduced) {
          gsap.set(subs, { autoAlpha: open ? 1 : 0, scale: 1, x: 0, y: 0 });
          subRings.forEach((g) => gsap.set(g, { autoAlpha: open ? 1 : 0 }));
          continue;
        }

        subs.forEach((sub, i) => {
          gsap.to(sub, {
            autoAlpha: open ? 1 : 0,
            duration: open ? 0.5 : 0.3,
            delay: open ? 0.12 + i * 0.09 : 0,
            ease: "power2.out",
          });
        });

        subRings.forEach((group, i) => {
          const circle = group.querySelector<SVGCircleElement>("circle");
          const line = group.querySelector<SVGLineElement>("line");
          const delay = open ? 0.1 + i * 0.09 : 0;

          gsap.to(group, {
            autoAlpha: open ? 1 : 0,
            duration: open ? 0.45 : 0.28,
            delay,
          });
          if (circle) {
            // Cresce pelo raio: `scale` + `svgOrigin` deixaria matriz residual no SVG.
            const full = num(circle.dataset.r);
            gsap.fromTo(
              circle,
              { attr: { r: open ? full * 0.35 : full } },
              { attr: { r: full }, duration: open ? 0.65 : 0.2, delay, ease: "power3.out" },
            );
          }
          // O conector pontilhado se desenha movendo a ponta — `1 6` é um
          // padrão repetido, então dash-offset não revelaria o traço.
          if (line) {
            gsap.fromTo(
              line,
              { attr: { x2: num(line.dataset.x1), y2: num(line.dataset.y1) } },
              {
                attr: { x2: num(line.dataset.x2), y2: num(line.dataset.y2) },
                duration: open ? 0.55 : 0.2,
                delay,
                ease: "power2.out",
              },
            );
          }
        });
      }
    }, root);

    return () => ctx.revert();
  }, [openNode, nodes, reduced, isMobile]);

  /* --- a sub-bolha aberta cresce e o contorno gira --- */
  useEffect(() => {
    const root = rootRef.current;
    if (!root || isMobile) return;

    const layout = nodes.find((n) => n.node.id === openNode);
    const groups = root.querySelectorAll<SVGGElement>(`[data-subring="${openNode}"] > g`);
    if (!layout || groups.length === 0) return;

    const ctx = gsap.context(() => {
      groups.forEach((group, i) => {
        const circle = group.querySelector<SVGCircleElement>("circle");
        const item = layout.items[i];
        if (!circle || !item) return;

        const active = openItem === item.n;
        gsap.to(circle, {
          attr: { r: item.r * (active ? 1.16 : 1) },
          strokeWidth: active ? 1.7 : 1.1,
          stroke: active ? "var(--color-ink)" : "var(--color-dot)",
          duration: reduced ? 0.15 : 0.55,
          ease: "power3.out",
        });

        gsap.killTweensOf(circle, "rotation");
        if (active && !reduced) {
          gsap.to(circle, {
            rotation: 360,
            duration: 30,
            repeat: -1,
            ease: "none",
            svgOrigin: `${item.cx} ${item.cy}`,
          });
        } else {
          gsap.set(circle, { clearProps: "transform,rotation,transformOrigin" });
        }
      });
    }, root);

    return () => ctx.revert();
  }, [openItem, openNode, nodes, reduced, isMobile]);

  /* --- pulso discreto no primeiro nó: a prancha é clicável --- */
  useEffect(() => {
    const root = rootRef.current;
    if (!root || reduced || isMobile || openNode !== null) return;
    const hintRing = root.querySelector<SVGCircleElement>("[data-hint-ring]");
    if (!hintRing) return;

    const ctx = gsap.context(() => {
      const r = num(hintRing.dataset.r);
      gsap.fromTo(
        hintRing,
        { autoAlpha: 0.5, attr: { r } },
        {
          autoAlpha: 0,
          attr: { r: r * 1.2 },
          duration: 2.1,
          repeat: -1,
          repeatDelay: 1.4,
          ease: "power2.out",
        },
      );
    }, root);
    return () => ctx.revert();
  }, [reduced, isMobile, openNode, board.id]);

  if (isMobile) {
    return (
      <ServiceBoardMobile
        board={board}
        openNode={openNode}
        openItem={openItem}
        onToggleNode={(id) => {
          setOpenNode((c) => (c === id ? null : id));
          setOpenItem(null);
        }}
        onToggleItem={(n) => setOpenItem((c) => (c === n ? null : n))}
      />
    );
  }

  const firstNode = nodes[0];

  return (
    /*
     * Caixa de proporção fixa: cresce pela largura, mas nunca ultrapassa a
     * altura disponível — é assim que a seção inteira cabe numa tela.
     */
    <div
      ref={rootRef}
      className="relative [container-type:inline-size]"
      style={{
        aspectRatio: `${BOARD.w} / ${BOARD.h}`,
        height: "100%",
        width: "100%",
        maxWidth: "100%",
        maxHeight: "100%",
      }}
    >
      <svg
        viewBox={`0 0 ${BOARD.w} ${BOARD.h}`}
        className="absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <clipPath id={`tl-${uid}`}>
            <rect data-timeline-clip x={0} y={0} width={BOARD.w} height={BOARD.h} />
          </clipPath>
        </defs>

        {/* Timeline horizontal pontilhada com nó sólido e seta na ponta. */}
        <g clipPath={`url(#tl-${uid})`}>
          <line
            x1={BOARD.marginX - 40}
            y1={BOARD.timelineY}
            x2={BOARD.w - BOARD.marginX + 22}
            y2={BOARD.timelineY}
            stroke="var(--color-ink)"
            strokeWidth={1.4}
            strokeLinecap="round"
            strokeDasharray="1 6"
          />
          <path
            d={`M ${BOARD.w - BOARD.marginX + 20} ${BOARD.timelineY - 7} L ${BOARD.w - BOARD.marginX + 38} ${BOARD.timelineY} L ${BOARD.w - BOARD.marginX + 20} ${BOARD.timelineY + 7} Z`}
            fill="var(--color-ink)"
          />
          {nodes.map((layout) => (
            <g key={`anchor-${layout.node.id}`}>
              {/* conector vertical pontilhado até a timeline */}
              <line
                x1={layout.cx}
                y1={layout.cy + layout.r}
                x2={layout.cx}
                y2={BOARD.timelineY - 8}
                stroke="var(--color-dot)"
                strokeWidth={1.2}
                strokeLinecap="round"
                strokeDasharray="1 6"
              />
              <circle cx={layout.anchorX} cy={BOARD.timelineY} r={9} fill="var(--color-ink)" />
            </g>
          ))}
        </g>

        {/* Círculos dos nós — contorno pontilhado. */}
        {nodes.map((layout) => {
          const open = openNode === layout.node.id;
          const dimmed = openNode !== null && !open;
          return (
            <g
              key={`ring-${layout.node.id}`}
              style={{ opacity: dimmed ? 0.35 : 1, transition: "opacity .5s var(--ease-imo)" }}
            >
              {layout.index === 0 ? (
                <circle
                  data-hint-ring
                  data-r={layout.r}
                  cx={layout.cx}
                  cy={layout.cy}
                  r={layout.r}
                  fill="none"
                  stroke="var(--color-ink)"
                  strokeWidth={1.2}
                  strokeLinecap="round"
                  strokeDasharray="1 6"
                  opacity={0}
                />
              ) : null}
              <circle
                data-ring={layout.node.id}
                cx={layout.cx}
                cy={layout.cy}
                r={layout.r}
                fill="none"
                stroke={
                  layout.node.primary || hoveredNode === layout.node.id
                    ? "var(--color-ink)"
                    : "var(--color-dot)"
                }
                strokeWidth={hoveredNode === layout.node.id ? 2.2 : layout.node.primary ? 1.8 : 1.2}
                strokeLinecap="round"
                strokeDasharray="1 6"
                style={{ transition: "stroke .3s var(--ease-imo)" }}
              />
            </g>
          );
        })}

        {/* Sub-bolhas e seus conectores pontilhados. */}
        {nodes.map((layout) => (
          <g key={`subring-${layout.node.id}`} data-subring={layout.node.id}>
            {layout.items.map((item) => {
              const dx = item.cx - layout.cx;
              const dy = item.cy - layout.cy;
              const len = Math.hypot(dx, dy) || 1;
              const x1 = layout.cx + (dx / len) * (layout.r + 4);
              const y1 = layout.cy + (dy / len) * (layout.r + 4);
              const x2 = item.cx - (dx / len) * (item.r + 4);
              const y2 = item.cy - (dy / len) * (item.r + 4);
              return (
                <g key={`sub-${item.n}-${item.title}`} opacity={0}>
                  <line
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    data-x1={x1}
                    data-y1={y1}
                    data-x2={x2}
                    data-y2={y2}
                    stroke="var(--color-dot)"
                    strokeWidth={1.1}
                    strokeLinecap="round"
                    strokeDasharray="1 6"
                  />
                  <circle
                    cx={item.cx}
                    cy={item.cy}
                    r={item.r}
                    data-r={item.r}
                    fill="none"
                    stroke="var(--color-dot)"
                    strokeWidth={1.1}
                    strokeLinecap="round"
                    strokeDasharray="1 6"
                  />
                </g>
              );
            })}
          </g>
        ))}
      </svg>

      {/* Camada HTML: botões reais, rótulos e textos. */}
      <div className="absolute inset-0">
        {nodes.map((layout) => (
          <div
            key={`ui-${layout.node.id}`}
            data-service-node
            data-subs={layout.node.id}
            className="absolute inset-0"
          >
            <ServiceNode
              layout={layout}
              boardId={`${board.id}-${uid}`}
              open={openNode === layout.node.id}
              dimmed={openNode !== null && openNode !== layout.node.id}
              hint={layout.node.id === firstNode?.node.id && openNode === null}
              openItem={openNode === layout.node.id ? openItem : null}
              onToggle={() => {
                setOpenNode((c) => (c === layout.node.id ? null : layout.node.id));
                setOpenItem(null);
              }}
              onToggleItem={(n) => setOpenItem((c) => (c === n ? null : n))}
              onHover={setHoveredNode}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
