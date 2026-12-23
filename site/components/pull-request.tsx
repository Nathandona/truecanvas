"use client";

import { BrandLogo } from "@/components/brand-logo";
import { ShopButton } from "@/components/shop-button";
import { ShopPage, ShopText, TITLE, TITLE_FR, px } from "@/components/shop-page";
import { Title } from "@/components/title";
import { colorBefore, useButton } from "@/lib/shared-button";
import { useReached } from "@/lib/use-reached";

const VERSIONS = [{ id: "light" }, { id: "dark", dark: true }, { id: "french", french: true }];

function Row({ name, after = false, reached = false }: { name: string; after?: boolean; reached?: boolean }) {
  return (
    <div className="grid gap-x-5 gap-y-2 sm:grid-cols-[76px_1fr] sm:items-center">
      <p className="text-[16px] leading-6 font-medium text-muted">{name}</p>
      <div className="grid grid-cols-3 gap-3 sm:gap-5">
        {VERSIONS.map(({ id, dark, french }, i) => (
          <ShopPage key={id} width={168} height={222} radius={16} dark={dark} photo="cups" photoHeight={120} position="50% 100%" sizes="200px">
            <ShopText x={14} y={131} size={18}>{french ? <span lang="fr">{TITLE_FR}</span> : TITLE}</ShopText>
            <ShopButton untouched={!after || !reached} french={french} delay={after ? i * 70 : 0} className="absolute" style={{ left: px(14), top: px(179), width: px(140), height: px(29), fontSize: px(12), borderRadius: px(8) }} />
          </ShopPage>
        ))}
      </div>
    </div>
  );
}

export function PullRequest() {
  const reached = useReached("diff");
  const { color, changed } = useButton();
  const now = changed ? color : "coral";

  return (
    <section className="wrap flex flex-col justify-between gap-12 py-20 lg:flex-row lg:items-center lg:py-[110px]">
      <div className="flex flex-col gap-7 lg:w-[460px]">
        <Title lines={["One line of code,", "every version", "reviewed"]} />
        <p className="text-lead lg:w-[420px]">
          Truecanvas opens the pull request from the canvas, with every changed frame shown before and after. Your team reviews the design in the same place as the code.
        </p>
      </div>
      <div className="flex max-w-[640px] flex-col gap-6 lg:w-[min(640px,52%)]">
        <p className="flex items-center gap-3 text-[20px] leading-7 font-semibold tracking-[-0.02em] sm:text-[22px]">
          <BrandLogo name="github" size={24} mono />
          Make the reserve button {now}
        </p>
        <div className="font-mono text-[15px] sm:text-[17px]">
          <p className="flex h-10 items-center pl-4 text-[15px] text-muted">components/reserve.tsx</p>
          <p className="flex h-10 items-center pl-4 whitespace-pre text-muted">{`- <Button color="${colorBefore(now)}">`}</p>
          <p data-line="diff" className="flex h-12 items-center bg-coral-tint pl-4 font-semibold whitespace-pre text-coral-ink">{`+ <Button color="${now}">`}</p>
        </div>
        <div aria-hidden className="flex flex-col gap-4">
          <Row name="Before" />
          <Row name="After" after reached={reached} />
        </div>
      </div>
    </section>
  );
}
