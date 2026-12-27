import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  BarChart3,
  CheckCircle2,
  Clock,
  Coffee,
  Package,
  QrCode,
  Sparkles,
  Users,
} from 'lucide-react';
import { DemoReturnBar } from './components/DemoReturnBar';
import { SpiralShowcaseConfig, SpiralShowcaseExperience } from './components/SpiralShowcaseExperience';
import { SharedDemoProps } from './types';

const BREWCRM_SHOWCASE: SpiralShowcaseConfig = {
  id: 'bc',
  modelKind: 'tablet',
  brandTop: 'BREW',
  brandBottom: 'CRM',
  brandAriaLabel: 'BrewCRM navigation',
  navLinks: [
    { label: 'Home', href: '#bc-top' },
    { label: 'Modules', href: '#bc-modules' },
    { label: 'Console', href: '#bc-showcase' },
    { label: 'Workflow', href: '#bc-live' },
    { label: 'Enquiry', href: '#bc-visit' },
  ],
  navCtaLabel: 'Try Demo',
  navCtaHref: '#bc-live',
  displayFont: '"Bricolage Grotesque", "Manrope", sans-serif',
  logoFont: '"Bricolage Grotesque", "Manrope", sans-serif',
  palette: {
    bg: '#0E0C0A',
    bgDim: '#191411',
    ink: '#F4EDE3',
    head: '#F4EDE3',
    muted: '#B5A595',
    accent: '#E09F5A',
    accentText: '#0E0C0A',
    outlineStroke: 'rgba(224, 159, 90, 0.56)',
    splashBg: '#0E0C0A',
    splashVignette: 'rgba(0,0,0,0.48)',
    splashDropTint: '#7C4B24',
    splashDropRim: 'rgba(255,232,202,0.85)',
    splashBands: ['#5B3517', '#B27234', '#E09F5A', 'rgba(255,244,228,0.94)'],
    splashDropBlob: '#E09F5A',
    orbitCore: 0xfff6ea,
    orbitMid: 0xe09f5a,
    orbitOuter: 0x9c6128,
    ribBg: 'rgba(28, 22, 17, 0.96)',
    ribText: '#F4EDE3',
    ribSheen: 'rgba(224, 159, 90, 0.68)',
    scrimCss:
      'radial-gradient(ellipse 68% 62% at 38% 52%, rgba(14,12,10,0.16) 0%, rgba(14,12,10,0.74) 100%), linear-gradient(to bottom, rgba(14,12,10,0.74) 0%, rgba(14,12,10,0.18) 38%, rgba(14,12,10,0.9) 100%)',
    keyLightHex: 0xfff0dd,
    rimLightHex: 0xe09f5a,
    exposureFrom: 0.72,
    exposureTo: 1.06,
  },
  images: {
    primary: '/art/brewcrm_espresso_bar.webp',
    primaryAlt: 'Espresso counter representing BrewCRM independent café software',
    secondary: '/art/daily_grind_pourover.webp',
    secondaryAlt: 'Hand-poured coffee brewed while BrewCRM syncs orders',
  },
  headlineLine1: 'CAFÉS IN',
  headlineLine2: 'sync.',
  specLine: 'POS · QR ORDERS · LOYALTY',
  outlineWord: 'FLOW',
  scrollCue: 'Scroll to inspect BrewCRM ↓',
  stageCtaLabel: 'Explore Live Preview',
  stageCtaHref: '#bc-live',
  ribTags: ['LIVE ORDER SYNC', 'LOYALTY STAMPS', 'QR TABLES', 'BEAN STOCK'],
  defaultIndex: 2,
  items: [
    { name: 'Table POS', badge: 'INSTANT', notes: 'Table POS · Bills / Splits', subline: 'Fast Counter & Table Billing', primary: '#2D2016', accent: '#E09F5A', ink: '#F4EDE3' },
    { name: 'QR Menu', badge: 'NO APP', notes: 'QR Menu · Scan / Order', subline: 'Guest Browser Ordering', primary: '#251D17', accent: '#D9A773', ink: '#F4EDE3' },
    { name: 'Live Orders', badge: 'REAL-TIME', notes: 'Bar Queue · Brew / Ready', subline: 'Counter & Kitchen Routing', primary: '#312114', accent: '#E8AC67', ink: '#F4EDE3' },
    { name: 'Loyalty', badge: 'REPEAT', notes: 'Rewards · Stamps / Offers', subline: 'Simple Guest Retention', primary: '#291E19', accent: '#C88D56', ink: '#F4EDE3' },
    { name: 'Inventory', badge: 'TRACKED', notes: 'Stock · Beans / Milk', subline: 'Low-Stock Alerts & Usage', primary: '#22211D', accent: '#D4A56A', ink: '#F4EDE3' },
    { name: 'Analytics', badge: 'DAILY', notes: 'Reports · Peaks / Sales', subline: 'Shift & Menu Summaries', primary: '#1E1A18', accent: '#E09F5A', ink: '#F4EDE3' },
  ],
};

