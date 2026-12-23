"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { BrandLogo } from "@/components/brand-logo";
import { releaseLine } from "@/components/page-line";
import { ShopButton } from "@/components/shop-button";
import { ShopPage, ShopText, TITLE, px } from "@/components/shop-page";
import { Title } from "@/components/title";
import { LINE_EVENT, useReached } from "@/lib/use-reached";

const STEPS = [
  { tool: "get_selection", detail: "Button on the phone" },
  { tool: "set_class_name", detail: "w-full h-14" },
  { tool: "screenshot_frame", detail: "Phone and Phone, dark" },
];
const REQUEST = "“This button gets lost on a phone. Make it full width and easier to tap.”".split(" ");
const RESULT = "The button now fills the width and is 56 pixels tall. I checked it on the phone in light and dark.".split(" ");

/** 0: not started, 1 to 3: the step Claude is on, 4: done */
type Stage = 0 | 1 | 2 | 3 | 4;

function Phone({ name, line, dark, stage }: { name: string; line: string; dark?: boolean; stage: Stage }) {
  const wired = useReached(line);

  return (
    <div className="w-[62%] shrink-0 sm:w-[270px]">
      <p className="mb-1.5 text-[13px] leading-[18px] font-medium text-muted">{name}</p>
      <div className="relative">
        <ShopPage width={270} height={520} radius={34} dark={dark} photo="bowls" photoHeight={322} position="50% 100%" sizes="290px">
          <ShopText x={22} y={20} size={16} weight={500} light>Atelier Oya</ShopText>
          <ShopText x={22} y={346} size={37}>{TITLE}</ShopText>
          <div className="agent-button absolute" data-full={(stage >= 2 && wired) || undefined} data-selected={stage === 1 || undefined} style={{ left: px(22), top: px(440), width: px(226), height: px(56) }}>
            <ShopButton line={line} waits className="size-full" style={{ fontSize: px(16), borderRadius: px(14) }} />
          </div>
        </ShopPage>
        <span aria-hidden className="shutter" data-on={stage === 3 || undefined} />
      </div>
    </div>
  );
}

export function Agent() {
  const row = useRef<HTMLLIElement>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const [stage, setStage] = useState<Stage>(0);

  useEffect(() => {
    const el = row.current;
    if (!el) return;
    const later = (run: () => void, ms: number) => timers.current.push(setTimeout(run, ms));
    // The line reaches the change: Claude looks first, then edits, then checks its work.
    // When the line goes back up, all of it is undone, ready to play again.
    const run = () => {
      timers.current.forEach(clearTimeout);
      timers.current = [];
      if (!el.hasAttribute("data-on")) {
        el.removeAttribute("data-go");
        setStage(0);
        return;
      }
      setStage(1);
      later(() => {
        setStage(2);
        releaseLine(el);
      }, 900);
      later(() => setStage(3), 2600);
      later(() => setStage(4), 3400);
    };
    if (el.hasAttribute("data-on")) queueMicrotask(run);
    el.addEventListener(LINE_EVENT, run);
    return () => {
      el.removeEventListener(LINE_EVENT, run);
      timers.current.forEach(clearTimeout);
    };
  }, []);

  const goTo = (step: number) => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setStage(step as Stage);
    if (step >= 2) releaseLine(row.current);
    if (step === 3) timers.current.push(setTimeout(() => setStage(4), 900));
  };

  return (
    <section data-line="agent" className="wrap pt-24 pb-8 lg:pt-[130px] lg:pb-[60px]">
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <Title lines={["Ask your agent, and watch", "it work on the real page"]} />
        <p className="text-lead lg:w-[400px] lg:shrink-0">
          Claude Code sees what you select, edits the component and checks the result in a screenshot. You can step in at any moment.
        </p>
      </div>

      <div className="mt-12 flex flex-col justify-between gap-12 lg:mt-10 lg:h-[600px] lg:flex-row lg:pt-11">
        <div className="lg:w-[480px] lg:pt-6">
          <p className="request text-[24px] leading-[33px] font-medium tracking-[-0.02em] text-balance lg:text-[28px] lg:leading-[38px]">
            {REQUEST.map((word, i) => (
              <span key={i} style={{ "--at": `${((i / REQUEST.length) * 22).toFixed(1)}%` } as CSSProperties}>
                {word}{" "}
              </span>
            ))}
          </p>
          <p className="mt-10 flex items-center gap-2.5 text-[17px] leading-6 font-semibold">
            <BrandLogo name="claude" size={22} mono />
            Claude Code
          </p>
          <ol className="mt-4">
            {STEPS.map(({ tool, detail }, i) => (
              <li key={tool} ref={i === 1 ? row : undefined} data-line={i === 1 ? "row" : undefined} className="-mx-3 lg:-mx-4">
                <button type="button" onClick={() => goTo(i + 1)} className="agent-step" data-state={stage === i + 1 ? "now" : stage > i + 1 ? "done" : "next"} data-change={i === 1 || undefined}>
                  <span className="font-mono font-medium">{tool}</span>
                  <span className={i === 1 ? "font-mono font-semibold" : ""}>{detail}</span>
                </button>
              </li>
            ))}
          </ol>
          <p className="mt-7 text-[18px] leading-7 text-muted lg:w-[460px]">
            {RESULT.map((word, i) => (
              <span key={i} className="agent-word" data-on={stage === 4 || undefined} style={{ transitionDelay: stage === 4 ? `${i * 45}ms` : "0ms" }}>
                {word}{" "}
              </span>
            ))}
          </p>
        </div>
        <div aria-hidden className="flex gap-4 sm:gap-[42px]">
          <Phone name="Phone" line="phone" stage={stage} />
          <Phone name="Phone, dark" line="dark" dark stage={stage} />
        </div>
      </div>
    </section>
  );
}
