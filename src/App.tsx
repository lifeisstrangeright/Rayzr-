import { lazy, Suspense, useEffect, useState } from 'react';
import { ContactSection } from './components/ContactSection';
import { FaqSection } from './components/FaqSection';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { IndustryShowcase } from './components/IndustryShowcase';
import { Navbar } from './components/Navbar';
import { PortfolioSection } from './components/PortfolioSection';
import { PricingSection } from './components/PricingSection';
import { QuoteCalculator, QuoteEstimatePayload } from './components/QuoteCalculator';
import { ServicesSection } from './components/ServicesSection';
import { WhyProcessFounder } from './components/WhyProcessFounder';
import { IndustryId, PackageId } from './config/siteConfig';

const EmberOakTemplate = lazy(() => import('./templates/EmberOakTemplate'));
const DailyGrindTemplate = lazy(() => import('./templates/DailyGrindTemplate'));
const IronDistrictTemplate = lazy(() => import('./templates/IronDistrictTemplate'));
const MaisonLuxeTemplate = lazy(() => import('./templates/MaisonLuxeTemplate'));

type DemoSlug = 'ember-and-oak' | 'the-daily-grind' | 'iron-district' | 'maison-luxe';

const DEMO_META: Record<DemoSlug, { title: string; industry: IndustryId }> = {
  'ember-and-oak': {
    title: 'Ember & Oak — Concept Demo | Rayzr Digital',
    industry: 'restaurants',
  },
  'the-daily-grind': {
    title: 'The Daily Grind — Concept Demo | Rayzr Digital',
    industry: 'cafes',
  },
  'iron-district': {
    title: 'Iron District — Concept Demo | Rayzr Digital',
    industry: 'gyms',
  },
  'maison-luxe': {
    title: 'Maison Luxe — Concept Demo | Rayzr Digital',
    industry: 'salons',
  },
};

const AGENCY_TITLE = 'Rayzr Digital – Design Beyond Ordinary';

function parseDemoRoute(hash: string): DemoSlug | null {
  const match = hash.match(/^#\/demo\/(ember-and-oak|the-daily-grind|iron-district|maison-luxe)$/);
  return match ? (match[1] as DemoSlug) : null;
}

export default function App() {
  const [activeDemo, setActiveDemo] = useState<DemoSlug | null>(() =>
    typeof window !== 'undefined' ? parseDemoRoute(window.location.hash) : null
  );
  const [selectedIndustry, setSelectedIndustry] = useState<IndustryId | ''>('');
  const [selectedPackage, setSelectedPackage] = useState<PackageId | ''>('');
  const [quotePayload, setQuotePayload] = useState<QuoteEstimatePayload | null>(null);

  useEffect(() => {
    const syncHash = () => setActiveDemo(parseDemoRoute(window.location.hash));
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, []);

  // Keep fictional demo routes excluded from search indexing while preserving agency SEO
  useEffect(() => {
    const robotsMeta = document.querySelector('meta[name="robots"]');
    if (activeDemo) {
      document.title = DEMO_META[activeDemo].title;
      robotsMeta?.setAttribute('content', 'noindex, nofollow');
    } else {
      document.title = AGENCY_TITLE;
      robotsMeta?.setAttribute('content', 'index, follow');
    }
  }, [activeDemo]);

  const scrollToContact = () => {
    window.setTimeout(() => {
      const el = document.getElementById('contact');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  };

  const handleBackToAgency = () => {
    window.location.hash = '#work';
    setActiveDemo(null);
    window.setTimeout(() => {
      const el = document.getElementById('work');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  };

  const handleGetSimilarFromDemo = (industry: IndustryId) => {
    setSelectedIndustry(industry);
    window.location.hash = '#contact';
    setActiveDemo(null);
    scrollToContact();
  };

  const handleSelectIndustry = (industry: IndustryId) => {
    setSelectedIndustry(industry);
    scrollToContact();
  };

  const handleSelectPackage = (pkg: PackageId) => {
    setSelectedPackage(pkg);
    scrollToContact();
  };

  const handleApplyQuote = (quote: QuoteEstimatePayload) => {
    setQuotePayload(quote);
    scrollToContact();
  };

  if (activeDemo) {
    const demoProps = {
      onBackToAgency: handleBackToAgency,
      onGetSimilar: () => handleGetSimilarFromDemo(DEMO_META[activeDemo].industry),
    };

    return (
      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center bg-[#08080A] text-sm text-[#A8ADB8]">
            Loading template preview...
          </div>
        }
      >
        {activeDemo === 'ember-and-oak' && <EmberOakTemplate {...demoProps} />}
        {activeDemo === 'the-daily-grind' && <DailyGrindTemplate {...demoProps} />}
        {activeDemo === 'iron-district' && <IronDistrictTemplate {...demoProps} />}
        {activeDemo === 'maison-luxe' && <MaisonLuxeTemplate {...demoProps} />}
      </Suspense>
    );
  }

  return (
    <div className="min-h-screen bg-[#08080A] text-[#F5F4F0]">
      <Navbar />
      <main>
        <HeroSection />
        <IndustryShowcase onSelectIndustryEnquiry={handleSelectIndustry} />
        <PortfolioSection onEnquireSimilar={handleSelectIndustry} />
        <ServicesSection />
        <PricingSection onSelectPackage={handleSelectPackage} />
        <QuoteCalculator onApplyToContact={handleApplyQuote} />
        <WhyProcessFounder />
        <FaqSection />
        <ContactSection
          preselectedIndustry={selectedIndustry}
          preselectedPackage={selectedPackage}
          quotePayload={quotePayload}
        />
      </main>
      <Footer />
      <FloatingWhatsApp />
    </div>
  );
}
