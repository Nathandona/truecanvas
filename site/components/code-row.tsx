"use client";

import { Typed } from "@/components/typed";
import { COLORS, DEFAULT_LABEL, MAX_LABEL, setColor, typeLabel, useButton } from "@/lib/shared-button";

/** The one line of code. Change its colour or its words, and the whole page follows. */
export function CodeRow() {
  const { color, label } = useButton();
  return (
    <div data-line="code" className="relative mt-7 flex min-h-[58px] flex-col justify-between gap-3 sm:gap-1 sm:flex-row sm:items-center bg-coral-tint py-4 pr-4 pl-5 sm:pl-11 lg:mt-8 lg:pr-2 lg:h-[58px] lg:py-0">
      <code className="flex flex-wrap items-center font-mono text-[16px] leading-7 whitespace-pre lg:flex-nowrap lg:text-[17px]">
        <span>
          {"<Button "}
          <span className="font-semibold text-coral-ink">color=&quot;<Typed>{color}</Typed>&quot;</span>
          {">"}
        </span>
        <span className="flex">
          <input
            aria-label="Text of the button"
            value={label}
            maxLength={MAX_LABEL}
            spellCheck={false}
            autoComplete="off"
            onChange={(event) => typeLabel(event.target.value)}
            onBlur={() => label.trim() || typeLabel(DEFAULT_LABEL)}
            className="code-input"
            style={{ width: `${Math.max(label.length, 1)}ch` }}
          />
          {"</Button>"}
        </span>
      </code>
      <div role="group" aria-label="Color of the button" className="flex shrink-0 max-sm:-ml-2.5">
        {COLORS.map((option) => (
          <button key={option} type="button" aria-label={option} aria-pressed={color === option} onClick={() => setColor(option)} className="swatch">
            <span data-color={option} />
          </button>
        ))}
      </div>
    </div>
  );
}
