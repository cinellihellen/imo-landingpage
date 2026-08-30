"use client";

import { useEffect, useState } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

/**
 * Começa em `false` para casar com o HTML do servidor e evitar
 * hydration mismatch; assume o valor real logo após a montagem.
 */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    if (forcedByQuery()) {
      setReduced(true);
      return;
    }
    const mq = window.matchMedia(QUERY);
    setReduced(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return reduced;
}

/** Leitura síncrona, para código imperativo fora do React. */
export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return forcedByQuery() || window.matchMedia(QUERY).matches;
}

/**
 * Atalho de QA (só em desenvolvimento): `?rm=1` força o modo reduzido, para
 * conferir a versão estática da página sem mexer na preferência do sistema.
 */
function forcedByQuery(): boolean {
  if (process.env.NODE_ENV === "production" || typeof window === "undefined") return false;
  return new URLSearchParams(window.location.search).get("rm") === "1";
}
