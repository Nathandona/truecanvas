import { CodeRow } from "@/components/code-row";
import { CommandButton } from "@/components/command-button";
import { HeroWires } from "@/components/hero-wires";
import { ShopButton } from "@/components/shop-button";
import { ShopPage, ShopText, TITLE, TITLE_FR, px } from "@/components/shop-page";
import { FirstPhoto } from "@/components/first-photo";
import { Title } from "@/components/title";
import { arrival } from "@/lib/hero-wires";
import type { ReactNode } from "react";

function Name({ x, y, children }: { x: number; y: number; children: ReactNode }) {
  return (
    <p className="absolute text-[13px] leading-[18px] font-medium whitespace-nowrap text-muted" style={{ left: x, top: y }}>
      {children}
    </p>
  );
}

const phoneButton = { left: px(18), top: px(342), width: px(170), height: px(40), fontSize: px(14), borderRadius: px(11) };

/** Every version around the page, placed as on a canvas. Decorative: the code row holds the real controls. */
function Versions() {
  return (
    <div aria-hidden className="hidden lg:block">
      <Name x={20} y={42}>Laptop</Name>
      <ShopPage width={400} height={300} radius={0} position="50% 50%" sizes="400px" priority className="absolute" style={{ left: -60, top: 66, width: 400 }}>
        <ShopText x={84} y={16} size={14} weight={500} light>Atelier Oya</ShopText>
        <ShopText x={84} y={44} size={40} light>{TITLE}</ShopText>
        <ShopButton from="right" delay={arrival("laptop")} className="absolute" style={{ left: 84, top: 146, width: 138, height: 36, fontSize: 14, borderRadius: 11 }} />
      </ShopPage>

      <Name x={20} y={416}>Phone, dark</Name>
      <ShopPage dark photoHeight={236} position="78% 100%" className="absolute" style={{ left: -86, top: 440, width: 206 }}>
        <ShopText x={18} y={258} size={28}>{TITLE}</ShopText>
        <ShopButton from="right" delay={arrival("dark")} className="absolute" style={phoneButton} />
      </ShopPage>

      <Name x={150} y={416}>Phone</Name>
      <ShopPage photoHeight={236} className="absolute" style={{ left: 150, top: 440, width: 206 }}>
        <ShopText x={18} y={16} size={14} weight={500} light>Atelier Oya</ShopText>
        <ShopText x={18} y={258} size={28}>{TITLE}</ShopText>
        <ShopButton from="right" delay={arrival("phone")} className="absolute" style={phoneButton} />
      </ShopPage>

      <Name x={1084} y={42}>Phone, French</Name>
      <ShopPage photoHeight={236} className="absolute" style={{ left: 1084, top: 66, width: 206 }}>
        <ShopText x={18} y={16} size={14} weight={500} light>Atelier Oya</ShopText>
        <ShopText x={18} y={258} size={28}><span lang="fr">{TITLE_FR}</span></ShopText>
        <ShopButton french delay={arrival("french")} className="absolute" style={phoneButton} />
      </ShopPage>

      <Name x={1320} y={42}>Tablet, dark</Name>
      <ShopPage width={330} radius={14} dark photoHeight={236} position="100% 100%" className="absolute" style={{ left: 1320, top: 66, width: 330 }}>
        <ShopText x={20} y={258} size={28}>{TITLE}</ShopText>
        <ShopButton delay={arrival("tablet")} className="absolute" style={{ ...phoneButton, left: 20 }} />
      </ShopPage>

      <Name x={1084} y={556}>Claude is trying another photo</Name>
      <ShopPage width={400} height={300} radius={0} photo="lantern" position="0% 0%" sizes="440px" className="absolute" style={{ left: 1084, top: 580, width: 400 }}>
        <FirstPhoto />
        <ShopText x={24} y={18} size={14} weight={500} light>Atelier Oya</ShopText>
        <ShopText x={24} y={76} size={44} light>{TITLE}</ShopText>
        <ShopButton delay={arrival("photo")} className="absolute" style={{ left: 24, top: 192, width: 138, height: 36, fontSize: 14, borderRadius: 11 }} />
      </ShopPage>

      <Name x={396} y={712}>Claude is trying a closer photo</Name>
      <ShopPage width={312} height={234} radius={0} photo="vase-close" photoWidth={400} photoHeight={300} position="0% 0%" className="absolute" style={{ left: 396, top: 736, width: 312 }}>
        <ShopText x={20} y={20} size={28} light>{TITLE}</ShopText>
        <ShopButton delay={arrival("closer")} className="absolute" style={{ left: 20, top: 98, width: 127, height: 32, fontSize: 13, borderRadius: 11 }} />
      </ShopPage>

      <Name x={732} y={712}>Claude is trying a split layout</Name>
      <div className="page-shadow absolute overflow-clip bg-white" style={{ left: 732, top: 736, width: 312, height: 234 }}>
        <ShopPage width={106} height={234} radius={0} photo="lantern-close" position="62% 50%" className="absolute top-0 left-0" style={{ width: 106 }} />
        <p className="absolute top-5 left-[124px] font-shop text-[28px] leading-[30px] tracking-[-0.02em] whitespace-pre">{TITLE}</p>
        <ShopButton from="right" delay={arrival("split")} className="absolute" style={{ left: 124, top: 98, width: 127, height: 32, fontSize: 13, borderRadius: 11 }} />
      </div>
      <HeroWires />
      {/* where the line leaves the hero */}
      <span data-line="out" className="absolute size-px" style={{ left: 1063.5, top: 830 }} />
    </div>
  );
}

