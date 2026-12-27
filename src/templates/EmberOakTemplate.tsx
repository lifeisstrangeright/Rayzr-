import React, { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Check, Clock, Copy, MapPin, Menu, MessageSquare, X } from 'lucide-react';
import { emberOakConfig } from './configs/emberOakConfig';
import { DemoReturnBar } from './components/DemoReturnBar';
import { GalleryLightbox } from './components/GalleryLightbox';
import { buildTemplateWhatsAppUrl, SharedDemoProps } from './types';

gsap.registerPlugin(ScrollTrigger);

type DietaryFilter = 'all' | 'veg' | 'gluten-free' | 'signature';

export default function EmberOakTemplate({ onBackToAgency, onGetSimilar }: SharedDemoProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [category, setCategory] = useState<string>('All');
  const [dietary, setDietary] = useState<DietaryFilter>('all');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  // Reservation / Private Dining Enquiry state
  const [enquiryTab, setEnquiryTab] = useState<'table' | 'private'>('table');
  const [guestName, setGuestName] = useState('');
  const [phone, setPhone] = useState('');
  const [date, setDate] = useState('');
  const [guests, setGuests] = useState('2');
  const [notes, setNotes] = useState('');
  const [formNotice, setFormNotice] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0 });
    const ctx = gsap.context(() => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      gsap.fromTo(
        '.eo-reveal',
        { y: 24, opacity: 0.72 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          stagger: 0.12,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.eo-story-grid',
            start: 'top 80%',
            once: true,
          },
        }
      );
    }, rootRef);
    return () => ctx.revert();
  }, []);

  const filteredMenu = useMemo(() => {
    return emberOakConfig.menu.filter((item) => {
      const catMatch = category === 'All' || item.category === category;
      const dietMatch = dietary === 'all' || item.dietary.some((tag) => tag === dietary);
      return catMatch && dietMatch;
    });
  }, [category, dietary]);

  const enquirySummary = () =>
    [
      `${emberOakConfig.brand.name} — ${enquiryTab === 'table' ? 'Table Reservation Request' : 'Private Dining / Event Enquiry'} (Concept Demo)`,
      `Name: ${guestName.trim() || 'Guest'}`,
      `Phone: ${phone.trim() || 'Not provided'}`,
      `Preferred Date: ${date || 'Flexible'}`,
      `Guests: ${guests}`,
      notes.trim() ? `Notes: ${notes.trim()}` : null,
    ]
      .filter(Boolean)
      .join('\n');

  const waUrl = buildTemplateWhatsAppUrl(
    emberOakConfig.contact.whatsappNumber,
    enquirySummary()
  );

  const handleEnquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim() || phone.replace(/\D/g, '').length < 10) {
      setFormNotice('Please enter your name and a valid 10-digit phone number.');
      return;
    }
    setFormNotice(
      'Demo verification complete. No real reservation was booked or saved—this concept template runs without a live booking backend. Copy the summary below or connect your client booking endpoint/WhatsApp.'
    );
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(enquirySummary());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      ref={rootRef}
      className="min-h-screen bg-[#0B0908] pb-16 text-[#F5EFE6] selection:bg-[#C87D55] selection:text-[#0B0908]"
    >
      {/* Navigation */}
      <header className="sticky top-0 z-40 border-b border-[#F5EFE6]/10 bg-[#0B0908]/95">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-5 sm:px-8">
          <a
            href="#eo-top"
            style={{ fontFamily: 'var(--font-serif)' }}
            className="text-2xl font-semibold tracking-wide text-[#F5EFE6] whitespace-nowrap shrink-0"
          >
            {emberOakConfig.brand.name}
          </a>

          <nav
            aria-label="Ember & Oak navigation"
            className="hidden md:flex items-center gap-7 text-xs font-medium tracking-wider text-[#B8AEA2]"
          >
            <a href="#eo-story" className="hover:text-[#F5EFE6] whitespace-nowrap shrink-0">
              Story
            </a>
            <a href="#eo-menu" className="hover:text-[#F5EFE6] whitespace-nowrap shrink-0">
              Menu
            </a>
            <a href="#eo-gallery" className="hover:text-[#F5EFE6] whitespace-nowrap shrink-0">
              Gallery
            </a>
            <a href="#eo-hours" className="hover:text-[#F5EFE6] whitespace-nowrap shrink-0">
              Visit
            </a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <a
              href="#eo-reserve"
              className="hidden sm:inline-flex min-h-[38px] items-center justify-center rounded-sm bg-[#C87D55] px-4 py-2 text-xs font-semibold text-[#0B0908] hover:bg-[#D9956F] transition-colors whitespace-nowrap shrink-0"
            >
              Reserve Table
            </a>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-expanded={mobileMenuOpen}
              aria-label="Toggle restaurant menu"
              className="inline-flex md:hidden h-10 w-10 items-center justify-center border border-[#F5EFE6]/15 text-[#F5EFE6]"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#F5EFE6]/10 bg-[#0B0908] px-5 py-5">
            <nav className="flex flex-col gap-3 text-sm">
              {[
                { label: 'Story', href: '#eo-story' },
                { label: 'Menu', href: '#eo-menu' },
                { label: 'Gallery', href: '#eo-gallery' },
                { label: 'Visit & Hours', href: '#eo-hours' },
                { label: 'Reserve a Table', href: '#eo-reserve' },
              ].map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-1.5 text-[#E8DFD3] hover:text-[#C87D55]"
                >
                  {link.label}
                </a>
              ))}
            </nav>
          </div>
        )}
      </header>

      {/* Full-Bleed Candlelit Hero */}
      <section
        id="eo-top"
        className="relative flex min-h-[82svh] items-end overflow-hidden pb-16 pt-28 sm:pb-24"
      >
        <img
          src={emberOakConfig.images.hero}
          alt={emberOakConfig.gallery[0].alt}
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0B0908] via-[#0B0908]/55 to-[#0B0908]/30"
        />
        <div className="relative mx-auto w-full max-w-7xl px-5 text-center sm:px-8">
          <div className="text-xs font-medium tracking-[0.22em] text-[#D8C7B6] uppercase">
            {emberOakConfig.brand.established} · Wood-Fired Dining
          </div>
          <h1
            style={{ fontFamily: 'var(--font-serif)' }}
            className="mx-auto mt-5 max-w-4xl text-[clamp(3rem,6.5vw,5.4rem)] font-medium leading-[0.98] tracking-[-0.01em] text-[#F5EFE6]"
          >
            Fire, craft, and the evening table.
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-[#D8CFC3] sm:text-base">
            {emberOakConfig.brand.tagline} Seasonal Indian produce cooked gently over seasoned
            oak embers in an intimate obsidian room.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <a
              href="#eo-reserve"
              className="inline-flex min-h-[46px] items-center justify-center rounded-sm bg-[#C87D55] px-7 py-3 text-xs font-semibold tracking-wide text-[#0B0908] hover:bg-[#D9956F] transition-colors whitespace-nowrap shrink-0"
            >
              Request Reservation
            </a>
            <a
              href="#eo-menu"
              className="inline-flex min-h-[46px] items-center justify-center rounded-sm border border-[#F5EFE6]/30 px-7 py-3 text-xs font-medium tracking-wide text-[#F5EFE6] hover:border-[#C87D55] hover:text-[#C87D55] transition-colors whitespace-nowrap shrink-0"
            >
              Explore Evening Menu
            </a>
          </div>
        </div>
      </section>

      {/* Scroll-Driven Storytelling */}
      <section id="eo-story" className="border-t border-[#F5EFE6]/10 py-24 sm:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="eo-story-grid grid grid-cols-1 gap-10 md:grid-cols-3">
            {emberOakConfig.storyChapters.map((chapter) => (
              <div
                key={chapter.index}
                className="eo-reveal border-t border-[#C87D55]/45 pt-6"
              >
                <span className="font-mono text-xs text-[#C87D55]">{chapter.index}</span>
                <h2
                  style={{ fontFamily: 'var(--font-serif)' }}
                  className="mt-3 text-3xl font-medium text-[#F5EFE6]"
                >
                  {chapter.title}
                </h2>
                <p className="mt-3 text-sm leading-[1.72] text-[#B8AEA2]">{chapter.body}</p>
              </div>
            ))}
          </div>

          {/* Signature Dish Spotlight */}
          <div className="mt-20 grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="overflow-hidden rounded-sm lg:col-span-6">
              <img
                src={emberOakConfig.images.signatureDish}
                alt={emberOakConfig.gallery[1].alt}
                loading="lazy"
                referrerPolicy="no-referrer"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
            <div className="lg:col-span-6">
              <div className="text-xs font-medium tracking-[0.18em] text-[#C87D55] uppercase">
                From the Hearth · Signature Plate
              </div>
              <h2
                style={{ fontFamily: 'var(--font-serif)' }}
                className="mt-4 text-[clamp(2.25rem,4vw,3.5rem)] font-medium leading-[1.06] text-[#F5EFE6]"
              >
                Wood-Fired Octopus &amp; Heirloom Tomatoes
              </h2>
              <p className="mt-5 max-w-lg text-sm leading-[1.75] text-[#C4B9AC] sm:text-base">
                Slow-braised and finished directly over glowing oak coals, plated on matte black
                stoneware with blistered tomatoes, green chilli oil, and charred lemon.
              </p>
              <div className="mt-6 font-mono text-base tabular-nums text-[#C87D55]">
                ₹890 · Gluten-Free
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Dual-Filter Menu */}
      <section
        id="eo-menu"
        className="border-t border-[#F5EFE6]/10 bg-[#110E0C] py-24 sm:py-28"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <div className="text-xs font-medium tracking-[0.18em] text-[#C87D55] uppercase">
                Sample Evening Menu · Fictional Concept Data
              </div>
              <h2
                style={{ fontFamily: 'var(--font-serif)' }}
                className="mt-3 text-[clamp(2.4rem,4vw,3.6rem)] font-medium leading-[1.05]"
              >
                Curated by the season.
              </h2>
            </div>

            {/* Dietary Preference Filter */}
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: 'all', label: 'All Diets' },
                  { id: 'veg', label: 'Vegetarian' },
                  { id: 'gluten-free', label: 'Gluten-Free' },
                  { id: 'signature', label: 'Chef’s Signature' },
                ] as { id: DietaryFilter; label: string }[]
              ).map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setDietary(d.id)}
                  className={`min-h-[36px] rounded-sm px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    dietary === d.id
                      ? 'bg-[#C87D55] text-[#0B0908]'
                      : 'border border-[#F5EFE6]/15 text-[#C4B9AC] hover:border-[#F5EFE6]/40'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          {/* Category Tabs */}
          <div
            role="tablist"
            aria-label="Menu categories"
            className="mt-10 flex flex-wrap gap-6 border-b border-[#F5EFE6]/12 pb-3"
          >
            {emberOakConfig.menuCategories.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={category === cat}
                onClick={() => setCategory(cat)}
                className={`relative pb-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  category === cat
                    ? 'text-[#F5EFE6] after:absolute after:bottom-[-13px] after:left-0 after:right-0 after:h-[2px] after:bg-[#C87D55]'
                    : 'text-[#A89E92] hover:text-[#F5EFE6]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Menu Rows */}
          {filteredMenu.length === 0 ? (
            <div className="py-16 text-center text-sm text-[#B8AEA2]">
              No dishes match both selected filters. Try switching dietary preference to All Diets.
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 gap-x-12 gap-y-1 md:grid-cols-2">
              {filteredMenu.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start justify-between gap-5 border-b border-[#F5EFE6]/10 py-5"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3
                        style={{ fontFamily: 'var(--font-serif)' }}
                        className="text-2xl font-medium text-[#F5EFE6]"
                      >
                        {item.name}
                      </h3>
                    </div>
                    <p className="mt-1 text-sm text-[#B8AEA2]">{item.description}</p>
                    <div className="mt-2 text-xs text-[#C87D55]">
                      {item.category}
                      {item.dietary.length > 0 && (
                        <>
                          {' '}
                          ·{' '}
                          {item.dietary
                            .map((d) =>
                              d === 'veg'
                                ? 'Vegetarian'
                                : d === 'gluten-free'
                                  ? 'Gluten-Free'
                                  : 'Signature'
                            )
                            .join(' · ')}
                        </>
                      )}
                    </div>
                  </div>
                  <div className="shrink-0 font-mono text-sm font-medium tabular-nums text-[#F5EFE6]">
                    ₹{item.price}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Gallery */}
      <section id="eo-gallery" className="border-t border-[#F5EFE6]/10 py-24 sm:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <h2
              style={{ fontFamily: 'var(--font-serif)' }}
              className="text-[clamp(2.2rem,3.6vw,3.2rem)] font-medium"
            >
              Inside the room.
            </h2>
            <span className="text-xs text-[#A89E92]">Select any image to view fullscreen</span>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
            {emberOakConfig.gallery.map((img, i) => (
              <button
                key={img.src}
                type="button"
                onClick={() => setLightboxIdx(i)}
                className="group overflow-hidden rounded-sm text-left cursor-pointer"
              >
                <div className="aspect-[16/10] w-full overflow-hidden">
                  <img
                    src={img.src}
                    alt={img.alt}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="mt-3 text-xs text-[#B8AEA2]">{img.caption}</div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Reservation & Private Dining Enquiry */}
      <section
        id="eo-reserve"
        className="border-t border-[#F5EFE6]/10 bg-[#14110F] py-24 sm:py-28"
      >
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-5 sm:px-8 lg:grid-cols-12">
          <div id="eo-hours" className="lg:col-span-5">
            <div className="text-xs font-medium tracking-[0.18em] text-[#C87D55] uppercase">
              Reservations &amp; Private Dining
            </div>
            <h2
              style={{ fontFamily: 'var(--font-serif)' }}
              className="mt-3 text-[clamp(2.4rem,3.8vw,3.4rem)] font-medium leading-[1.04]"
            >
              Reserve your evening.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#B8AEA2]">
              Demonstration enquiry flow only—no live reservations are processed or stored here.
              In production, connect directly to your WhatsApp business line or secure reservation
              backend.
            </p>

            <div className="mt-10 space-y-6 border-t border-[#F5EFE6]/12 pt-6 text-sm">
              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#C87D55]" aria-hidden="true" />
                <div className="space-y-1.5">
                  {emberOakConfig.hours.map((h) => (
                    <div key={h.day}>
                      <span className="font-medium text-[#F5EFE6]">{h.day}:</span>{' '}
                      <span className="text-[#B8AEA2]">{h.time}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C87D55]" aria-hidden="true" />
                <span className="text-[#B8AEA2]">{emberOakConfig.contact.address}</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <form
              onSubmit={handleEnquirySubmit}
              className="rounded-sm border border-[#F5EFE6]/12 bg-[#0B0908] p-6 sm:p-8"
            >
              <div className="flex gap-2 border-b border-[#F5EFE6]/12 pb-4">
                <button
                  type="button"
                  onClick={() => {
                    setEnquiryTab('table');
                    setFormNotice('');
                  }}
                  className={`rounded-sm px-4 py-2 text-xs font-semibold cursor-pointer ${
                    enquiryTab === 'table'
                      ? 'bg-[#C87D55] text-[#0B0908]'
                      : 'text-[#B8AEA2] hover:text-[#F5EFE6]'
                  }`}
                >
                  Table Reservation
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEnquiryTab('private');
                    setFormNotice('');
                  }}
                  className={`rounded-sm px-4 py-2 text-xs font-semibold cursor-pointer ${
                    enquiryTab === 'private'
                      ? 'bg-[#C87D55] text-[#0B0908]'
                      : 'text-[#B8AEA2] hover:text-[#F5EFE6]'
                  }`}
                >
                  Private Dining &amp; Events
                </button>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="eo-name" className="block text-xs text-[#C4B9AC]">
                    Full name *
                  </label>
                  <input
                    id="eo-name"
                    type="text"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="Your name"
                    className="mt-1.5 w-full rounded-sm border border-[#F5EFE6]/15 bg-[#14110F] px-3.5 py-2.5 text-sm text-[#F5EFE6] placeholder:text-[#7A7065]"
                  />
                </div>
                <div>
                  <label htmlFor="eo-phone" className="block text-xs text-[#C4B9AC]">
                    Phone number *
                  </label>
                  <input
                    id="eo-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98XXXXXXXX"
                    className="mt-1.5 w-full rounded-sm border border-[#F5EFE6]/15 bg-[#14110F] px-3.5 py-2.5 text-sm text-[#F5EFE6] placeholder:text-[#7A7065]"
                  />
                </div>
                <div>
                  <label htmlFor="eo-date" className="block text-xs text-[#C4B9AC]">
                    Preferred date
                  </label>
                  <input
                    id="eo-date"
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="mt-1.5 w-full rounded-sm border border-[#F5EFE6]/15 bg-[#14110F] px-3.5 py-2.5 text-sm text-[#F5EFE6]"
                  />
                </div>
                <div>
                  <label htmlFor="eo-guests" className="block text-xs text-[#C4B9AC]">
                    Party size
                  </label>
                  <select
                    id="eo-guests"
                    value={guests}
                    onChange={(e) => setGuests(e.target.value)}
                    className="mt-1.5 w-full rounded-sm border border-[#F5EFE6]/15 bg-[#14110F] px-3.5 py-2.5 text-sm text-[#F5EFE6]"
                  >
                    {(enquiryTab === 'table'
                      ? ['2', '3', '4', '6', '8']
                      : ['8–12', '12–20', '20–35', 'Full Buyout']
                    ).map((g) => (
                      <option key={g} value={g}>
                        {g} guests
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-4">
                <label htmlFor="eo-notes" className="block text-xs text-[#C4B9AC]">
                  Dietary notes or occasion details
                </label>
                <textarea
                  id="eo-notes"
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Allergies, seating preference, or celebration note..."
                  className="mt-1.5 w-full rounded-sm border border-[#F5EFE6]/15 bg-[#14110F] px-3.5 py-2.5 text-sm text-[#F5EFE6] placeholder:text-[#7A7065]"
                />
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-sm bg-[#C87D55] px-6 py-2.5 text-xs font-semibold text-[#0B0908] hover:bg-[#D9956F] transition-colors cursor-pointer"
                >
                  Validate Demo Request
                </button>
                {waUrl && (
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-sm border border-[#F5EFE6]/20 px-4 py-2.5 text-xs font-medium text-[#F5EFE6] hover:border-[#C87D55]"
                  >
                    <MessageSquare className="h-3.5 w-3.5" />
                    WhatsApp Request
                  </a>
                )}
              </div>

              {formNotice && (
                <div
                  role="status"
                  className="mt-5 rounded-sm border border-[#C87D55]/35 bg-[#C87D55]/10 p-4 text-xs leading-relaxed text-[#F5EFE6]"
                >
                  <p>{formNotice}</p>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="mt-3 inline-flex items-center gap-1.5 rounded border border-[#F5EFE6]/25 px-3 py-1.5 text-xs hover:bg-white/10 cursor-pointer"
                  >
                    {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? 'Summary copied' : 'Copy enquiry summary'}
                  </button>
                </div>
              )}
            </form>
          </div>
        </div>
      </section>

      <footer className="border-t border-[#F5EFE6]/10 py-10 text-center text-xs text-[#A89E92]">
        <div
          style={{ fontFamily: 'var(--font-serif)' }}
          className="text-xl text-[#F5EFE6]"
        >
          {emberOakConfig.brand.name}
        </div>
        <p className="mt-2">
          Fictional restaurant concept template by Rayzr Digital · Demo data only
        </p>
      </footer>

      <GalleryLightbox
        photos={emberOakConfig.gallery}
        activeIndex={lightboxIdx}
        onClose={() => setLightboxIdx(null)}
        onChangeIndex={setLightboxIdx}
      />

      <DemoReturnBar
        templateName={emberOakConfig.brand.name}
        onBackToAgency={onBackToAgency}
        onGetSimilar={onGetSimilar}
      />
    </div>
  );
}