interface SampleOrder {
  id: string;
  table: string;
  items: string;
  total: string;
  status: 'Queued' | 'Brewing' | 'Ready';
  age: string;
}

const INITIAL_ORDERS: SampleOrder[] = [
  { id: 'BR-204', table: 'Table 04', items: '2× Flat White · 1× Almond Croissant', total: '₹670', status: 'Brewing', age: '2m ago' },
  { id: 'BR-205', table: 'Takeaway', items: '1× Cardamom Cold Brew', total: '₹260', status: 'Ready', age: '4m ago' },
  { id: 'BR-206', table: 'Table 07', items: '1× Chikmagalur Pour-Over · 1× Sourdough', total: '₹580', status: 'Queued', age: 'Just now' },
  { id: 'BR-207', table: 'Table 02', items: '2× Brown Sugar Cortado', total: '₹440', status: 'Queued', age: '1m ago' },
];

const NEXT_STATUS: Record<SampleOrder['status'], SampleOrder['status']> = {
  Queued: 'Brewing',
  Brewing: 'Ready',
  Ready: 'Queued',
};

const MODULES = [
  {
    icon: Coffee,
    title: 'Bar & Kitchen Queue',
    detail: 'Route espresso, cold bar, and bakery tickets separately so peak-hour mornings stay calm and organised.',
  },
  {
    icon: QrCode,
    title: 'QR Table Ordering',
    detail: 'Guests scan a table card, browse live availability, and send orders without downloading an app.',
  },
  {
    icon: Users,
    title: 'Loyalty & Guest Notes',
    detail: 'Keep stamp progress, repeat favourites, and tasting invites tied neatly to every returning guest.',
  },
  {
    icon: Package,
    title: 'Bean & Milk Stock',
    detail: 'Spot low estate beans, oat milk cartons, and pastry counts before the afternoon rush hits.',
  },
  {
    icon: BarChart3,
    title: 'Daily Shift Reports',
    detail: 'Review best-selling pours, rush-hour windows, and clear end-of-day totals without spreadsheet juggling.',
  },
  {
    icon: Sparkles,
    title: 'Optional Website Sync',
    detail: 'Pair with a Rayzr Digital café website so seasonal menus and loyalty highlights share one consistent story.',
  },
];

