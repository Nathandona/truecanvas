"use client";

import Image from "next/image";
import type { CSSProperties } from "react";
import { ShopButton } from "@/components/shop-button";
import { ShopText, TITLE, px } from "@/components/shop-page";
import { Title } from "@/components/title";
import { photoStyle } from "@/lib/photos";
import { CLIENT_LABEL, DEFAULT_LABEL, swapLabel, useButton } from "@/lib/shared-button";

function Person({ initial, name, children, tone }: { initial: string; name: string; children: string; tone: string }) {
  return (
    <div className="flex gap-3.5">
      <span aria-hidden className={`grid size-[34px] shrink-0 place-items-center rounded-full text-[14px] font-semibold text-white ${tone}`}>
        {initial}
      </span>
      <div className="text-[15px] leading-[23px]">
        <p className="font-semibold">{name}</p>
        <p className="text-muted">{children}</p>
      </div>
    </div>
  );
}

export function ClientReview() {
  const { label } = useButton();
  const applied = label === CLIENT_LABEL;
  return (
    <section data-line="client-section" className="wrap flex flex-col justify-between gap-12 py-16 lg:flex-row lg:items-center lg:gap-10 lg:pt-20 lg:pb-28">
      <div className="relative order-last sm:max-w-[640px] lg:order-first lg:w-[min(740px,60%)] lg:max-w-none">
        <div className="client-page [container-type:inline-size]">
          <div className="relative size-full overflow-clip rounded-[20px] bg-[#1B3FA8]" style={{ "--px": "calc(100cqw / var(--base))" } as CSSProperties}>
            <Image src="/shop/hands.webp" alt="Two hands turning a white clay pot in front of a blue wall" fill sizes="(min-width: 1200px) 850px, 130vw" className="object-cover" style={photoStyle("hands", "right")} />
            <ShopText x={48} y={36} size={22} weight={500} light>Atelier Oya</ShopText>
            <ShopText x={48} y={110} size={76} line={1.03} light>{TITLE}</ShopText>
            <ShopButton line="client" waits className="absolute" style={{ left: px(48), top: px(300), width: px(176), height: px(52), fontSize: px(17), borderRadius: px(14) }} />
          </div>
        </div>
        <div className="comment-thread relative -mt-10 ml-4 flex w-[min(366px,calc(100%-2rem))] flex-col gap-5 rounded-[20px] rounded-tl-[4px] bg-white p-6 lg:absolute lg:-bottom-8 lg:left-[48px] lg:mt-0 lg:ml-0">
          <Person initial="C" name="Your client" tone="bg-[#1B3FA8]">Can this say “Book a visit”? People like to see the pieces first.</Person>
          <Person initial="Y" name="You" tone="bg-ink">Good idea. I will change it once, so the phone gets it too.</Person>
          <button type="button" onClick={() => swapLabel(applied ? DEFAULT_LABEL : CLIENT_LABEL)} className="button button-dark ml-12 h-10 self-start px-4 text-[15px] font-medium">
            {applied ? "Put it back" : "Change it once"}
          </button>
        </div>
      </div>
      <div className="flex flex-col gap-7 lg:w-[380px] lg:shrink-0">
        <Title lines={["Your client", "comments on", "the page itself"]} />
        <p className="text-lead">
          Send a private link on your own domain. They open it in a browser with nothing to install, and their comments appear on your canvas, ready for you or your agent.
        </p>
      </div>
    </section>
  );
}
