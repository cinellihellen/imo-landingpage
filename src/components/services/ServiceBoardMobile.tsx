"use client";

import { splitStrong } from "@/lib/text";
import type { ServiceBoardData } from "@/content/imo";

interface ServiceBoardMobileProps {
  board: ServiceBoardData;
  openNode: string | null;
  openItem: number | null;
  onToggleNode: (id: string) => void;
  onToggleItem: (n: number) => void;
}

/**
 * Abaixo de 768px a prancha vira uma timeline vertical com os mesmos
 * círculos e a mesma mecânica de acordeão — nada de scroll horizontal
 * minúsculo.
 */
export function ServiceBoardMobile({
  board,
  openNode,
  openItem,
  onToggleNode,
  onToggleItem,
}: ServiceBoardMobileProps) {
  return (
    <ol className="relative m-0 list-none py-2 pl-0">
      {/* Timeline vertical pontilhada. */}
      <span
        aria-hidden="true"
        className="absolute bottom-6 left-[38px] top-6 w-px"
        style={{
          backgroundImage:
            "repeating-linear-gradient(to bottom, var(--color-ink) 0 1px, transparent 1px 7px)",
        }}
      />

      {board.nodes.map((node) => {
        const open = openNode === node.id;
        const panelId = `m-${board.id}-${node.id}`;

        return (
          <li key={node.id} className="relative pb-10 pl-[74px]">
            {/* Nó sólido na timeline. */}
            <span
              aria-hidden="true"
              className="absolute left-[33px] top-[26px] h-[11px] w-[11px] rounded-full bg-ink"
            />

            <button
              type="button"
              onClick={() => onToggleNode(node.id)}
              aria-expanded={open}
              aria-controls={panelId}
              className="flex w-full items-center gap-4 text-left"
            >
              <span
                aria-hidden="true"
                className="relative flex h-[54px] w-[54px] shrink-0 items-center justify-center rounded-full transition-transform duration-500"
                style={{ transform: open ? "scale(1.08)" : "scale(1)" }}
              >
                <svg viewBox="0 0 54 54" className="absolute inset-0 h-full w-full">
                  <circle
                    cx="27"
                    cy="27"
                    r="26"
                    fill="none"
                    stroke={node.primary ? "var(--color-ink)" : "var(--color-dot)"}
                    strokeWidth={node.primary ? 1.6 : 1.1}
                    strokeLinecap="round"
                    strokeDasharray="1 6"
                    className={open ? "origin-center [animation:imo-spin_44s_linear_infinite]" : ""}
                  />
                </svg>
                <span
                  className="text-[15px] font-light leading-none text-ink transition-transform duration-500"
                  style={{ transform: open ? "rotate(45deg)" : "rotate(0deg)" }}
                >
                  +
                </span>
              </span>
              <span className="imo-node-label text-[12px]">{node.title}</span>
            </button>

            <div
              id={panelId}
              hidden={!open}
              className="pt-5"
              style={{ paddingLeft: 0 }}
            >
              {node.support ? (
                <p className="max-w-[34ch] text-[13px] leading-[1.55] text-ink-60">
                  {node.support}
                </p>
              ) : null}

              {node.items.length > 0 ? (
                <ul className="mt-5 list-none space-y-3 p-0">
                  {node.items.map((item) => {
                    const expanded = openItem === item.n;
                    const parts = splitStrong(item.detail ?? "", item.strong);
                    return (
                      <li key={`${item.n}-${item.title}`}>
                        <button
                          type="button"
                          onClick={() => onToggleItem(item.n)}
                          aria-expanded={expanded}
                          aria-controls={`${panelId}-${item.n}`}
                          className="flex w-full items-center gap-3 text-left"
                        >
                          <span className="w-[18px] shrink-0 text-[12px] font-bold text-ink">
                            {item.n}.
                          </span>
                          {/* Sub-bolha: o mesmo círculo de contorno pontilhado, em escala menor. */}
                          <span
                            aria-hidden="true"
                            className="relative flex h-[30px] w-[30px] shrink-0 items-center justify-center"
                          >
                            <svg viewBox="0 0 30 30" className="h-full w-full">
                              <circle
                                cx="15"
                                cy="15"
                                r="14"
                                fill="none"
                                stroke="var(--color-dot)"
                                strokeWidth="1"
                                strokeLinecap="round"
                                strokeDasharray="1 6"
                              />
                              {expanded ? (
                                <circle cx="15" cy="15" r="3" fill="var(--color-ink)" />
                              ) : null}
                            </svg>
                          </span>
                          <span className="imo-node-label flex-1 text-[10.5px]">{item.title}</span>
                          {item.detail ? null : (
                            <span aria-hidden="true" className="text-[12px] text-ink-60">
                              x
                            </span>
                          )}
                        </button>

                        <div id={`${panelId}-${item.n}`} className="pl-[30px]">
                          {item.detail ? (
                            <p className="mt-1.5 text-[12.5px] leading-[1.5] text-ink">
                              {parts.map((part, i) => (
                                <span key={i} className={part.bold ? "font-bold" : undefined}>
                                  {part.text}
                                </span>
                              ))}
                            </p>
                          ) : null}
                          <p
                            className="overflow-hidden text-[12.5px] leading-[1.55] text-ink-60 transition-all duration-500"
                            style={{
                              maxHeight: expanded ? 260 : 0,
                              opacity: expanded ? 1 : 0,
                              marginTop: expanded ? 8 : 0,
                            }}
                          >
                            {item.expand}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              ) : null}
            </div>
          </li>
        );
      })}

      {/* Seta final da timeline. */}
      <li aria-hidden="true" className="relative h-4 pl-[74px]">
        <svg viewBox="0 0 14 10" className="absolute left-[32px] top-0 h-[10px] w-[14px]">
          <path d="M0 0 L7 10 L14 0 Z" fill="var(--color-ink)" />
        </svg>
      </li>
    </ol>
  );
}
