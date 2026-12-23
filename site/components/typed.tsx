"use client";

import { useEffect, useState } from "react";

const ERASE = 22;
const TYPE = 44;
/** How long the caret stays after the last letter */
const REST = 900;

/**
 * A word that is retyped when it changes, the way an editor would: erase what
 * differs, then type the rest. A new word halfway just changes where it is going.
 */
export function Typed({ children: word }: { children: string }) {
  const [shown, setShown] = useState(word);
  const [caret, setCaret] = useState(false);

  useEffect(() => {
    if (shown === word) {
      const timer = setTimeout(() => setCaret(false), REST);
      return () => clearTimeout(timer);
    }
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const erasing = !word.startsWith(shown);
    const timer = setTimeout(
      () => {
        if (!still) setCaret(true);
        setShown(still ? word : erasing ? shown.slice(0, -1) : word.slice(0, shown.length + 1));
      },
      still ? 0 : erasing ? ERASE : TYPE,
    );
    return () => clearTimeout(timer);
  }, [shown, word]);

  return (
    <>
      <span className="sr-only">{word}</span>
      <span aria-hidden className="typed" data-caret={caret ? (shown === word ? "resting" : "typing") : undefined}>
        {shown}
      </span>
    </>
  );
}
