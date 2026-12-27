import React, { useEffect, useMemo, useState } from 'react';
import { Check, Clock, Copy, MapPin, MessageSquare } from 'lucide-react';
import { maisonLuxeConfig } from './configs/maisonLuxeConfig';
import { DemoReturnBar } from './components/DemoReturnBar';
import { GalleryLightbox } from './components/GalleryLightbox';
import { SpiralShowcaseConfig, SpiralShowcaseExperience } from './components/SpiralShowcaseExperience';
import { buildTemplateWhatsAppUrl, SharedDemoProps } from './types';

const MAISON_LUXE_SHOWCASE: SpiralShowcaseConfig = {
  id: 'ml',
  modelKind: 'bottle',
  brandTop: 'MAISON',
  brandBottom: 'LUXE',
  brandAriaLabel: 'Maison Luxe navigation',
  navLinks: [
    { label: 'Home', href: '#ml-top' },
    { label: 'Services', href: '#ml-services' },
    { label: 'Rituals', href: '#ml-showcase' },
    { label: 'Stylists', href: '#ml-stylists' },
    { label: 'Occasions', href: '#ml-occasions' },
  ],
  navCtaLabel: 'Book Visit',
  navCtaHref: '#ml-book',
  displayFont: '"Cormorant Garamond", Georgia, serif',
  logoFont: '"Cormorant Garamond", Georgia, serif',
  palette: {
    bg: '#FAF6F0',
    bgDim: '#EFE7DA',
    ink: '#191715',
    head: '#FAF6F0',
    muted: '#61584E',
    accent: '#B89154',
    accentText: '#FAF6F0',
    outlineStroke: 'rgba(217, 199, 167, 0.72)',
    splashBg: '#191410',
    splashVignette: 'rgba(0,0,0,0.42)',
    splashDropTint: '#A67E44',
    splashDropRim: 'rgba(250,242,226,0.85)',
    splashBands: ['#6E5128', '#B89154', '#DFC597', 'rgba(255,250,240,0.94)'],
    splashDropBlob: '#D9C7A7',
    orbitCore: 0xfffaf0,
    orbitMid: 0xd9c091,
    orbitOuter: 0xb89154,
    ribBg: 'rgba(25, 23, 21, 0.94)',
    ribText: '#FAF6F0',
    ribSheen: 'rgba(217, 199, 167, 0.65)',
    scrimCss:
      'radial-gradient(ellipse 68% 62% at 38% 52%, rgba(25,20,16,0.12) 0%, rgba(25,20,16,0.68) 100%), linear-gradient(to bottom, rgba(25,20,16,0.62) 0%, rgba(25,20,16,0.14) 38%, rgba(25,20,16,0.78) 100%)',
    keyLightHex: 0xfff7e8,
    rimLightHex: 0xd9c7a7,
    exposureFrom: 0.76,
    exposureTo: 1.05,
  },
  images: {
    primary: maisonLuxeConfig.images.hero,
    primaryAlt: maisonLuxeConfig.gallery[0].alt,
    secondary: maisonLuxeConfig.images.ritual,
    secondaryAlt: maisonLuxeConfig.gallery[1].alt,
  },
  headlineLine1: 'BEAUTY, IN',
  headlineLine2: 'detail.',
  specLine: 'HAIR · SKIN · GROOMING',
  outlineWord: 'LUXE',
  scrollCue: 'Scroll to unwind ↓',
  stageCtaLabel: 'Request Appointment',
  stageCtaHref: '#ml-book',
  ribTags: ['BOTANICAL CARE', 'PRECISION CUT', 'BRASS & IVORY', 'QUIET STUDIO'],
  defaultIndex: 2,
  items: [
    { name: 'Haircare', badge: '60 MIN', notes: 'Haircare · Cut / Balayage', subline: 'Signature Cut & Gloss', primary: '#8D673A', accent: '#C9A86A', ink: '#191715' },
    { name: 'Grooming', badge: '45 MIN', notes: 'Grooming · Fade / Towel', subline: 'Tailored Cut & Beard', primary: '#4D4237', accent: '#B89154', ink: '#FAF6F0' },
    { name: 'Botanical Spa', badge: '45 MIN', notes: 'Scalp Spa · Steam / Gloss', subline: 'Restorative Oil Ritual', primary: '#7A542A', accent: '#D4B47C', ink: '#191715' },
    { name: 'Skincare', badge: '60 MIN', notes: 'Skincare · Barrier / Calm', subline: 'Hydrating Lymphatic Facial', primary: '#8F7B64', accent: '#C9A86A', ink: '#191715' },
    { name: 'Styling', badge: '40 MIN', notes: 'Styling · Volume / Finish', subline: 'Soft Movement Blow-Dry', primary: '#634A32', accent: '#D9C7A7', ink: '#FAF6F0' },
    { name: 'Bridal', badge: '120 MIN', notes: 'Bridal · Trial / Atelier', subline: 'Consultation & Complete Look', primary: '#563C28', accent: '#DFC597', ink: '#FAF6F0' },
  ],
};