export default function BrewCrmTemplate({ onBackToAgency, onGetSimilar }: SharedDemoProps) {
  const [orders, setOrders] = useState<SampleOrder[]>(INITIAL_ORDERS);
  const [filter, setFilter] = useState<'All' | SampleOrder['status']>('All');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  const advanceOrder = (id: string) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === id ? { ...o, status: NEXT_STATUS[o.status] } : o))
    );
  };

  const visibleOrders = filter === 'All' ? orders : orders.filter((o) => o.status === filter);

  return (
    <div className="min-h-screen bg-[#0E0C0A] pb-16 font-[Manrope,sans-serif] text-[#F4EDE3] selection:bg-[#E09F5A] selection:text-[#0E0C0A]">
      <main>
        {/* Spiral splash, scroll stage with 3D spoke tags, and 6-module 3D POS tablet carousel */}
        <SpiralShowcaseExperience config={BREWCRM_SHOWCASE} />

        {/* Modules Overview */}
        <section
          id="bc-modules"
          className="scroll-mt-36 border-t border-[#F4EDE3]/10 bg-[#0E0C0A] py-20 sm:py-24"
        >
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="max-w-2xl">
              <div className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E09F5A]">
                Independent Café Software · Illustrative Showcase
              </div>
              <h2 className="mt-3 font-[Bricolage_Grotesque,Manrope,sans-serif] text-[clamp(2rem,4vw,3.4rem)] font-bold leading-[1.04] tracking-[-0.025em]">
                Built for calm mornings &amp; busy counters.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#B5A595] sm:text-base">
                Created by Sankalpa Chattopadhyay as a standalone café management product to help
                independent cafés move past disconnected spreadsheets and manual order notes.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {MODULES.map((m) => {
                const Icon = m.icon;
                return (
                  <div
                    key={m.title}
                    className="rounded-2xl border border-[#F4EDE3]/12 bg-[#16120F] p-6"
                  >
                    <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#E09F5A]/15 text-[#E09F5A]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h3 className="mt-4 font-[Bricolage_Grotesque,Manrope,sans-serif] text-xl font-semibold text-[#F4EDE3]">
                      {m.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#B5A595]">{m.detail}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Interactive Sample Order Board */}
        <section
          id="bc-live"
          className="scroll-mt-36 border-t border-[#F4EDE3]/10 bg-[#15110E] py-20 sm:py-24"
        >
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div>
                <div className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E09F5A]">
                  Interactive Queue · Sample Demo Data Only
                </div>
                <h2 className="mt-2 font-[Bricolage_Grotesque,Manrope,sans-serif] text-[clamp(2rem,3.6vw,3.1rem)] font-bold tracking-[-0.025em]">
                  Try advancing live bar tickets.
                </h2>
              </div>

              <div className="flex flex-wrap gap-2">
                {(['All', 'Queued', 'Brewing', 'Ready'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    aria-pressed={filter === tab}
                    onClick={() => setFilter(tab)}
                    className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      filter === tab
                        ? 'bg-[#E09F5A] text-[#0E0C0A]'
                        : 'border border-[#F4EDE3]/15 text-[#B5A595] hover:text-[#F4EDE3]'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2">
              {visibleOrders.map((ord) => (
                <div
                  key={ord.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#F4EDE3]/12 bg-[#0E0C0A] p-6"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono text-xs font-semibold text-[#E09F5A]">
                          {ord.id}
                        </span>
                        <span className="text-xs text-[#9C8D7E]">· {ord.table}</span>
                      </div>
                      <p className="mt-2 text-base font-semibold text-[#F4EDE3]">{ord.items}</p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider ${
                        ord.status === 'Ready'
                          ? 'bg-[#3C6E47]/30 text-[#A7E6B3]'
                          : ord.status === 'Brewing'
                            ? 'bg-[#E09F5A]/20 text-[#F2BA78]'
                            : 'bg-[#F4EDE3]/10 text-[#D9CEC1]'
                      }`}
                    >
                      {ord.status}
                    </span>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[#F4EDE3]/10 pt-4">
                    <div className="flex items-center gap-3 text-xs text-[#B5A595]">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-[#E09F5A]" aria-hidden="true" />
                        {ord.age}
                      </span>
                      <span className="font-mono font-semibold text-[#F4EDE3]">{ord.total}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => advanceOrder(ord.id)}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-[#E09F5A]/45 px-4 text-xs font-semibold text-[#E09F5A] transition-colors hover:bg-[#E09F5A] hover:text-[#0E0C0A] cursor-pointer"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Move to {NEXT_STATUS[ord.status]}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Visit / External Product Link */}
        <section
          id="bc-visit"
          className="scroll-mt-36 border-t border-[#F4EDE3]/10 bg-[#0E0C0A] py-20"
        >
          <div className="mx-auto max-w-5xl px-5 text-center sm:px-8">
            <h2 className="font-[Bricolage_Grotesque,Manrope,sans-serif] text-[clamp(2rem,3.6vw,3rem)] font-bold tracking-[-0.025em]">
              Running an independent café?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#B5A595] sm:text-base">
              This interactive screen shows sample BrewCRM workflows. Explore the live BrewCRM
              website or request a custom café setup with Rayzr Digital.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <a
                href="https://brewcrm.online/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#E09F5A] px-7 text-xs font-bold uppercase tracking-wider text-[#0E0C0A] transition-colors hover:bg-[#ECB476]"
              >
                Visit brewcrm.online
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={onGetSimilar}
                className="inline-flex min-h-[46px] items-center justify-center rounded-full border border-[#F4EDE3]/25 px-7 text-xs font-semibold uppercase tracking-wider text-[#F4EDE3] transition-colors hover:border-[#E09F5A] hover:text-[#E09F5A] cursor-pointer"
              >
                Discuss Café Integration
              </button>
            </div>
          </div>
        </section>
      </main>

      <DemoReturnBar
        templateName="BrewCRM"
        onBackToAgency={onBackToAgency}
        onGetSimilar={onGetSimilar}
      />
    </div>
  );
}
