import { Mark } from "@/components/logo";
import { links } from "@/lib/links";

const columns = [
  [["Docs", links.docs], ["MCP tools", links.tools], ["Releases", links.releases], ["npm", links.npm]],
  [["GitHub", links.repo], ["Issues", links.issues], ["Discussions", links.discussions]],
];

export function SiteFooter() {
  return (
    <footer className="wrap flex flex-col gap-20 pt-20 pb-14 lg:h-[600px] lg:justify-between lg:gap-0 lg:pt-24 lg:pb-[72px]">
      <div className="flex flex-col justify-between gap-10 lg:flex-row">
        <div>
          <p className="max-w-[480px] text-[24px] leading-8 font-semibold tracking-[-0.025em] lg:text-[28px] lg:leading-9">
            Truecanvas is open source, so you can read all of it before you run it.
          </p>
          <a href={links.studio} className="footer-link mt-6 inline-flex items-center gap-2.5 text-[16px]">
            <svg width="24" height="24" viewBox="0 0 64 64" aria-hidden>
              <rect width="64" height="64" rx="15" fill="#161616" />
              <path d="M28.6 14h6.8L51 50h-7.4L32 22.4 20.4 50H13z" fill="#fff" />
            </svg>
            Made by Altair Studio
          </a>
        </div>
        <nav aria-label="More" className="grid grid-cols-2 lg:grid-cols-[190px_190px]">
          {columns.map((column, i) => (
            <ul key={i} className="flex flex-col gap-3 text-[18px] leading-[26px]">
              {column.map(([name, href]) => (
                <li key={name}>
                  <a href={href} className="footer-link">{name}</a>
                </li>
              ))}
            </ul>
          ))}
        </nav>
      </div>
      <div aria-hidden className="footer-name flex items-end">
        <Mark size={200} line="mark" />
        <span>Truecanvas</span>
      </div>
    </footer>
  );
}