/** On a small screen the line runs down the side and reaches the versions one by one. */
function SmallVersions() {
  return (
    <div aria-hidden className="mt-10 mr-5 ml-9 grid grid-cols-2 gap-4 sm:mx-16 sm:max-w-[600px] lg:hidden">
      <ShopPage photoHeight={236} sizes="50vw" priority>
        <ShopText x={18} y={16} size={14} weight={500} light>Atelier Oya</ShopText>
        <ShopText x={18} y={258} size={28}>{TITLE}</ShopText>
        <ShopButton line="small-phone" waits className="absolute" style={phoneButton} />
      </ShopPage>
      <ShopPage dark photoHeight={236} position="78% 100%" sizes="50vw">
        <ShopText x={18} y={16} size={14} weight={500} light>Atelier Oya</ShopText>
        <ShopText x={18} y={258} size={28}><span lang="fr">{TITLE_FR}</span></ShopText>
        <ShopButton line="small-french" waits french className="absolute" style={phoneButton} />
      </ShopPage>
      <ShopPage width={400} height={280} radius={16} position="50% 60%" sizes="100vw" className="col-span-2">
        <ShopText x={24} y={18} size={16} weight={500} light>Atelier Oya</ShopText>
        <ShopText x={24} y={62} size={44} light>{TITLE}</ShopText>
        <ShopButton line="small-laptop" waits className="absolute" style={{ left: px(24), top: px(180), width: px(160), height: px(44), fontSize: px(16), borderRadius: px(12) }} />
      </ShopPage>
    </div>
  );
}

export function Hero() {
  return (
    <section className="hero-dots overflow-x-clip pt-24 lg:pt-0">
      <div className="hero-stage relative">
        <div className="page-shadow relative mr-5 ml-9 bg-white py-8 sm:mx-16 lg:absolute lg:top-24 lg:left-[396px] lg:mx-0 lg:h-[600px] lg:w-[648px] lg:py-0 lg:pt-11">
          <Title as="h1" onLoad lines={["Change it once,", "and every", "version follows"]} className="px-5 text-[clamp(42px,12vw,82px)] leading-[0.98] font-semibold tracking-[-0.045em] text-balance sm:px-10 lg:text-[82px] lg:leading-[80px] lg:text-wrap" />
          <p className="mt-5 px-5 text-[17px] leading-[27px] text-muted sm:px-11 lg:mt-7 lg:w-[628px] lg:text-[19px] lg:leading-[30px]">
            Truecanvas puts your running React app on a canvas. Every frame is the real page, so one change to a component reaches them all.
          </p>
          <CodeRow />
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4 px-5 sm:px-11 lg:mt-[30px]">
            <CommandButton />
            <p className="text-[15px] leading-6 text-muted">Free and open source, under the MIT license.</p>
          </div>
        </div>
        <Versions />
        <SmallVersions />
      </div>
    </section>
  );
}
