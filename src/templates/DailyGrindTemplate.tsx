import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Clock, MapPin, Menu, MessageSquare, QrCode, X } from 'lucide-react';
import { CafeMenuItem, dailyGrindConfig } from './configs/dailyGrindConfig';
import { lazy, Suspense } from 'react';
const CoffeeScene3D = lazy(async()=>({default:(await import('./components/CoffeeScene3D')).CoffeeScene3D}));
import { DemoReturnBar } from './components/DemoReturnBar';
import { GalleryLightbox } from './components/GalleryLightbox';
import { buildTemplateWhatsAppUrl, SharedDemoProps } from './types';

gsap.registerPlugin(ScrollTrigger);

export default function DailyGrindTemplate({ onBackToAgency, onGetSimilar }: SharedDemoProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [cup,setCup]=useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [category, setCategory] = useState<string>('All');
  const [selectedProduct, setSelectedProduct] = useState<CafeMenuItem | null>(null);
  const [showQrPreview, setShowQrPreview] = useState(false);
  useEffect(()=>{
    if(!selectedProduct&&!showQrPreview)return
    const old=document.activeElement as HTMLElement
    const close=document.querySelector<HTMLButtonElement>('[role=dialog] button')
    close?.focus()
    const keys=(e:KeyboardEvent)=>{
      if(e.key==='Escape'){setSelectedProduct(null);setShowQrPreview(false)}
      if(e.key==='Tab'){e.preventDefault();close?.focus()}
    }
    window.addEventListener('keydown',keys)
    return ()=>{window.removeEventListener('keydown',keys);old?.focus({preventScroll:true})}
  },[selectedProduct,showQrPreview]);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  useEffect(() => {
    window.scrollTo({top:0,behavior:'instant'});
    const ctx = gsap.context(() => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      gsap.fromTo(
        '.dg-stage',
        { y: 20, opacity: 0.72 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          stagger: 0.1,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: '.dg-story-row',
            start: 'top 80%',
            once: true,
          },
        }
      );
    }, rootRef);
    return () => ctx.revert();
  }, []);

  const filteredMenu = useMemo(
    () =>
      category === 'All'
        ? dailyGrindConfig.menu
        : dailyGrindConfig.menu.filter((item) => item.category === category),
    [category]
  );

  const seasonalItems = useMemo(
    () => dailyGrindConfig.menu.filter((i) => i.seasonal),
    []
  );

  const waUrl = buildTemplateWhatsAppUrl(
    dailyGrindConfig.contact.whatsappNumber,
    `Hi ${dailyGrindConfig.brand.name}, I would like to enquire about your menu or coffee events.`
  );

  return (
    <div
      ref={rootRef}
      className="min-h-screen bg-[#F6F0E4] pb-16 text-[#161B18] selection:bg-[#10241C] selection:text-[#F6F0E4]"
    >
      {/* Navigation */}
      <header onKeyDown={e=>{if(e.key==='Escape'){setMobileMenuOpen(false);e.currentTarget.querySelector<HTMLButtonElement>('button[aria-expanded]')?.focus()}}} className="sticky top-0 z-40 border-b border-[#10241C]/12 bg-[#F6F0E4]/95">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-5 sm:px-8">
          <a
            href="#dg-top"
            className="font-display text-lg font-bold tracking-tight text-[#10241C] whitespace-nowrap shrink-0"
          >
            {dailyGrindConfig.brand.name}
          </a>

          <nav
            aria-label="The Daily Grind navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#47544D]"
          >
            <a href="#dg-story" className="hover:text-[#10241C] whitespace-nowrap shrink-0">
              Our Craft
            </a>
            <a href="#dg-menu" className="hover:text-[#10241C] whitespace-nowrap shrink-0">
              Menu
            </a>
            <a href="#dg-events" className="hover:text-[#10241C] whitespace-nowrap shrink-0">
              Events &amp; Loyalty
            </a>
            <a href="#dg-visit" className="hover:text-[#10241C] whitespace-nowrap shrink-0">
              Visit
            </a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setShowQrPreview(true)}
              className="hidden sm:inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#10241C] px-4 py-2 text-xs font-semibold text-[#F6F0E4] hover:bg-[#5C3B28] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
              QR Menu
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-expanded={mobileMenuOpen}
              aria-label="Toggle café menu"
              className="inline-flex md:hidden h-10 w-10 items-center justify-center rounded-md border border-[#10241C]/20 text-[#10241C]"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#10241C]/12 bg-[#F6F0E4] px-5 py-4">
            <nav className="flex flex-col gap-2 text-sm font-medium text-[#10241C]">
              {[
                { label: 'Our Craft', href: '#dg-story' },
                { label: 'Menu', href: '#dg-menu' },
                { label: 'Events & Loyalty', href: '#dg-events' },
                { label: 'Gallery', href: '#dg-gallery' },
                { label: 'Visit Us', href: '#dg-visit' },
              ].map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2 border-b border-[#10241C]/10"
                >
                  {l.label}
                </a>
              ))}
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setShowQrPreview(true);
                }}
                className="mt-2 inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full bg-[#10241C] text-xs font-semibold text-[#F6F0E4]"
              >
                <QrCode className="h-3.5 w-3.5" />
                Open QR Menu Preview
              </button>
            </nav>
          </div>
        )}
      </header>
      <main>

      {/* Split Forest-Green Hero with Interactive 3D Coffee Element */}
      <section id="dg-top" className="bg-[#10241C] text-[#F6F0E4]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-5 py-16 sm:px-8 lg:grid-cols-12 lg:py-20">
          <div className="lg:col-span-6">
            <div className="text-xs font-medium text-[#C8B9A0]">
              {dailyGrindConfig.brand.subtitle}
            </div>
            <h1 className="mt-4 font-display text-[clamp(2.5rem,5vw,4.35rem)] font-bold leading-[1.03] tracking-[-0.03em] text-[#F6F0E4]">
              Slow pours.<br/><em>Good mornings.</em>
            </h1>
            <p className="mt-5 max-w-lg text-base leading-[1.7] text-[#CAD6CF]">
              {dailyGrindConfig.brand.tagline} Crafted for independent mornings, weekend cuppings,
              and warm community tables.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="#dg-menu"
                className="inline-flex min-h-[46px] items-center justify-center rounded-full bg-[#F6F0E4] px-6 py-3 text-xs font-semibold text-[#10241C] hover:bg-[#E3D4B7] transition-colors whitespace-nowrap shrink-0"
              >
                Explore Digital Menu
              </a>
              <a
                href="#dg-visit"
                className="inline-flex min-h-[46px] items-center justify-center rounded-full border border-[#F6F0E4]/30 px-6 py-3 text-xs font-medium text-[#F6F0E4] hover:border-[#E3D4B7] transition-colors whitespace-nowrap shrink-0"
              >
                Hours &amp; Location
              </a>
            </div>
          </div>

          <div className="relative h-[320px] w-full sm:h-[380px] lg:col-span-6 lg:h-[440px]">
            {cup ? <Suspense fallback="Loading cup…"><CoffeeScene3D /></Suspense> : <img className="pour" alt="Coffee brewed by hand" src={dailyGrindConfig.images.pourover}/>}
            <button className="cup" onClick={()=>setCup(!cup)}>{cup?'View photograph':'View 3D cup'}</button>
          </div>
        </div>
      </section>

      {/* 4-Stage Coffee Storytelling Sequence */}
      <section id="dg-story" className="py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="dg-story-row grid grid-cols-1 gap-6 sm:grid-cols-2">
                {dailyGrindConfig.storySequence.map((s) => (
                  <div
                    key={s.step}
                    className="dg-stage rounded-xl border border-[#10241C]/12 bg-[#EFE7D7] p-6"
                  >
                    <div className="font-mono text-xs text-[#5C3B28]">
                      {s.step} · {s.stage}
                    </div>
                    <h2 className="mt-2 font-display text-xl font-bold text-[#10241C]">
                      {s.title}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-[#46534C]">{s.body}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="overflow-hidden rounded-xl lg:col-span-5">
              <img
                src={dailyGrindConfig.images.pourover}
                alt="Hand-poured filter coffee into ceramic V60 dripper"
                loading="lazy"
                referrerPolicy="no-referrer"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Digital Menu */}
      <section
        id="dg-menu"
        className="border-t border-[#10241C]/12 bg-[#EFE7D7] py-20 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <div className="text-xs font-medium text-[#5C3B28]">
                Digital Menu · Concept Demonstration Prices
              </div>
              <h2 className="mt-2 font-display text-[clamp(2rem,3.6vw,3.1rem)] font-bold tracking-[-0.025em] text-[#10241C]">
                Brewed &amp; baked daily.
              </h2>
            </div>

            <div
              role="group"
              aria-label="Café menu categories"
              className="flex flex-wrap gap-1 rounded-full bg-[#E3D9C4] p-1"
            >
              {dailyGrindConfig.menuCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"

                  aria-pressed={category === cat}
                  onClick={() => setCategory(cat)}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    category === cat
                      ? 'bg-[#10241C] text-[#F6F0E4]'
                      : 'text-[#3F4B44] hover:text-[#10241C]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filteredMenu.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedProduct(item)}
                className="flex flex-col justify-between rounded-xl border border-[#10241C]/12 bg-[#F6F0E4] p-5 text-left transition-colors hover:border-[#10241C]/35 cursor-pointer"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-display text-lg font-bold text-[#10241C]">
                      {item.name}
                    </h3>
                    <span className="shrink-0 font-mono text-sm font-semibold tabular-nums text-[#5C3B28]">
                      ₹{item.price}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-[#536058]">
                    {item.category} · {item.size}
                    {item.seasonal ? ' · Seasonal' : ''}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-[#36423B]">{item.notes}</p>
                </div>
                <span className="mt-4 text-xs font-semibold text-[#10241C]">
                  View tasting details →
                </span>
              </button>
            ))}
          </div>

          {/* Seasonal Specials Strip */}
          <div className="mt-12 rounded-xl bg-[#10241C] p-6 text-[#F6F0E4] sm:p-8">
            <div className="text-xs font-medium text-[#C8B9A0]">Seasonal Specials</div>
            <div className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-3">
              {seasonalItems.map((item) => (
                <div key={item.id} className="border-t border-[#F6F0E4]/15 pt-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-base font-semibold">{item.name}</span>
                    <span className="font-mono text-xs text-[#E3D4B7]">₹{item.price}</span>
                  </div>
                  <p className="mt-1.5 text-xs text-[#C6D2CC]">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Events, Loyalty & Optional BrewCRM Configuration */}
      <section id="dg-events" className="border-t border-[#10241C]/12 py-20 sm:py-24">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-5 sm:px-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="text-xs font-medium text-[#5C3B28]">Events &amp; Offers</div>
            <h2 className="mt-2 font-display text-3xl font-bold text-[#10241C]">
              Around the counter this week.
            </h2>
            <div className="mt-6 divide-y divide-[#10241C]/12 border-t border-b border-[#10241C]/12">
              {dailyGrindConfig.eventsAndOffers.map((ev) => (
                <div key={ev.title} className="py-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-display text-lg font-semibold text-[#10241C]">
                      {ev.title}
                    </h3>
                    <span className="text-xs font-medium text-[#5C3B28]">{ev.schedule}</span>
                  </div>
                  <p className="mt-1.5 text-sm text-[#4A5850]">{ev.detail}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-6 lg:col-span-5">
            <div className="rounded-xl border border-[#10241C]/14 bg-[#EFE7D7] p-6">
              <div className="text-xs font-medium text-[#5C3B28]">Loyalty Card Concept</div>
              <h3 className="mt-2 font-display text-2xl font-bold text-[#10241C]">
                Regulars earn free pours.
              </h3>
              <ul className="mt-4 space-y-3 text-sm">
                {dailyGrindConfig.loyaltyTiers.map((tier) => (
                  <li
                    key={tier.stamps}
                    className="flex items-start justify-between gap-4 border-t border-[#10241C]/10 pt-3"
                  >
                    <span className="font-mono text-xs font-semibold text-[#5C3B28] shrink-0">
                      {tier.stamps}
                    </span>
                    <span className="text-right text-[#2C3630]">{tier.reward}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-[#10241C]/14 bg-[#10241C] p-5 text-xs leading-relaxed text-[#CAD6CF]">
              <div className="font-display text-sm font-semibold text-[#F6F0E4]">
                {dailyGrindConfig.brewCrmIntegration.statusLabel}
              </div>
              <p className="mt-1.5">{dailyGrindConfig.brewCrmIntegration.note}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Gallery */}
      <section
        id="dg-gallery"
        className="border-t border-[#10241C]/12 bg-[#EFE7D7] py-20 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <h2 className="font-display text-3xl font-bold text-[#10241C]">Café Gallery</h2>
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {dailyGrindConfig.gallery.map((photo, idx) => (
              <button
                key={photo.src}
                type="button"
                onClick={() => setLightboxIdx(idx)}
                className="group overflow-hidden rounded-xl text-left cursor-pointer"
              >
                <div className="aspect-[4/3] overflow-hidden rounded-xl">
                  <img
                    src={photo.src}
                    alt={photo.alt}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                </div>
                <div className="mt-2.5 text-xs text-[#4A5850]">{photo.caption}</div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Hours & Visit */}
      <section id="dg-visit" className="border-t border-[#10241C]/12 py-20">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-5 sm:px-8 md:grid-cols-2">
          <div>
            <h2 className="font-display text-3xl font-bold text-[#10241C]">Visit the Bar</h2>
            <p className="mt-3 max-w-md text-sm text-[#4A5850]">
              These sample hours show how guests can plan a visit.
            </p>
            <div className="mt-6 space-y-4 text-sm text-[#2C3630]">
              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#5C3B28]" />
                <div>
                  {dailyGrindConfig.hours.map((h) => (
                    <div key={h.day}>
                      <strong>{h.day}:</strong> {h.time}
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#5C3B28]" />
                <span>{dailyGrindConfig.contact.address}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-center rounded-xl border border-[#10241C]/14 bg-[#EFE7D7] p-6 sm:p-8">
            <h3 className="font-display text-xl font-bold text-[#10241C]">WhatsApp Enquiries</h3>
            <p className="mt-2 text-sm text-[#4A5850]">
              Ideal for cake pre-orders, group cupping bookings, and whole-bean stock enquiries.
            </p>
            {waUrl ? (
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex min-h-[44px] w-fit items-center gap-2 rounded-full bg-[#10241C] px-5 text-xs font-semibold text-[#F6F0E4]"
              >
                <MessageSquare className="h-4 w-4" />
                Message on WhatsApp
              </a>
            ) : (
              <div className="mt-5 text-xs text-[#5C3B28]">
                Fictional café · Browse the sample menu without placing an order.
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Product Detail Modal */}
      {selectedProduct && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${selectedProduct.name} details`}
          className="fixed inset-0 z-[75] flex items-center justify-center bg-black/70 p-4"
        >
          <div className="w-full max-w-md rounded-xl bg-[#F6F0E4] p-6 text-[#10241C] shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-xs font-medium text-[#5C3B28]">
                  {selectedProduct.category} · {selectedProduct.size}
                </div>
                <h3 className="mt-1 font-display text-2xl font-bold">{selectedProduct.name}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProduct(null)}
                aria-label="Close product details"
                className="rounded p-1.5 hover:bg-[#10241C]/10 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-[#3B4840]">
              {selectedProduct.description}
            </p>
            <div className="mt-4 border-t border-[#10241C]/12 pt-4 flex items-center justify-between">
              <span className="text-xs text-[#536058]">{selectedProduct.notes}</span>
              <span className="font-mono text-base font-bold text-[#5C3B28]">
                ₹{selectedProduct.price}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* QR Menu Preview Modal */}
      {showQrPreview && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="QR table menu preview"
          className="fixed inset-0 z-[75] flex items-center justify-center bg-black/75 p-4"
        >
          <div className="w-full max-w-sm rounded-xl bg-[#10241C] p-6 text-center text-[#F6F0E4] shadow-2xl">
            <div className="flex items-center justify-between">
              <span className="font-display text-base font-bold">Table QR Menu Preview</span>
              <button
                type="button"
                onClick={() => setShowQrPreview(false)}
                aria-label="Close QR preview"
                className="rounded p-1 hover:bg-white/10 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mx-auto mt-6 flex h-44 w-44 flex-col items-center justify-center rounded-xl bg-[#F6F0E4] p-4 text-[#10241C]">
              <QrCode className="h-28 w-28" aria-hidden="true" />
              <span className="mt-1 font-mono text-[10px]">DEMO PREVIEW</span>
            </div>
            <p className="mt-5 text-xs leading-relaxed text-[#CAD6CF]">
              Sample QR display only. Open the digital menu above to try it.
            </p>
          </div>
        </div>
      )}

      <GalleryLightbox
        photos={dailyGrindConfig.gallery}
        activeIndex={lightboxIdx}
        onClose={() => setLightboxIdx(null)}
        onChangeIndex={setLightboxIdx}
      />

      </main>
      <DemoReturnBar
        templateName={dailyGrindConfig.brand.name}
        onBackToAgency={onBackToAgency}
        onGetSimilar={onGetSimilar}
      />
    </div>
  );
}