export default function MaisonLuxeTemplate({ onBackToAgency, onGetSimilar }: SharedDemoProps) {
  const [category, setCategory] = useState<string>('All');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  // Appointment Enquiry state
  const [clientName, setClientName] = useState('');
  const [phone, setPhone] = useState('');
  const [serviceChoice, setServiceChoice] = useState(maisonLuxeConfig.services[0].name);
  const [preferredStylist, setPreferredStylist] = useState('First Available');
  const [preferredDate, setPreferredDate] = useState('');
  const [notice, setNotice] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    window.scrollTo({top:0,behavior:'instant'});
  }, []);

  const filteredServices = useMemo(
    () =>
      category === 'All'
        ? maisonLuxeConfig.services
        : maisonLuxeConfig.services.filter((s) => s.category === category),
    [category]
  );

  const brief = () =>
    [
      `${maisonLuxeConfig.brand.name} — Appointment Enquiry (Concept Demo)`,
      `Name: ${clientName.trim()}`,
      `Phone: ${phone.trim()}`,
      `Service: ${serviceChoice}`,
      `Stylist Preference: ${preferredStylist}`,
      `Preferred Date: ${preferredDate || 'Flexible'}`,
    ].join('\n');

  const waUrl = buildTemplateWhatsAppUrl(maisonLuxeConfig.contact.whatsappNumber, brief());

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim() || phone.replace(/\D/g, '').length < 10) {
      setNotice('Please enter your name and a valid 10-digit phone number.');
      return;
    }
    setNotice(
      'Demo request reviewed. No booking was made. You can copy the summary below.'
    );
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(brief());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF6F0] pb-16 text-[#191715] selection:bg-[#D9C7A7] selection:text-[#191715]">
      <main>
      {/* Spiral splash, scroll stage with 3D spoke tags, and 6-ritual 3D bottle carousel */}
      <SpiralShowcaseExperience config={MAISON_LUXE_SHOWCASE} />

      {/* Unisex Service Catalogue */}
      <section
        id="ml-services"
        className="scroll-mt-36 border-t border-[#191715]/12 bg-[#F1EAE0] py-24"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <div className="text-xs font-medium tracking-[0.2em] uppercase text-[#61584E]">
                Service Menu · Illustrative Prices
              </div>
              <h2
                style={{ fontFamily: 'var(--font-serif)' }}
                className="mt-3 text-[clamp(2.4rem,4vw,3.6rem)] font-medium"
              >
                Transparent pricing &amp; timings.
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {maisonLuxeConfig.serviceCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`min-h-[38px] px-4 py-1.5 text-xs font-medium tracking-wide transition-colors cursor-pointer ${
                    category === cat
                      ? 'bg-[#191715] text-[#FAF6F0]'
                      : 'border border-[#191715]/20 text-[#474038] hover:border-[#191715]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-x-12 md:grid-cols-2">
            {filteredServices.map((service) => (
              <div
                key={service.id}
                className="flex items-start justify-between gap-5 border-b border-[#191715]/12 py-6"
              >
                <div>
                  <h3
                    style={{ fontFamily: 'var(--font-serif)' }}
                    className="text-2xl font-medium text-[#191715]"
                  >
                    {service.name}
                  </h3>
                  <p className="mt-1 text-sm text-[#534B42]">{service.description}</p>
                  <div className="mt-2 text-xs text-[#6E6357]">
                    {service.category} · {service.duration}
                  </div>
                </div>
                <div className="shrink-0 font-mono text-sm font-medium tabular-nums text-[#191715]">
                  {service.price}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stylists & Membership */}
      <section id="ml-stylists" className="scroll-mt-36 border-t border-[#191715]/12 py-24">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-5 sm:px-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="text-xs font-medium tracking-[0.2em] uppercase text-[#61584E]">
              The Team
            </div>
            <h2
              style={{ fontFamily: 'var(--font-serif)' }}
              className="mt-3 text-[clamp(2.2rem,3.6vw,3.2rem)] font-medium"
            >
              Stylists &amp; Therapists
            </h2>
            <div className="mt-8 divide-y divide-[#191715]/12 border-t border-b border-[#191715]/12">
              {maisonLuxeConfig.stylists.map((s) => (
                <div key={s.name} className="py-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3
                      style={{ fontFamily: 'var(--font-serif)' }}
                      className="text-2xl font-medium"
                    >
                      {s.name}
                    </h3>
                    <span className="text-xs uppercase tracking-wider text-[#61584E]">
                      {s.role}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-[#534B42]">{s.experience}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col justify-center rounded-sm bg-[#191715] p-8 text-[#FAF6F0] lg:col-span-5">
            <div className="text-xs tracking-[0.18em] uppercase text-[#D9C7A7]">
              Care Plan Concept
            </div>
            <h3
              style={{ fontFamily: 'var(--font-serif)' }}
              className="mt-3 text-3xl font-medium"
            >
              {maisonLuxeConfig.membership.name}
            </h3>
            <div className="mt-2 font-mono text-lg text-[#D9C7A7]">
              {maisonLuxeConfig.membership.price}
            </div>
            <p className="mt-4 text-sm leading-relaxed text-[#CEC5B9]">
              {maisonLuxeConfig.membership.description}
            </p>
            <ul className="mt-5 space-y-2.5 text-sm text-[#EFE8DC]">
              {maisonLuxeConfig.membership.perks.map((p) => (
                <li key={p} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#D9C7A7]" />
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Bridal & Occasion Packages + Gallery */}
      <section
        id="ml-occasions"
        className="scroll-mt-36 border-t border-[#191715]/12 bg-[#F1EAE0] py-24"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <h2
            style={{ fontFamily: 'var(--font-serif)' }}
            className="text-[clamp(2.2rem,3.6vw,3.2rem)] font-medium"
          >
            Bridal &amp; Special Occasions
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {maisonLuxeConfig.occasionPackages.map((pkg) => (
              <div
                key={pkg.title}
                className="flex flex-col justify-between border border-[#191715]/12 bg-[#FAF6F0] p-6"
              >
                <div>
                  <h3
                    style={{ fontFamily: 'var(--font-serif)' }}
                    className="text-2xl font-medium"
                  >
                    {pkg.title}
                  </h3>
                  <div className="mt-2 flex items-center justify-between text-xs text-[#61584E]">
                    <span>{pkg.duration}</span>
                    <span className="font-mono font-medium text-[#191715]">{pkg.price}</span>
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-[#534B42]">{pkg.details}</p>
                </div>
                <div className="mt-5 border-t border-[#191715]/10 pt-3 text-xs text-[#6E6357]">
                  {pkg.note}
                </div>
              </div>
            ))}
          </div>

          <div id="ml-gallery" className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-2">
            {maisonLuxeConfig.gallery.map((photo, idx) => (
              <button
                key={photo.src}
                type="button"
                onClick={() => setLightboxIdx(idx)}
                className="group overflow-hidden text-left cursor-pointer"
              >
                <div className="aspect-[16/10] overflow-hidden">
                  <img
                    src={photo.src}
                    alt={photo.alt}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="mt-2.5 text-xs text-[#61584E]">{photo.caption}</div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Appointment Enquiry */}
      <section id="ml-book" className="scroll-mt-36 border-t border-[#191715]/12 py-24">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-5 sm:px-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2
              style={{ fontFamily: 'var(--font-serif)' }}
              className="text-[clamp(2.4rem,3.8vw,3.4rem)] font-medium leading-[1.05]"
            >
              Book your visit.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#534B42]">
              Try an appointment with sample details. Nothing is booked or stored.
            </p>
            <div className="mt-8 space-y-4 text-sm text-[#3F3932]">
              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-4 w-4 text-[#61584E]" />
                <div>
                  {maisonLuxeConfig.hours.map((h) => (
                    <div key={h.day}>
                      <strong>{h.day}:</strong> {h.time}
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 text-[#61584E]" />
                <span>{maisonLuxeConfig.contact.address}</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              className="border border-[#191715]/15 bg-[#F1EAE0] p-6 sm:p-8"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="ml-name" className="block text-xs text-[#534B42]">
                    Full name *
                  </label>
                  <input
                    id="ml-name"
                    type="text"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Your name"
                    className="mt-1.5 w-full border border-[#191715]/20 bg-[#FAF6F0] px-3.5 py-2.5 text-sm text-[#191715]"
                  />
                </div>
                <div>
                  <label htmlFor="ml-phone" className="block text-xs text-[#534B42]">
                    Phone *
                  </label>
                  <input
                    id="ml-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98XXXXXXXX"
                    className="mt-1.5 w-full border border-[#191715]/20 bg-[#FAF6F0] px-3.5 py-2.5 text-sm text-[#191715]"
                  />
                </div>
                <div>
                  <label htmlFor="ml-service" className="block text-xs text-[#534B42]">
                    Service
                  </label>
                  <select
                    id="ml-service"
                    value={serviceChoice}
                    onChange={(e) => setServiceChoice(e.target.value)}
                    className="mt-1.5 w-full border border-[#191715]/20 bg-[#FAF6F0] px-3.5 py-2.5 text-sm text-[#191715]"
                  >
                    {maisonLuxeConfig.services.map((s) => (
                      <option key={s.id} value={s.name}>
                        {s.name} ({s.price})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="ml-stylist" className="block text-xs text-[#534B42]">
                    Preferred stylist
                  </label>
                  <select
                    id="ml-stylist"
                    value={preferredStylist}
                    onChange={(e) => setPreferredStylist(e.target.value)}
                    className="mt-1.5 w-full border border-[#191715]/20 bg-[#FAF6F0] px-3.5 py-2.5 text-sm text-[#191715]"
                  >
                    <option value="First Available">First Available</option>
                    {maisonLuxeConfig.stylists.map((s) => (
                      <option key={s.name} value={s.name}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-4">
                <label htmlFor="ml-date" className="block text-xs text-[#534B42]">
                  Preferred date
                </label>
                <input
                  id="ml-date"
                  type="date" min={new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10)}
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="mt-1.5 w-full border border-[#191715]/20 bg-[#FAF6F0] px-3.5 py-2.5 text-sm text-[#191715]"
                />
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="submit"
                  className="inline-flex min-h-[44px] items-center justify-center bg-[#191715] px-6 text-xs font-medium tracking-wider uppercase text-[#FAF6F0] hover:bg-[#3A342E] cursor-pointer"
                >
                  Validate Demo Request
                </button>
                {waUrl && (
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-1.5 border border-[#191715]/25 px-4 text-xs font-medium text-[#191715]"
                  >
                    <MessageSquare className="h-3.5 w-3.5" />
                    WhatsApp
                  </a>
                )}
              </div>

              {notice && (
                <div
                  role="status"
                  className="mt-5 border border-[#191715]/25 bg-[#FAF6F0] p-4 text-xs text-[#332E29]"
                >
                  <p>{notice}</p>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="mt-3 inline-flex items-center gap-1.5 border border-[#191715]/20 px-3 py-1.5 text-xs cursor-pointer"
                  >
                    {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? 'Summary copied' : 'Copy appointment summary'}
                  </button>
                </div>
              )}
            </form>
          </div>
        </div>
      </section>

      <GalleryLightbox
        photos={maisonLuxeConfig.gallery}
        activeIndex={lightboxIdx}
        onClose={() => setLightboxIdx(null)}
        onChangeIndex={setLightboxIdx}
      />

      </main>
      <DemoReturnBar
        templateName={maisonLuxeConfig.brand.name}
        onBackToAgency={onBackToAgency}
        onGetSimilar={onGetSimilar}
      />
    </div>
  );
}
