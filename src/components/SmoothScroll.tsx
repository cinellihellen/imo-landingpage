"use client";

import { useEffect } from "react";
import { createLenis } from "@/lib/lenis";
import { ScrollTrigger } from "@/lib/gsap";

/** Monta o Lenis e o mantém sincronizado com o ScrollTrigger. */
export function SmoothScroll() {
  useEffect(() => {
    const destroy = createLenis();
    // Depois que fontes e imagens assentam, as medidas do ScrollTrigger mudam.
    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh).catch(() => undefined);
    window.addEventListener("load", refresh);
    return () => {
      window.removeEventListener("load", refresh);
      destroy();
    };
  }, []);

  return null;
}
