import HeroSection from './sections/hero-section/hero-section';
import HowItWorksSection from './sections/how-it-works-section/how-it-works-section';
import RunnerCtaSection from './sections/runner-cta-section/runner-cta-section';
import ServicesSection from './sections/services-section/services-section';
import TrustSafetySection from './sections/trust-safety-section/trust-safety-section';

export function LandingPage() {
  return (
    <>
      <HeroSection />
      <ServicesSection />
      <HowItWorksSection />
      <TrustSafetySection />
      <RunnerCtaSection />
    </>
  );
}

export default LandingPage;
