"use client";

import type { CSSProperties, ReactNode } from "react";
import { BrandLogo, type BrandName } from "@/components/brand-logo";
import { ShopButton } from "@/components/shop-button";
import { ShopPage, ShopText, TITLE, px } from "@/components/shop-page";
import { useNumbers } from "@/lib/use-numbers";
import { useReached } from "@/lib/use-reached";

/** Rolls to its value when the line comes near, and back when it leaves. Zero has nowhere to roll, which is the point of it. */
function Figure({ value, line, listenTo }: { value: string; line?: string; listenTo?: string }) {
  const rolled = useReached(listenTo);

  return (
    <span data-line={line} className="figure" data-rolled={rolled || undefined}>
      <span className="sr-only">{value}</span>
      <span aria-hidden className="flex">
        {[...value].map((char, i) =>
          /\d/.test(char) && listenTo ? (
            <span key={i} className="figure-digit">
              <span className="invisible">{char}</span>
              <span className="figure-reel" style={{ "--digit": Number(char), transitionDelay: `${i * 60}ms` } as CSSProperties}>
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((digit) => (
                  <span key={digit}>{digit}</span>
                ))}
              </span>
            </span>
          ) : (
            <span key={i}>{char}</span>
          ),
        )}
      </span>
    </span>
  );
}

function Tile({ name, line }: { name: BrandName; line: string }) {
  return (
    <span data-line={line} className="tile">
      <BrandLogo name={name} size={40} mono />
    </span>
  );
}

function Row({ shows, figure, title, children }: { shows: ReactNode; figure: ReactNode; title: string; children: string }) {
  return (
    <div className="grid gap-x-[clamp(24px,5vw,70px)] gap-y-4 lg:grid-cols-[minmax(0,1fr)_minmax(260px,380px)] lg:items-center">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        {shows}
        {figure}
      </div>
      <div>
        <h3 className="text-[24px] leading-[31px] font-semibold tracking-[-0.025em] lg:text-[28px] lg:leading-[34px]">{title}</h3>
        <p className="mt-1.5 max-w-[380px] text-pretty text-[18px] leading-[27px] text-muted">{children}</p>
      </div>
    </div>
  );
}

function SmallPage({ name, icon, line }: { name: string; icon: ReactNode; line?: string }) {
  return (
    <div className="w-[calc(50%-8px)] max-w-[256px] lg:w-[clamp(180px,17.8vw,256px)]">
      <p className="mb-2.5 flex items-center gap-2 text-[15px] leading-[22px] font-medium">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="shrink-0">
          {icon}
        </svg>
        {name}
      </p>
      <ShopPage width={256} height={160} radius={12} photo="closing" position="60% 100%" sizes="320px">
        <ShopText x={18} y={20} size={24} line={1.12} light>{TITLE}</ShopText>
        <ShopButton line={line} waits={Boolean(line)} untouched={!line} className="absolute" style={{ left: px(18), bottom: px(20), width: px(126), height: px(32), fontSize: px(13), borderRadius: px(8) }} />
      </ShopPage>
    </div>
  );
}

export function Numbers() {
  const { downloads, period, tools } = useNumbers();
  return (
    <section aria-label="Truecanvas in numbers" className="wrap flex flex-col gap-16 py-16 lg:gap-0 lg:pt-10 lg:pb-20">
      <Row shows={<Tile name="npm" line="npm" />} figure={<Figure value={downloads} line="downloads" listenTo="npm" />} title="npm downloads in a month">
        {period}
      </Row>
      <Row
        shows={
          <div className="flex gap-4 sm:gap-6 lg:gap-10">
            <Tile name="claude" line="claude" />
            <Tile name="cursor" line="cursor" />
            <Tile name="codex" line="codex" />
          </div>
        }
        figure={<Figure value={tools} line="tools" listenTo="codex" />}
        title="tools for your agent"
      >
        Claude Code, Cursor or Codex can read, edit and check every page.
      </Row>
      <Row
        shows={
          <div className="flex gap-4 lg:gap-[clamp(20px,6vw,96px)]">
            <SmallPage
              name="On your canvas"
              line="canvas"
              icon={
                <>
                  <path d="M20.4999 16.5V8.5C20.4999 6.14298 20.4999 4.96447 19.7676 4.23223C19.0354 3.5 17.8569 3.5 15.4999 3.5H8.49988C6.14286 3.5 4.96434 3.5 4.23211 4.23223C3.49988 4.96447 3.49988 6.14298 3.49988 8.5V16.5" />
                  <path d="M21.9841 20.5H2.01567C1.63273 20.5 1.38367 20.1088 1.55493 19.7764L3.49988 16.5H20.4999L22.4448 19.7764C22.6161 20.1088 22.367 20.5 21.9841 20.5Z" />
                </>
              }
            />
            <SmallPage
              name="In production"
              icon={
                <>
                  <circle cx="12" cy="12" r="10" />
                  <path d="M8 12C8 18 12 22 12 22C12 22 16 18 16 12C16 6 12 2 12 2C12 2 8 6 8 12Z" />
                  <path d="M21 15H3M21 9H3" />
                </>
              }
            />
          </div>
        }
        figure={<Figure value="0" />}
        title="changes in production"
      >
        It only runs while you develop, so your build stays the same.
      </Row>
    </section>
  );
}
