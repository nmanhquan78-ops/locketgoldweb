import type { SeasonId } from "./season";

const SEASON_PALETTES: Record<SeasonId, readonly string[]> = {
  christmas: ["#FDE047", "#EF4444", "#22C55E", "#FFFFFF", "#F59E0B"],
  tet: ["#FDE047", "#EF4444", "#FB7185", "#F59E0B"],
  halloween: ["#F97316", "#A855F7", "#FDE047", "#FB7185"],
  normal: ["#FDE047", "#F59E0B", "#1DB954", "#FFFFFF"],
};

// WHY: Uses Web Animations API directly and cleans up each particle on finish so nothing leaks in DOM (CodeFronts div-24 MIT).
export function fireConfettiBurst(
  originX: number,
  originY: number,
  season: SeasonId = "christmas"
): void {
  if (typeof window === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const colors = SEASON_PALETTES[season];
  const container = document.createElement("div");
  container.setAttribute("aria-hidden", "true");
  Object.assign(container.style, {
    position: "fixed",
    left: `${originX}px`,
    top: `${originY}px`,
    width: "0px",
    height: "0px",
    pointerEvents: "none",
    zIndex: "9999",
  });
  document.body.appendChild(container);

  let remaining = 24;
  for (let i = 0; i < 24; i++) {
    const piece = document.createElement("span");
    const angle = (Math.PI * 2 * i) / 24 + (Math.random() - 0.5) * 0.35;
    const distance = 48 + Math.random() * 92;
    const dx = Math.cos(angle) * distance;
    const dy = Math.sin(angle) * distance - 24;
    const rot = (Math.random() - 0.5) * 520;
    const isCircle = i % 3 === 0;

    Object.assign(piece.style, {
      position: "absolute",
      left: "-4px",
      top: "-4px",
      width: isCircle ? "7px" : "9px",
      height: isCircle ? "7px" : "5px",
      borderRadius: isCircle ? "999px" : "2px",
      background: colors[i % colors.length],
      boxShadow: "0 2px 6px rgba(0,0,0,0.35)",
    });

    container.appendChild(piece);
    const anim = piece.animate(
      [
        { transform: "translate3d(0,0,0) scale(0.4) rotate(0deg)", opacity: 1 },
        {
          transform: `translate3d(${dx}px,${dy}px,0) scale(1.05) rotate(${rot}deg)`,
          opacity: 0,
        },
      ],
      {
        duration: 650 + Math.random() * 320,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        fill: "forwards",
      }
    );
    anim.onfinish = () => {
      piece.remove();
      remaining -= 1;
      if (remaining <= 0) container.remove();
    };
  }
}
