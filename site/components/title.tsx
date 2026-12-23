"use client";

import { Fragment, useEffect, useRef, type CSSProperties } from "react";

interface TitleProps {
  as?: "h1" | "h2";
  lines: string[];
  /** Keep the line breaks on small screens too */
  keepBreaks?: boolean;
  /** Plays as soon as the page paints, without waiting for scripts */
  onLoad?: boolean;
  className?: string;
}

/**
 * A heading whose words rise into place when it scrolls in from below. It is
 * plain visible text until this runs, and is only put away again off screen.
 */
export function Title({ as: Tag = "h2", lines, keepBreaks, onLoad, className = "title" }: TitleProps) {
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || onLoad) return;
    const observer = new IntersectionObserver(
      ([{ intersectionRatio, isIntersecting, boundingClientRect }]) => {
        if (!isIntersecting && boundingClientRect.top > 0) el.setAttribute("data-below", "");
        else if (!isIntersecting || intersectionRatio >= 0.6) el.removeAttribute("data-below");
      },
      { threshold: [0, 0.6] },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [onLoad]);

  const before = lines.map((_, i) => lines.slice(0, i).join(" ").split(" ").filter(Boolean).length);
  return (
    <Tag ref={ref} aria-label={lines.join(" ")} className={`rise ${onLoad ? "rise-on-load" : ""} ${className}`}>
      {lines.map((line, i) => (
        <Fragment key={line}>
          {i > 0 && <br className={keepBreaks ? undefined : "hidden lg:block"} />}
          {line.split(" ").map((word, j) => (
            <Fragment key={j}>
              <span className="rise-word">
                <span style={{ "--i": before[i] + j } as CSSProperties}>{word}</span>
              </span>{" "}
            </Fragment>
          ))}
        </Fragment>
      ))}
    </Tag>
  );
}
