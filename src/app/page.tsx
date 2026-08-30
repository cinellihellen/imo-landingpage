import { SmoothScroll } from "@/components/SmoothScroll";
import { Preloader } from "@/components/Preloader";
import { Cursor } from "@/components/Cursor";
import { GrainOverlay } from "@/components/GrainOverlay";
import { ScrollProgress } from "@/components/ScrollProgress";
import { Universe } from "@/components/universe/Universe";
import { Manifesto } from "@/components/Manifesto";
import { Methodology } from "@/components/methodology/Methodology";
import { ServicesSection } from "@/components/services/ServicesSection";
import { ProjectsGrid } from "@/components/projects/ProjectsGrid";
import { Territories } from "@/components/about/Territories";
import { Contact } from "@/components/contact/Contact";

export default function Home() {
  return (
    <>
      {/* Primeiro na ordem de tabulação, antes do indicador de progresso. */}
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[110] focus:bg-ink focus:px-4 focus:py-2 focus:text-bone"
      >
        Pular para o conteúdo
      </a>

      <SmoothScroll />
      <Preloader />
      <Cursor />
      <GrainOverlay />
      <ScrollProgress />

      <main id="conteudo">
        <Universe />
        <Manifesto />
        <Methodology />
        <ServicesSection />
        <ProjectsGrid />
        <Territories />
        <Contact />
      </main>
    </>
  );
}
