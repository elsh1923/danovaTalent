import { Navbar } from "@/components/Navbar";
import { IntroOverlay } from "@/components/IntroOverlay";
import { HeroSection } from "@/components/HeroSection";
import { Credentials } from "@/components/Credentials";
import { Storytelling } from "@/components/Storytelling";
import { SolutionExplorer } from "@/components/SolutionExplorer";
import { IndustryExplorer } from "@/components/IndustryExplorer";
import { AcademyExplorer } from "@/components/AcademyExplorer";
import { EmployerPipeline } from "@/components/EmployerPipeline";
import { InsightsCarousel } from "@/components/InsightsCarousel";
import { CtaBanner } from "@/components/CtaBanner";
import { Footer } from "@/components/Footer";
import { HireTalentDialog } from "@/components/HireTalentDialog";
import { WovenRibbon } from "@/components/craft/WovenRibbon";
import { DestinationsMap } from "@/components/craft/DestinationsMap";

export default function Home() {
  return (
    <>
      <a href="#main" className="skip-link">Skip to main content</a>
      <IntroOverlay />
      <Navbar />
      <main id="main" tabIndex={-1} className="outline-none">
        <HeroSection />
        <Credentials />
        <WovenRibbon />
        <Storytelling />
        <SolutionExplorer />
        <IndustryExplorer />
        <AcademyExplorer />
        <DestinationsMap />
        <EmployerPipeline />
        <InsightsCarousel />
        <CtaBanner />
      </main>
      <Footer />
      <HireTalentDialog />
    </>
  );
}
