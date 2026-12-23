import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = { title: "Page not found, Truecanvas" };

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="wrap flex min-h-svh flex-col items-start justify-center gap-7">
        <h1 className="title">This page is not on the canvas</h1>
        <p className="text-lead">The address may have changed. The home page has everything there is to see.</p>
        {/* a full page load: the static 404 can be served from any address */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/" className="button button-dark px-5 text-[16px] font-medium">Back to the home page</a>
      </main>
    </>
  );
}
