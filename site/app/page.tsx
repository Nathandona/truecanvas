import { Agent } from "@/components/agent";
import { ClientReview } from "@/components/client-review";
import { Closing } from "@/components/closing";
import { Hero } from "@/components/hero";
import { Numbers } from "@/components/numbers";
import { PageLine } from "@/components/page-line";
import { PullRequest } from "@/components/pull-request";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { WorksWith } from "@/components/works-with";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <div id="top" className="relative overflow-x-clip">
        <main>
          <Hero />
          <WorksWith />
          <Agent />
          <PullRequest />
          <ClientReview />
          <Numbers />
          <Closing />
        </main>
        <SiteFooter />
        <PageLine />
      </div>
    </>
  );
}
