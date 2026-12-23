"use client";

import { useEffect, useRef } from "react";
import { arrival, WIRES } from "@/lib/hero-wires";
import { getButton, setColor, settle, useButton } from "@/lib/shared-button";

/** The wires from the code to every version, and the pulse that runs along them on each change. */
export function HeroWires() {
  const ref = useRef<SVGSVGElement>(null);
  const { color, changed } = useButton();
  const seen = useRef(false);

  // The page opens by making the change once, unless the visitor was faster.
  useEffect(() => {
    const opening = setTimeout(() => getButton().changed || setColor("coral"), 900);
    return () => clearTimeout(opening);
  }, []);

  useEffect(() => {
    if (!changed) return;
    const timer = setTimeout(settle, Math.max(...WIRES.map((wire) => arrival(wire.id))) + 150);
    return () => clearTimeout(timer);
  }, [changed]);

  useEffect(() => {
    if (!changed) return;
    if (!seen.current) {
      seen.current = true; // the first change draws the wires themselves
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const runs = [...(ref.current?.querySelectorAll<SVGPathElement>("[data-pulse]") ?? [])].map((path, i) => {
      const { start, duration, length } = WIRES[i];
      const size = 26 / length;
      path.style.strokeDasharray = `${size} 3`;
      return path.animate(
        [
          { strokeDashoffset: size, visibility: "visible" },
          { strokeDashoffset: -1, visibility: "visible" },
        ],
        { duration, delay: start, easing: "cubic-bezier(0.77, 0, 0.175, 1)" },
      );
    });
    return () => runs.forEach((run) => run.cancel());
  }, [color, changed]);

  return (
    <svg ref={ref} viewBox="0 0 1440 920" className="hero-wires pointer-events-none absolute top-0 left-0 h-[920px] w-[1440px]" data-drawn={changed || undefined}>
      {WIRES.map((wire) => (
        <path key={wire.id} d={wire.d} pathLength={1} data-wire style={{ transitionDuration: `${wire.duration}ms`, transitionDelay: `${wire.start}ms` }} />
      ))}
      {WIRES.map((wire) => (
        <path key={wire.id} d={wire.d} pathLength={1} data-pulse />
      ))}
      {WIRES.flatMap((wire) =>
        wire.ports.map(([x, y], i) => (
          <circle key={`${x} ${y}`} cx={x} cy={y} r={4.5} className="port" data-on={changed || undefined} style={{ transitionDelay: `${i === wire.ports.length - 1 ? arrival(wire.id) : wire.start}ms` }} />
        )),
      )}
    </svg>
  );
}
