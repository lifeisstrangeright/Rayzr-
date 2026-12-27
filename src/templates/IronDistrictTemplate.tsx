import React, { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Check, ChevronDown, Clock, Copy, MapPin, Menu, X } from 'lucide-react';
import { ironDistrictConfig } from './configs/ironDistrictConfig';
import { DemoReturnBar } from './components/DemoReturnBar';
import { GalleryLightbox } from './components/GalleryLightbox';
import { SharedDemoProps } from './types';

gsap.registerPlugin(ScrollTrigger);

export default function IronDistrictTemplate({ onBackToAgency, onGetSimilar }: SharedDemoProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [classFilter, setClassFilter] = useState<string>('All');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  // Free Trial / Membership Enquiry state
  const [formType, setFormType] = useState<'trial' | 'membership'>('trial');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedPlan, setSelectedPlan] = useState('All-Access Club');
  const [goalNote, setGoalNote] = useState('');
  const [notice, setNotice] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    window.scrollTo({top:0,behavior:'instant'});
    const ctx = gsap.context(() => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      gsap.fromTo(
        '.id-tour-item',
        { y: 20, opacity: 0.72 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          stagger: 0.08,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: '.id-tour-grid',
            start: 'top 80%',
            once: true,
          },
        }
      );
    }, rootRef);
    return () => ctx.revert();
  }, []);

  const filteredClasses = useMemo(
    () =>
      classFilter === 'All'
        ? ironDistrictConfig.schedule
        : ironDistrictConfig.schedule.filter((c) => c.category === classFilter),
    [classFilter]
  );

  const brief = () =>
    [
      `${ironDistrictConfig.brand.name} — ${formType === 'trial' ? 'Free Trial Visit' : 'Membership Enquiry'} (Concept Demo)`,
      `Name: ${name.trim()}`,
      `Phone: ${phone.trim()}`,
      `Plan Interest: ${selectedPlan}`,
      goalNote.trim() ? `Goals / Questions: ${goalNote.trim()}` : null,
    ]
      .filter(Boolean)
      .join('\n');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || phone.replace(/\D/g, '').length < 10) {
      setNotice('Please provide your name and a valid 10-digit phone number.');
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
    <div
      ref={rootRef}
      className="min-h-screen bg-[#0A0B0D] pb-16 text-[#F3F5F8] selection:bg-[#C6FF3D] selection:text-[#0A0B0D]"
    >
      {/* Navigation */}
      <header onKeyDown={e=>{if(e.key==='Escape'){setMobileMenuOpen(false);e.currentTarget.querySelector<HTMLButtonElement>('button[aria-expanded]')?.focus()}}} className="sticky top-0 z-40 border-b border-white/10 bg-[#0A0B0D]/95">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-5 sm:px-8">
          <a
            href="#id-top"
            style={{ fontFamily: 'var(--font-condensed)' }}
            className="text-2xl font-bold uppercase tracking-wider text-[#F3F5F8] whitespace-nowrap shrink-0"
          >
            {ironDistrictConfig.brand.name}
          </a>

          <nav
            aria-label="Iron District navigation"
            className="hidden md:flex items-center gap-7 text-xs font-semibold uppercase tracking-widest text-[#9AA2B2]"
          >
            <a href="#id-facilities" className="hover:text-[#C6FF3D] whitespace-nowrap shrink-0">
              Facilities
            </a>
            <a href="#id-memberships" className="hover:text-[#C6FF3D] whitespace-nowrap shrink-0">
              Plans
            </a>
            <a href="#id-schedule" className="hover:text-[#C6FF3D] whitespace-nowrap shrink-0">
              Schedule
            </a>
            <a href="#id-coaches" className="hover:text-[#C6FF3D] whitespace-nowrap shrink-0">
              Coaches
            </a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <a
              href="#id-join"
              className="hidden sm:inline-flex min-h-[38px] items-center justify-center rounded-sm bg-[#C6FF3D] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#0A0B0D] hover:bg-[#D5FF70] transition-colors whitespace-nowrap shrink-0"
            >
              Free Trial
            </a>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-expanded={mobileMenuOpen}
              aria-label="Toggle gym menu"
              className="inline-flex md:hidden h-10 w-10 items-center justify-center border border-white/15 text-[#F3F5F8]"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-white/10 bg-[#0A0B0D] px-5 py-4">
            <nav className="flex flex-col gap-2 text-sm font-medium uppercase tracking-wide">
              {[
                { label: 'Facilities', href: '#id-facilities' },
                { label: 'Memberships', href: '#id-memberships' },
                { label: 'Class Schedule', href: '#id-schedule' },
                { label: 'Coaches', href: '#id-coaches' },
                { label: 'FAQ', href: '#id-faq' },
                { label: 'Book Free Trial', href: '#id-join' },
              ].map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2 border-b border-white/10"
                >
                  {l.label}
                </a>
              ))}
            </nav>
          </div>
        )}
      </header>
      <main>

      {/* Industrial Hero */}
      <section
        id="id-top"
        className="relative flex min-h-[82svh] items-end overflow-hidden pb-16 pt-24 sm:pb-24"
      >
        <img
          src={ironDistrictConfig.images.hero}
          alt={ironDistrictConfig.gallery[0].alt}
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#0A0B0D]/95 via-[#0A0B0D]/68 to-[#0A0B0D]/25"
        />
        <div className="relative mx-auto w-full max-w-7xl px-5 sm:px-8">
          <div className="max-w-3xl">
            <div className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C6FF3D]">
              {ironDistrictConfig.brand.subtitle}
            </div>
            <h1
              style={{ fontFamily: 'var(--font-condensed)' }}
              className="mt-4 text-[clamp(3.2rem,7.2vw,6.2rem)] font-bold uppercase leading-[0.94] tracking-tight text-[#F3F5F8]"
            >
              Built for<br/><span style={{color:"#C6FF3D"}}>strength.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#CBD0DA]">
              {ironDistrictConfig.brand.tagline} Thoughtful equipment, supportive coaching, and
              sustainable training habits without intimidation or gimmicks.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#id-join"
                className="inline-flex min-h-[48px] items-center justify-center rounded-sm bg-[#C6FF3D] px-7 py-3 text-xs font-bold uppercase tracking-wider text-[#0A0B0D] hover:bg-[#D5FF70] transition-colors whitespace-nowrap shrink-0"
              >
                Request Free Trial Visit
              </a>
              <a
                href="#id-memberships"
                className="inline-flex min-h-[48px] items-center justify-center rounded-sm border border-white/25 px-7 py-3 text-xs font-semibold uppercase tracking-wider text-[#F3F5F8] hover:border-[#C6FF3D] hover:text-[#C6FF3D] transition-colors whitespace-nowrap shrink-0"
              >
                Compare Memberships
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Facility Tour */}
      <section id="id-facilities" className="border-t border-white/10 py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C6FF3D]">
                Facility Tour
              </div>
              <h2
                style={{ fontFamily: 'var(--font-condensed)' }}
                className="mt-3 text-[clamp(2.5rem,4.5vw,3.8rem)] font-bold uppercase leading-[0.98]"
              >
                Four zones. Zero clutter.
              </h2>
              <div className="id-tour-grid mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
                {ironDistrictConfig.facilities.map((f) => (
                  <div key={f.index} className="id-tour-item border-t border-white/15 pt-4">
                    <span className="font-mono text-xs text-[#C6FF3D]">{f.index}</span>
                    <h3 className="mt-2 font-display text-lg font-bold">{f.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#9AA2B2]">{f.detail}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="lg:col-span-6">
              <button
                type="button"
                onClick={() => setLightboxIdx(1)}
                className="block w-full overflow-hidden rounded-sm text-left cursor-pointer"
              >
                <img
                  src={ironDistrictConfig.images.weights}
                  alt={ironDistrictConfig.gallery[1].alt}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="aspect-[4/3] w-full object-cover transition-transform duration-500 hover:scale-[1.03]"
                />
                <span className="mt-2.5 block text-xs text-[#9AA2B2]">
                  {ironDistrictConfig.gallery[1].caption} · Click to enlarge
                </span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Memberships */}
      <section
        id="id-memberships"
        className="border-t border-white/10 bg-[#101216] py-24"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="max-w-2xl">
            <div className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C6FF3D]">
              Memberships · Fictional Sample Pricing
            </div>
            <h2
              style={{ fontFamily: 'var(--font-condensed)' }}
              className="mt-3 text-[clamp(2.5rem,4.5vw,3.8rem)] font-bold uppercase leading-[0.98]"
            >
              Straightforward monthly plans.
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {ironDistrictConfig.memberships.map((plan) => (
              <div
                key={plan.id}
                className={`flex flex-col justify-between rounded-sm border p-7 ${
                  plan.highlighted
                    ? 'border-[#C6FF3D] bg-[#16191F]'
                    : 'border-white/12 bg-[#0A0B0D]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h3
                      style={{ fontFamily: 'var(--font-condensed)' }}
                      className="text-2xl font-bold uppercase tracking-wide"
                    >
                      {plan.name}
                    </h3>
                    {plan.highlighted && (
                      <span className="text-xs font-semibold text-[#C6FF3D]">Recommended</span>
                    )}
                  </div>
                  <div className="mt-4 flex items-baseline gap-2 border-b border-white/10 pb-5">
                    <span className="font-mono text-3xl font-semibold tabular-nums">
                      {plan.price}
                    </span>
                    <span className="text-xs text-[#9AA2B2]">{plan.period}</span>
                  </div>
                  <p className="mt-4 text-sm text-[#B8C0CF]">{plan.summary}</p>
                  <ul className="mt-5 space-y-2.5 text-sm text-[#DCE1EA]">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2.5">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#C6FF3D]" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <a
                  href="#id-join"
                  onClick={() => {
                    setFormType('membership');
                    setSelectedPlan(plan.name);
                  }}
                  className={`mt-8 inline-flex min-h-[44px] items-center justify-center rounded-sm text-xs font-bold uppercase tracking-wider transition-colors ${
                    plan.highlighted
                      ? 'bg-[#C6FF3D] text-[#0A0B0D] hover:bg-[#D5FF70]'
                      : 'border border-white/20 text-[#F3F5F8] hover:border-[#C6FF3D]'
                  }`}
                >
                  Enquire About {plan.name}
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Class Schedule */}
      <section id="id-schedule" className="border-t border-white/10 py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <div className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C6FF3D]">
                Weekly Timetable
              </div>
              <h2
                style={{ fontFamily: 'var(--font-condensed)' }}
                className="mt-3 text-[clamp(2.4rem,4vw,3.5rem)] font-bold uppercase"
              >
                Class Schedule
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {ironDistrictConfig.classCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setClassFilter(cat)}
                  className={`rounded-sm px-4 py-2 text-xs font-bold uppercase tracking-wider cursor-pointer ${
                    classFilter === cat
                      ? 'bg-[#C6FF3D] text-[#0A0B0D]'
                      : 'border border-white/15 text-[#9AA2B2] hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div tabIndex={0} role="region" aria-label="Weekly class timetable" className="mt-8 overflow-x-auto rounded-sm border border-white/12">
            <table className="w-full min-w-[600px] border-collapse text-left text-sm">
              <thead className="bg-[#14161B] text-xs uppercase tracking-wider text-[#9AA2B2]">
                <tr>
                  <th className="px-5 py-3.5 font-medium">Class</th>
                  <th className="px-5 py-3.5 font-medium">Days</th>
                  <th className="px-5 py-3.5 font-medium">Time</th>
                  <th className="px-5 py-3.5 font-medium">Coach</th>
                  <th className="px-5 py-3.5 font-medium">Level</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {filteredClasses.map((cls) => (
                  <tr key={cls.id} className="hover:bg-[#14161B]/60">
                    <td className="px-5 py-4 font-semibold text-[#F3F5F8]">
                      {cls.name}{' '}
                      <span className="ml-2 text-xs font-normal text-[#9AA2B2]">
                        {cls.duration}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-[#CBD0DA]">{cls.day}</td>
                    <td className="px-5 py-4 font-mono text-xs tabular-nums text-[#C6FF3D]">
                      {cls.time}
                    </td>
                    <td className="px-5 py-4 text-[#CBD0DA]">{cls.coach}</td>
                    <td className="px-5 py-4 text-[#9AA2B2]">{cls.level}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Trainers */}
      <section id="id-coaches" className="border-t border-white/10 bg-[#101216] py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <h2
            style={{ fontFamily: 'var(--font-condensed)' }}
            className="text-[clamp(2.4rem,4vw,3.5rem)] font-bold uppercase"
          >
            Coaching Team
          </h2>
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {ironDistrictConfig.trainers.map((t) => (
              <div key={t.name} className="rounded-sm border border-white/12 bg-[#0A0B0D] p-6">
                <div className="text-xs font-semibold text-[#C6FF3D]">{t.role}</div>
                <h3 className="mt-2 font-display text-xl font-bold">{t.name}</h3>
                <p className="mt-3 text-sm text-[#9AA2B2]">{t.focus}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Enquiry Form + Hours */}
      <section id="id-join" className="border-t border-white/10 py-24">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-5 sm:px-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2
              style={{ fontFamily: 'var(--font-condensed)' }}
              className="text-[clamp(2.4rem,4vw,3.5rem)] font-bold uppercase"
            >
              Visit Iron District
            </h2>
            <p className="mt-3 text-sm text-[#9AA2B2]">
              Try a trial request with sample details. Nothing is booked or stored.
            </p>
            <div className="mt-8 space-y-4 text-sm text-[#CBD0DA]">
              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-4 w-4 text-[#C6FF3D]" />
                <div>
                  {ironDistrictConfig.hours.map((h) => (
                    <div key={h.day}>
                      <strong>{h.day}:</strong> {h.time}
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 text-[#C6FF3D]" />
                <span>{ironDistrictConfig.contact.address}</span>
              </div>
            </div>

            <div id="id-faq" className="mt-10 border-t border-white/12 pt-6">
              <div className="text-xs font-semibold uppercase tracking-widest text-[#C6FF3D]">
                Quick FAQ
              </div>
              <div className="mt-3 divide-y divide-white/10">
                {ironDistrictConfig.faqs.map((f, idx) => (
                  <div key={f.q}>
                    <button
                      type="button"
                      onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                      aria-expanded={openFaq === idx}
                      className="flex w-full items-center justify-between gap-3 py-3 text-left text-sm font-medium text-[#F3F5F8] cursor-pointer"
                    >
                      <span>{f.q}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 transition-transform ${
                          openFaq === idx ? 'rotate-180 text-[#C6FF3D]' : ''
                        }`}
                      />
                    </button>
                    {openFaq === idx && (
                      <p className="pb-3 text-xs leading-relaxed text-[#9AA2B2]">{f.a}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              className="rounded-sm border border-white/12 bg-[#14161B] p-6 sm:p-8"
            >
              <div className="flex gap-2 border-b border-white/10 pb-4">
                <button
                  type="button"
                  onClick={() => setFormType('trial')}
                  className={`rounded-sm px-4 py-2 text-xs font-bold uppercase cursor-pointer ${
                    formType === 'trial' ? 'bg-[#C6FF3D] text-[#0A0B0D]' : 'text-[#9AA2B2]'
                  }`}
                >
                  Free Trial
                </button>
                <button
                  type="button"
                  onClick={() => setFormType('membership')}
                  className={`rounded-sm px-4 py-2 text-xs font-bold uppercase cursor-pointer ${
                    formType === 'membership' ? 'bg-[#C6FF3D] text-[#0A0B0D]' : 'text-[#9AA2B2]'
                  }`}
                >
                  Membership Enquiry
                </button>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="id-name" className="block text-xs text-[#CBD0DA]">
                    Name *
                  </label>
                  <input
                    id="id-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="mt-1.5 w-full rounded-sm border border-white/15 bg-[#0A0B0D] px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
                <div>
                  <label htmlFor="id-phone" className="block text-xs text-[#CBD0DA]">
                    Phone *
                  </label>
                  <input
                    id="id-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98XXXXXXXX"
                    className="mt-1.5 w-full rounded-sm border border-white/15 bg-[#0A0B0D] px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
              </div>

              <div className="mt-4">
                <label htmlFor="id-plan" className="block text-xs text-[#CBD0DA]">
                  Plan interest
                </label>
                <select
                  id="id-plan"
                  value={selectedPlan}
                  onChange={(e) => setSelectedPlan(e.target.value)}
                  className="mt-1.5 w-full rounded-sm border border-white/15 bg-[#0A0B0D] px-3.5 py-2.5 text-sm text-white"
                >
                  {ironDistrictConfig.memberships.map((m) => (
                    <option key={m.id} value={m.name}>
                      {m.name} ({m.price})
                    </option>
                  ))}
                </select>
              </div>

              <div className="mt-4">
                <label htmlFor="id-goal" className="block text-xs text-[#CBD0DA]">
                  Training focus or questions (optional)
                </label>
                <textarea
                  id="id-goal"
                  rows={3}
                  value={goalNote}
                  onChange={(e) => setGoalNote(e.target.value)}
                  placeholder="Preferred visit time, beginner orientation, or class questions..."
                  className="mt-1.5 w-full rounded-sm border border-white/15 bg-[#0A0B0D] px-3.5 py-2.5 text-sm text-white"
                />
              </div>

              <button
                type="submit"
                className="mt-6 inline-flex min-h-[46px] items-center justify-center rounded-sm bg-[#C6FF3D] px-6 text-xs font-bold uppercase tracking-wider text-[#0A0B0D] hover:bg-[#D5FF70] cursor-pointer"
              >
                Validate Demo Enquiry
              </button>

              {notice && (
                <div
                  role="status"
                  className="mt-5 rounded-sm border border-[#C6FF3D]/35 bg-[#C6FF3D]/10 p-4 text-xs text-[#F3F5F8]"
                >
                  <p>{notice}</p>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="mt-3 inline-flex items-center gap-1.5 rounded border border-white/25 px-3 py-1.5 text-xs cursor-pointer"
                  >
                    {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? 'Copied summary' : 'Copy enquiry summary'}
                  </button>
                </div>
              )}
            </form>
          </div>
        </div>
      </section>

      <GalleryLightbox
        photos={ironDistrictConfig.gallery}
        activeIndex={lightboxIdx}
        onClose={() => setLightboxIdx(null)}
        onChangeIndex={setLightboxIdx}
      />

      </main>
      <DemoReturnBar
        templateName={ironDistrictConfig.brand.name}
        onBackToAgency={onBackToAgency}
        onGetSimilar={onGetSimilar}
      />
    </div>
  );
}
