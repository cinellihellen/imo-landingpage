"use client";

import { useEffect, useState } from "react";

export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia(query);
    setMatches(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setMatches(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [query]);

  return matches;
}

/** true abaixo de 768px — o corte usado para as versões mobile das seções. */
export const useIsMobile = (): boolean => useMediaQuery("(max-width: 767px)");

/**
 * A prancha de serviços troca para timeline vertical mais cedo, aos 1024px:
 * ela carrega texto dentro de círculos e, abaixo disso, o desenho horizontal
 * ficaria ilegível — melhor a versão vertical do que um diagrama apertado.
 */
export const useIsBoardVertical = (): boolean => useMediaQuery("(max-width: 1023px)");
