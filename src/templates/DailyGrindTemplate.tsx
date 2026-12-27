import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Clock, MapPin, MessageSquare, QrCode, X } from 'lucide-react';
import { CafeMenuItem, dailyGrindConfig } from './configs/dailyGrindConfig';
import { DemoReturnBar } from './components/DemoReturnBar';
import { GalleryLightbox } from './components/GalleryLightbox';
import { OatEmberExperience } from './components/OatEmberExperience';
import { buildTemplateWhatsAppUrl, SharedDemoProps } from './types';

gsap.registerPlugin(ScrollTrigger);

export default function DailyGrindTemplate({ onBackToAgency, onGetSimilar }: SharedDemoProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [category, setCategory] = useState<string>('All');
  const [selectedProduct, setSelectedProduct] = useState<CafeMenuItem | null>(null);
  const [showQrPreview, setShowQrPreview] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  useEffect(() => {
    if (!selectedProduct && !showQrPreview) return;
    const old = document.activeElement as HTMLElement | null;
    const close = document.querySelector<HTMLButtonElement>('[role=dialog] button');
    close?.focus();
    const keys = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedProduct(null);
        setShowQrPreview(false);
      }
      if (e.key === 'Tab') {
        e.preventDefault();
        close?.focus();
      }
    };
    window.addEventListener('keydown', keys);
    return () => {
      window.removeEventListener('keydown', keys);
      old?.focus({ preventScroll: true });
    };
  }, [selectedProduct, showQrPreview]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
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
      className="min-h-screen bg-[#F2ECE4] pb-16 font-[Manrope,sans-serif] text-[#2F2219] selection:bg-[#2F2219] selection:text-[#F2ECE4]"
    >
      <main>
        {/* Scroll-scrubbed coffee film + 3D single-origin bag carousel */}
        <OatEmberExperience onOpenQr={() => setShowQrPreview(true)} />

        {/* 4-Stage Coffee Storytelling Sequence */}
        <section
          id="dg-story"
          className="scroll-mt-36 border-t border-[#2F2219]/12 bg-[#F2ECE4] py-20 sm:py-24"
        >
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="mb-10 max-w-xl">
              <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8B5E3C]">
                {dailyGrindConfig.brand.name} · Our Craft
              </div>
              <h2 className="mt-2 font-[Fraunces,Georgia,serif] text-[clamp(2rem,3.6vw,3rem)] font-semibold tracking-[-0.02em] text-[#3B2719]">
                From estate harvest to morning pour.
              </h2>
            </div>

            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <div className="dg-story-row grid grid-cols-1 gap-6 sm:grid-cols-2">
                  {dailyGrindConfig.storySequence.map((s) => (
                    <div
                      key={s.step}
                      className="dg-stage rounded-2xl border border-[#2F2219]/12 bg-[#E9DFD2] p-6"
                    >
                      <div className="font-mono text-xs font-medium text-[#8B5E3C]">
                        {s.step} · {s.stage}
                      </div>
                      <h3 className="mt-2 font-[Fraunces,Georgia,serif] text-xl font-semibold text-[#3B2719]">
                        {s.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#5C4A3D]">{s.body}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="overflow-hidden rounded-2xl border border-[#2F2219]/10 lg:col-span-5">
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
          className="scroll-mt-36 border-t border-[#2F2219]/12 bg-[#E9DFD2] py-20 sm:py-24"
        >
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div>
                <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8B5E3C]">
                  Digital Menu · Concept Demonstration Prices
                </div>
                <h2 className="mt-2 font-[Fraunces,Georgia,serif] text-[clamp(2rem,3.6vw,3.1rem)] font-semibold tracking-[-0.025em] text-[#3B2719]">
                  Brewed &amp; baked daily.
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div
                  role="group"
                  aria-label="Café menu categories"
                  className="flex flex-wrap gap-1 rounded-full bg-[#DDD0BF] p-1"
                >
                  {dailyGrindConfig.menuCategories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      aria-pressed={category === cat}
                      onClick={() => setCategory(cat)}
                      className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        category === cat
                          ? 'bg-[#2F2219] text-[#F2ECE4]'
                          : 'text-[#5C4A3D] hover:text-[#2F2219]'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setShowQrPreview(true)}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#2F2219]/20 bg-[#F2ECE4] px-4 py-2 text-xs font-semibold text-[#2F2219] transition-colors hover:border-[#8B5E3C] hover:text-[#8B5E3C] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
                  QR Menu
                </button>
              </div>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {filteredMenu.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedProduct(item)}
                  className="flex flex-col justify-between rounded-2xl border border-[#2F2219]/12 bg-[#F2ECE4] p-5 text-left transition-colors hover:border-[#8B5E3C]/60 cursor-pointer"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-[Fraunces,Georgia,serif] text-lg font-semibold text-[#3B2719]">
                        {item.name}
                      </h3>
                      <span className="shrink-0 font-mono text-sm font-semibold tabular-nums text-[#8B5E3C]">
                        ₹{item.price}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs text-[#6B5749]">
                      {item.category} · {item.size}
                      {item.seasonal ? ' · Seasonal' : ''}
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-[#4A3A2F]">{item.notes}</p>
                  </div>
                  <span className="mt-4 text-xs font-semibold text-[#8B5E3C]">
                    View tasting details →
                  </span>
                </button>
              ))}
            </div>

            {/* Seasonal Specials Strip */}
            <div className="mt-12 rounded-2xl bg-[#2F2219] p-6 text-[#F2ECE4] sm:p-8">
              <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C9A27E]">
                Seasonal Specials
              </div>
              <div className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-3">
                {seasonalItems.map((item) => (
                  <div key={item.id} className="border-t border-[#F2ECE4]/15 pt-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-[Fraunces,Georgia,serif] text-base font-semibold">
                        {item.name}
                      </span>
                      <span className="font-mono text-xs text-[#C9A27E]">₹{item.price}</span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#D9CEC1]">
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Events, Loyalty & Optional BrewCRM Configuration */}
        <section
          id="dg-events"
          className="scroll-mt-36 border-t border-[#2F2219]/12 bg-[#F2ECE4] py-20 sm:py-24"
        >
          <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-5 sm:px-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8B5E3C]">
                Events &amp; Offers
              </div>
              <h2 className="mt-2 font-[Fraunces,Georgia,serif] text-3xl font-semibold text-[#3B2719]">
                Around the counter this week.
              </h2>
              <div className="mt-6 divide-y divide-[#2F2219]/12 border-t border-b border-[#2F2219]/12">
                {dailyGrindConfig.eventsAndOffers.map((ev) => (
                  <div key={ev.title} className="py-5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="font-[Fraunces,Georgia,serif] text-lg font-semibold text-[#3B2719]">
                        {ev.title}
                      </h3>
                      <span className="text-xs font-semibold text-[#8B5E3C]">{ev.schedule}</span>
                    </div>
                    <p className="mt-1.5 text-sm text-[#5C4A3D]">{ev.detail}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-6 lg:col-span-5">
              <div className="rounded-2xl border border-[#2F2219]/12 bg-[#E9DFD2] p-6">
                <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8B5E3C]">
                  Loyalty Card Concept
                </div>
                <h3 className="mt-2 font-[Fraunces,Georgia,serif] text-2xl font-semibold text-[#3B2719]">
                  Regulars earn free pours.
                </h3>
                <ul className="mt-4 space-y-3 text-sm">
                  {dailyGrindConfig.loyaltyTiers.map((tier) => (
                    <li
                      key={tier.stamps}
                      className="flex items-start justify-between gap-4 border-t border-[#2F2219]/10 pt-3"
                    >
                      <span className="font-mono text-xs font-semibold text-[#8B5E3C] shrink-0">
                        {tier.stamps}
                      </span>
                      <span className="text-right text-[#3B2719]">{tier.reward}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-[#2F2219]/14 bg-[#2F2219] p-5 text-xs leading-relaxed text-[#D9CEC1]">
                <div className="font-[Fraunces,Georgia,serif] text-sm font-semibold text-[#F2ECE4]">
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
          className="scroll-mt-36 border-t border-[#2F2219]/12 bg-[#E9DFD2] py-20 sm:py-24"
        >
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8B5E3C]">
              Inside {dailyGrindConfig.brand.name}
            </div>
            <h2 className="mt-2 font-[Fraunces,Georgia,serif] text-3xl font-semibold text-[#3B2719]">
              Café Gallery
            </h2>
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
              {dailyGrindConfig.gallery.map((photo, idx) => (
                <button
                  key={photo.src}
                  type="button"
                  onClick={() => setLightboxIdx(idx)}
                  className="group overflow-hidden rounded-2xl text-left cursor-pointer"
                >
                  <div className="aspect-[4/3] overflow-hidden rounded-2xl border border-[#2F2219]/10">
                    <img
                      src={photo.src}
                      alt={photo.alt}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                  </div>
                  <div className="mt-2.5 text-xs text-[#5C4A3D]">{photo.caption}</div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Hours & Visit */}
        <section
          id="dg-visit"
          className="scroll-mt-36 border-t border-[#2F2219]/12 bg-[#F2ECE4] py-20"
        >
          <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-5 sm:px-8 md:grid-cols-2">
            <div>
              <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8B5E3C]">
                {dailyGrindConfig.brand.name}
              </div>
              <h2 className="mt-2 font-[Fraunces,Georgia,serif] text-3xl font-semibold text-[#3B2719]">
                Visit the Bar
              </h2>
              <p className="mt-3 max-w-md text-sm text-[#5C4A3D]">
                These sample hours show how guests can plan a visit.
              </p>
              <div className="mt-6 space-y-4 text-sm text-[#3B2719]">
                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#8B5E3C]" />
                  <div>
                    {dailyGrindConfig.hours.map((h) => (
                      <div key={h.day}>
                        <strong>{h.day}:</strong> {h.time}
                      </div>
                    ))}
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#8B5E3C]" />
                  <span>{dailyGrindConfig.contact.address}</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-center rounded-2xl border border-[#2F2219]/12 bg-[#E9DFD2] p-6 sm:p-8">
              <h3 className="font-[Fraunces,Georgia,serif] text-xl font-semibold text-[#3B2719]">
                WhatsApp Enquiries
              </h3>
              <p className="mt-2 text-sm text-[#5C4A3D]">
                Ideal for cake pre-orders, group cupping bookings, and whole-bean stock enquiries.
              </p>
              {waUrl ? (
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-flex min-h-[44px] w-fit items-center gap-2 rounded-full bg-[#2F2219] px-5 text-xs font-semibold text-[#F2ECE4] transition-colors hover:bg-[#8B5E3C]"
                >
                  <MessageSquare className="h-4 w-4" />
                  Message on WhatsApp
                </a>
              ) : (
                <div className="mt-5 text-xs font-medium text-[#8B5E3C]">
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
            className="fixed inset-0 z-[75] flex items-center justify-center bg-[#1C130E]/75 p-4"
          >
            <div className="w-full max-w-md rounded-2xl bg-[#F2ECE4] p-6 text-[#2F2219] shadow-2xl">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-[0.1em] text-[#8B5E3C]">
                    {selectedProduct.category} · {selectedProduct.size}
                  </div>
                  <h3 className="mt-1 font-[Fraunces,Georgia,serif] text-2xl font-semibold text-[#3B2719]">
                    {selectedProduct.name}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedProduct(null)}
                  aria-label="Close product details"
                  className="rounded-full p-1.5 hover:bg-[#2F2219]/10 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-[#4A3A2F]">
                {selectedProduct.description}
              </p>
              <div className="mt-4 flex items-center justify-between border-t border-[#2F2219]/12 pt-4">
                <span className="text-xs text-[#6B5749]">{selectedProduct.notes}</span>
                <span className="font-mono text-base font-bold text-[#8B5E3C]">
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
            className="fixed inset-0 z-[75] flex items-center justify-center bg-[#1C130E]/80 p-4"
          >
            <div className="w-full max-w-sm rounded-2xl bg-[#2F2219] p-6 text-center text-[#F2ECE4] shadow-2xl">
              <div className="flex items-center justify-between">
                <span className="font-[Fraunces,Georgia,serif] text-base font-semibold">
                  {dailyGrindConfig.brand.name} · Table QR
                </span>
                <button
                  type="button"
                  onClick={() => setShowQrPreview(false)}
                  aria-label="Close QR preview"
                  className="rounded-full p-1 hover:bg-white/10 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="mx-auto mt-6 flex h-44 w-44 flex-col items-center justify-center rounded-2xl bg-[#F2ECE4] p-4 text-[#2F2219]">
                <QrCode className="h-28 w-28" aria-hidden="true" />
                <span className="mt-1 font-mono text-[10px]">DEMO PREVIEW</span>
              </div>
              <p className="mt-5 text-xs leading-relaxed text-[#D9CEC1]">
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
