import { Navbar, Hero, Work, Offer, Studio, Footer } from './Studio';
import { lazy, Suspense, useEffect, useState } from 'react';
import { ContactSection } from './components/ContactSection';
import { QuoteCalculator, QuoteEstimatePayload } from './components/QuoteCalculator';
import { IndustryId, PackageId } from './config/siteConfig';

const EmberOakTemplate = lazy(() => import('./templates/EmberOakTemplate'));
const DailyGrindTemplate = lazy(() => import('./templates/DailyGrindTemplate'));
const IronDistrictTemplate = lazy(() => import('./templates/IronDistrictTemplate'));
const MaisonLuxeTemplate = lazy(() => import('./templates/MaisonLuxeTemplate'));
const BrewCrmTemplate = lazy(() => import('./templates/BrewCrmTemplate'));

type DemoSlug = 'ember-and-oak' | 'the-daily-grind' | 'iron-district' | 'maison-luxe' | 'brewcrm';

const DEMO_META: Record<DemoSlug, { title: string; industry: IndustryId }> = {
  'ember-and-oak': {
    title: 'Ember & Oak — Concept Demo | Rayzr Digital',
    industry: 'restaurants',
  },
  'the-daily-grind': {
    title: 'Silksong Cafe — Concept Demo | Rayzr Digital',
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
  brewcrm: {
    title: 'BrewCRM — Interactive Concept Demo | Rayzr Digital',
    industry: 'cafes',
  },
};

const AGENCY_TITLE = 'Rayzr Digital – Design Beyond Ordinary';

function parseDemoRoute(hash: string): DemoSlug | null {
  const match = hash.match(/^#\/demo\/(ember-and-oak|the-daily-grind|iron-district|maison-luxe|brewcrm)$/);
  return match ? (match[1] as DemoSlug) : null;
}

export default function App() {
  const [activeDemo, setActiveDemo] = useState<DemoSlug | null>(() =>
    typeof window !== 'undefined' ? parseDemoRoute(window.location.hash) : null
  );
  const [selection,refresh]=useState(0);
  const [selectedIndustry, setSelectedIndustry] = useState<IndustryId | ''>('');
  const [selectedPackage, setSelectedPackage] = useState<PackageId | ''>('');
  const [quotePayload, setQuotePayload] = useState<QuoteEstimatePayload | null>(null);

  useEffect(() => {
    const syncHash = () => setActiveDemo(parseDemoRoute(window.location.hash));
    function section(event: MouseEvent) {
      if(!activeDemo || !(event.target instanceof Element)) return;
      const hash = event.target.closest('a')?.hash;
      if(!hash?.match(/^#(eo|dg|id|ml)-/)) return;
      event.preventDefault();
      const el=document.getElementById(hash.slice(1));
      if(el){ el.tabIndex=-1; el.focus({preventScroll:true}); el.scrollIntoView() }
    }
    document.addEventListener('click',section);
    window.addEventListener('hashchange', syncHash);
    return () => {document.removeEventListener('click',section); window.removeEventListener('hashchange', syncHash)};
  }, [activeDemo]);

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
      if (el) {el.focus({preventScroll:true}); el.scrollIntoView()}
    }, 60);
  };

  const handleBackToAgency = () => {
    window.location.hash = '#work';
    setActiveDemo(null);
    window.setTimeout(() => {
      const el = document.getElementById('work');
      if (el) {el.focus({preventScroll:true}); el.scrollIntoView()}
    }, 60);
  };

  const handleGetSimilarFromDemo = (industry: IndustryId) => {
    refresh(n=>n+1);setSelectedPackage('');setQuotePayload(null); setSelectedIndustry(industry);
    window.location.hash = '#contact';
    setActiveDemo(null);
    scrollToContact();
  };

  const handleSelectIndustry = (industry: IndustryId) => {
    refresh(n=>n+1);setSelectedPackage('');setQuotePayload(null); setSelectedIndustry(industry);
    scrollToContact();
  };

  const handleSelectPackage = (pkg: PackageId) => {
    refresh(n=>n+1);setSelectedIndustry('');setQuotePayload(null); setSelectedPackage(pkg);
    scrollToContact();
  };

  const handleApplyQuote = (quote: QuoteEstimatePayload) => {
    setSelectedPackage('');setSelectedIndustry('');setQuotePayload(quote);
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
        {activeDemo === 'brewcrm' && <BrewCrmTemplate {...demoProps} />}
      </Suspense>
    );
  }

  return (
    <div className="agency" id="top">
      <a className="skip" href="#content">Skip to content</a>
      <Navbar />
      <main id="content">
        <Hero />
        <Work choose={handleSelectIndustry} />
        <Offer choose={handleSelectPackage} />
        <QuoteCalculator onApplyToContact={handleApplyQuote} />
        <Studio />
        <ContactSection
          selection={selection}
          preselectedIndustry={selectedIndustry}
          preselectedPackage={selectedPackage}
          quotePayload={quotePayload}
        />
      </main>
      <Footer />

    </div>
  );
}
