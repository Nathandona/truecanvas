"use client";
import { Canvas, Frame } from "truecanvas";
import { Agent } from "@/components/agent";
import { ClientReview } from "@/components/client-review";
import { Closing } from "@/components/closing";
import { CommandButton } from "@/components/command-button";
import { Hero } from "@/components/hero";
import { Numbers } from "@/components/numbers";
import { PullRequest } from "@/components/pull-request";
import { SiteFooter } from "@/components/site-footer";
import { WorksWith } from "@/components/works-with";

/** Main components: edit one here and every instance in the app follows. */
export default function ComponentsCanvas() {
  return (
    <Canvas>
      <Frame name="CommandButton" x={0} y={0} width={320} component="components/command-button.tsx#CommandButton">
        <div className="p-10">
          <CommandButton />
        </div>
      </Frame>
      <Frame name="Hero" x={400} y={0} width={1440} component="components/hero.tsx#Hero">
        <Hero />
      </Frame>
      <Frame name="WorksWith" x={1920} y={0} width={1440} component="components/works-with.tsx#WorksWith">
        <WorksWith />
      </Frame>
      <Frame name="Agent" x={3440} y={0} width={1440} component="components/agent.tsx#Agent">
        <Agent />
      </Frame>
      <Frame name="PullRequest" x={4960} y={0} width={1440} component="components/pull-request.tsx#PullRequest">
        <PullRequest />
      </Frame>
      <Frame name="ClientReview" x={6480} y={0} width={1440} component="components/client-review.tsx#ClientReview">
        <ClientReview />
      </Frame>
      <Frame name="Numbers" x={8000} y={0} width={1440} component="components/numbers.tsx#Numbers">
        <Numbers />
      </Frame>
      <Frame name="Closing" x={9520} y={0} width={1440} component="components/closing.tsx#Closing">
        <Closing />
      </Frame>
      <Frame name="SiteFooter" x={11040} y={0} width={1440} component="components/site-footer.tsx#SiteFooter">
        <SiteFooter />
      </Frame>
    </Canvas>
  );
}
