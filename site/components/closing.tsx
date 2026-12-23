import Image from "next/image";
import { CommandButton } from "@/components/command-button";
import { Title } from "@/components/title";
import { links } from "@/lib/links";
import { photoStyle } from "@/lib/photos";

export function Closing() {
  return (
    <section className="wrap pt-10">
      <div className="relative flex min-h-[600px] [--cloth:72%_50%] lg:[--cloth:50%_50%] overflow-clip rounded-[24px] bg-[#14100D] px-6 py-14 text-white sm:px-12 lg:h-[640px] lg:px-[72px] lg:py-24">
        <Image src="/cloth.webp" alt="Dark cloth joined by a coral thread" fill sizes="(min-width: 1200px) 1360px, 200vw" className="cloth object-cover" style={photoStyle("cloth", "var(--cloth)")} />
        <div className="relative flex flex-col items-start gap-8">
          <Title keepBreaks lines={["Your page", "goes here"]} className="text-[clamp(52px,8vw,96px)] leading-[0.98] font-semibold tracking-[-0.045em]" />
          <p className="max-w-[440px] text-[20px] leading-[31px]">Run one command in your project, and your real page opens on the canvas.</p>
          <div className="flex flex-wrap gap-4">
            <CommandButton tone="white" line="command" />
            <a href={links.docs} className="button button-cloth px-5 text-[16px] font-medium">
              Read the docs
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
