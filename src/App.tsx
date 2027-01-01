import { Navbar, Hero, Work, Offer, Studio, Footer } from './Studio';
import { lazy, Suspense, useEffect, useState } from 'react';
import { ContactSection } from './components/ContactSection';
import { QuoteCalculator, QuoteEstimatePayload } from './components/QuoteCalculator';
import { IndustryId, PackageId } from './config/demoOptions';

const Demo = lazy(()=>import('./Demo'));
const Ruh = lazy(()=>import('./Ruh'));
const Yantra = lazy(()=>import('./Yantra'));
type DemoSlug = 'ruh' | 'vayu' | 'copper-table' | 'brew-bloom' | 'iron-district' | 'aura' | 'earth-theory';

const DEMO_META: Record<DemoSlug, { title: string; industry: IndustryId }> = {
  'copper-table': {
    title: 'The Copper Table — Concept Demo | Rayzr Digital',
    industry: 'restaurants',
  },
  'brew-bloom': {
    title: 'Velluto Coffee Atelier — Concept Demo | Rayzr Digital',
    industry: 'cafes',
  },
  'iron-district': {
    title: 'Iron District — Concept Demo | Rayzr Digital',
    industry: 'gyms',
  },
  'aura': {
    title: 'AURA — Concept Demo | Rayzr Digital',
    industry: 'salons',
  },
  ruh: {title: 'Raat by Rūh — Eau de Parfum | Rayzr Digital', industry: 'products'},
  vayu: {title: 'Vāyu — Yantra No. 01 | Rayzr Digital', industry: 'products'},
  'earth-theory': {
    title: 'LOAMY | Garden workwear',
    industry: 'products',
  },
};

const AGENCY_TITLE = 'Rayzr Digital – Design Beyond Ordinary';

function parseDemoRoute(hash: string): DemoSlug | null {
  const match = hash.split("?")[0].replace("ember-and-oak","copper-table").replace("the-daily-grind","brew-bloom").replace("maison-luxe","aura").match(/^#\/demo\/(copper-table|brew-bloom|iron-district|aura|earth-theory|vayu|ruh)$/);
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

  useEffect(() => {
    if (activeDemo !== 'iron-district') return;
    function navigate(event: MessageEvent) {
      const frame = document.querySelector<HTMLIFrameElement>('#copperline');
      if (event.origin !== location.origin || event.source !== frame?.contentWindow) return;
      if (event.data === 'Rayzr Studio') handleBackToAgency();
      if (event.data === 'Get a similar site') handleGetSimilarFromDemo('gyms');
    }
    window.addEventListener('message', navigate);
    return () => window.removeEventListener('message', navigate);
  }, [activeDemo]);

  if (activeDemo === 'iron-district') {
    return <iframe id="copperline" title="Iron District" src="/copperline/"
      style={{position:'fixed', inset:0, width:'100%', height:'100%', border:0, background:'#150b04'}} />;
  }

  if (activeDemo === 'ruh') {
    return <Suspense fallback={<div style={{height:'100svh',background:'#e7deef'}}/>}>
      <Ruh back={handleBackToAgency} quote={()=>handleGetSimilarFromDemo('products')}/>
    </Suspense>;
  }

  if (activeDemo === 'vayu') {
    return <Suspense fallback={<div style={{height:'100svh',background:'#f5efe4'}}/>}>
      <Yantra back={handleBackToAgency} quote={()=>handleGetSimilarFromDemo('products')}/>
    </Suspense>;
  }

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
        <Demo key={activeDemo} slug={activeDemo} {...demoProps}/>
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
