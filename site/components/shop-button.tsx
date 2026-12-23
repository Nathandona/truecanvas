"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { colorBefore, inFrench, useButton, type ButtonColor } from "@/lib/shared-button";
import { useReached } from "@/lib/use-reached";

export interface ShopButtonProps {
  /** Name the coral line knows this button by */
  line?: string;
  /** Has the new colour only while the line is on it */
  waits?: boolean;
  /** Time the change takes to travel here from the code, in ms */
  delay?: number;
  /** Side the wire comes in from, which is where the new colour starts */
  from?: "left" | "right";
  /** Never receives the change: the version before it, or production */
  untouched?: boolean;
  french?: boolean;
  className?: string;
  style?: CSSProperties;
}

/** The shared button, as one version of the shop shows it. */
export function ShopButton({ line, waits = false, delay = 0, from = "left", untouched = false, french = false, className = "", style }: ShopButtonProps) {
  const { color, label, labelSwaps, changed } = useButton();
  const there = useReached(line);
  const reached = !waits || there;
  const before = changed ? colorBefore(color) : "white";
  const target = untouched || !reached ? before : color;
  // When the line goes back up, the old colour returns from the far side, so the new one leaves with the wire.
  const side = reached ? from : from === "left" ? "right" : "left";
  // Each new colour is painted over the previous one, so quick changes never jump.
  const [coats, setCoats] = useState<{ id: number; color: ButtonColor; from: "left" | "right" }[]>([{ id: 0, color: "white", from }]);

  useEffect(() => {
    const timer = setTimeout(
      () => setCoats((all) => (all[all.length - 1].color === target ? all : [...all, { id: all[all.length - 1].id + 1, color: target, from: side }])),
      delay,
    );
    return () => clearTimeout(timer);
  }, [target, delay, side]);

  const text = untouched ? "Reserve a piece" : label;
  const top = coats[coats.length - 1];
  return (
    <span data-line={line} className={`shop-button ${className}`} style={style}>
      {coats.map((coat) => (
        <span
          key={coat.id}
          className="shop-button-coat"
          data-color={coat.color}
          data-from={coat.id === 0 ? undefined : coat.from}
          onAnimationEnd={() => setCoats((all) => all.filter((other) => other.id >= coat.id))}
        />
      ))}
      <span className="shop-button-label" data-dark={top.color === "black" || undefined}>
        <span key={labelSwaps} className={labelSwaps && !untouched ? "shop-button-swap" : undefined}>
          {french ? inFrench(text) : text}
        </span>
      </span>
    </span>
  );
}
