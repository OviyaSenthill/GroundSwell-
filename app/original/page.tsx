import type { Metadata } from "next";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { CallsToAction } from "@/components/sections/CallsToAction";
import { Definition } from "@/components/sections/Definition";
import { EveryYear } from "@/components/sections/EveryYear";
import { Format } from "@/components/sections/Format";
import { Hero } from "@/components/sections/Hero";
import { Room } from "@/components/sections/Room";
import { Stats } from "@/components/sections/Stats";
import { Why } from "@/components/sections/Why";
import { WaveDivider } from "@/components/visuals/WaveDivider";

/** The previous homepage, kept only so the two designs can be compared. */
export const metadata: Metadata = {
  alternates: { canonical: "/original" },
  robots: { index: false, follow: false },
};

export default function Original() {
  return (
    <>
      <a
        href="#main"
        className="fixed left-4 top-4 z-60 -translate-y-24 rounded-full bg-accent px-5 py-3 text-sm font-medium text-foam focus:translate-y-0"
      >
        Skip to content
      </a>
      <Nav />
      <main id="main" tabIndex={-1} className="overflow-x-clip outline-none">
        <Hero />
        <Definition />
        <Stats />
        <WaveDivider from="deep" to="foam" shape={1} />
        <Why />
        <WaveDivider from="foam" to="tide" shape={2} />
        <Room />
        <WaveDivider from="tide" to="sand" shape={3} />
        <Format />
        <WaveDivider from="sand" to="deep" shape={1} />
        <EveryYear />
        <WaveDivider from="deep" to="foam" shape={0} />
        <CallsToAction />
      </main>
      <WaveDivider from="foam" to="deep" shape={2} />
      <Footer />
    </>
  );
}
