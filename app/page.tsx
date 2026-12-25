import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { CallsToAction } from "@/components/sections/CallsToAction";
import { EveryYear } from "@/components/sections/EveryYear";
import { Format } from "@/components/sections/Format";
import { Hero } from "@/components/sections/Hero";
import { Room } from "@/components/sections/Room";
import { Stats } from "@/components/sections/Stats";
import { Why } from "@/components/sections/Why";
import { WaveDivider } from "@/components/visuals/WaveDivider";

export default function Home() {
  return (
    <>
      <a
        href="#main"
        className="fixed left-4 top-4 z-60 -translate-y-24 rounded-full bg-glass px-5 py-3 text-sm font-medium text-ink focus:translate-y-0"
      >
        Skip to content
      </a>
      <Nav />
      <main id="main" tabIndex={-1} className="overflow-x-clip outline-none">
        <Hero />
        <WaveDivider to="panel" shape={0} />
        <Stats />
        <WaveDivider to="ink" shape={1} />
        <Why />
        <WaveDivider to="panel" shape={2} />
        <Room />
        <WaveDivider to="ink" shape={3} />
        <Format />
        <WaveDivider to="panel" shape={1} />
        <EveryYear />
        <WaveDivider to="ink" shape={0} />
        <CallsToAction />
      </main>
      <WaveDivider to="panel" shape={2} />
      <Footer />
    </>
  );
}
