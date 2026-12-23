import { BRANDS, BrandLogo, type BrandName } from "@/components/brand-logo";

const TOOLS: BrandName[] = ["next", "vite", "react", "tailwind", "claude", "cursor", "codex", "github"];

export function WorksWith() {
  return (
    <section className="wrap flex flex-col gap-9 pt-20 pb-10 lg:items-center lg:py-16" data-line="content">
      <p className="text-[18px] leading-7 text-pretty text-muted lg:text-center">It runs inside the app you already have, next to the agent you already use.</p>
      <ul className="grid w-full grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-4 lg:flex lg:justify-between">
        {TOOLS.map((name) => (
          <li key={name} className="flex items-center gap-2.5 text-[17px] leading-6 font-semibold tracking-[-0.02em] whitespace-nowrap xl:text-[18px]">
            <BrandLogo name={name} mono decorative />
            {BRANDS[name].title}
          </li>
        ))}
      </ul>
    </section>
  );
}
