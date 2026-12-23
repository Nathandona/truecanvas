import { Logo } from "@/components/logo";
import { links } from "@/lib/links";

/** Sits over the page like the toolbar of the canvas. */
export function SiteHeader() {
  return (
    <header className="pointer-events-none fixed inset-x-0 top-3 z-50 px-3 sm:top-5">
      <nav aria-label="Main" className="toolbar pointer-events-auto mx-auto flex h-14 max-w-[648px] items-center gap-1 rounded-2xl bg-white pr-2 pl-3.5">
        <a href="#top" aria-label="Truecanvas, back to the top" className="mr-auto flex rounded-md">
          <Logo />
        </a>
        <a href={links.docs} className="nav-link max-sm:hidden">Docs</a>
        <a href={links.releases} className="nav-link max-sm:hidden">Changelog</a>
        <a href={links.repo} className="nav-link">GitHub</a>
        <a href={links.start} className="button button-white h-9 rounded-[10px] px-3.5 text-[15px] font-medium">Get started</a>
      </nav>
    </header>
  );
}
