import { usePlatform } from "../platform/platform-context";
import {
  ChannelsSection,
  CtaSection,
  Footer,
  ModulesSection,
  PlatformSection,
  PricingSection,
  SimulatorSection,
  TrustSection,
} from "./sections/ContentSections";
import { Hero } from "./sections/Hero";
import { LandingNav } from "./sections/LandingNav";

// A página é uma lista: reordenar ou remover uma secção é editar este array.
const SECTIONS = [
  { id: "hero", Component: Hero, requires: [] },
  { id: "simulator", Component: SimulatorSection, requires: ["tax"] },
  { id: "modules", Component: ModulesSection, requires: [] },
  { id: "platform", Component: PlatformSection, requires: [] },
  { id: "trust", Component: TrustSection, requires: [] },
  { id: "channels", Component: ChannelsSection, requires: [] },
  { id: "pricing", Component: PricingSection, requires: ["plans"] },
  { id: "cta", Component: CtaSection, requires: [] },
];

export default function LandingPage() {
  const { hasModules } = usePlatform();

  return (
    <div className="landing">
      <LandingNav />
      <main>
        {SECTIONS.filter((section) => hasModules(section.requires)).map(({ id, Component }) => (
          <Component key={id} />
        ))}
      </main>
      <Footer />
    </div>
  );
}
