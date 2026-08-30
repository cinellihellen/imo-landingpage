/**
 * Grão de papel: `feTurbulence` num overlay muito sutil (≤ 0.035),
 * sem eventos de ponteiro. Reforça o ar de prancha impressa.
 */
export function GrainOverlay() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[90] hidden md:block"
      style={{ opacity: 0.032, mixBlendMode: "multiply" }}
    >
      <svg className="h-full w-full">
        <filter id="imo-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.85"
            numOctaves={3}
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#imo-grain)" />
      </svg>
    </div>
  );
}
