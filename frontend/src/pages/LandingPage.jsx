import PublicHeader from "../components/layout/PublicHeader";
import PublicFooter from "../components/layout/PublicFooter";
import Hero from "../components/landing/Hero";
import FeatureGrid from "../components/landing/FeatureGrid";
import HowItWorks from "../components/landing/HowItWorks";

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <PublicHeader />

      <main className="w-full flex-1 pt-16">
        <div className="relative w-full overflow-hidden">
          {/* ambient glows */}
          <div className="pointer-events-none absolute -top-40 right-10 -z-10 h-[550px] w-[550px] rounded-full bg-primary/5 blur-3xl" />
          <div className="pointer-events-none absolute -left-32 top-96 -z-10 h-[450px] w-[450px] rounded-full bg-secondary-container/20 blur-3xl" />
          <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8 lg:py-16">
            <Hero />
            <FeatureGrid />
            <HowItWorks />
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
