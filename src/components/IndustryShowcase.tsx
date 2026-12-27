import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight } from 'lucide-react';
import { IndustryId, IndustryShowcaseItem, siteConfig } from '../config/siteConfig';

gsap.registerPlugin(ScrollTrigger);

interface IndustryShowcaseProps {
  onSelectIndustryEnquiry: (industry: IndustryId) => void;
}

function IndustryInteractivePanel({
  item,
  onSelectIndustryEnquiry,
}: {
  item: IndustryShowcaseItem;
  onSelectIndustryEnquiry: (industry: IndustryId) => void;
}) {
  const [activeTabId, setActiveTabId] = useState(item.previewTabs[0].id);
  const currentTab = item.previewTabs.find((t) => t.id === activeTabId) ?? item.previewTabs[0];

  return (
    <article
      id={`industry-${item.id}`}
      className="industry-chapter relative py-20 sm:py-28 transition-colors duration-500"
      style={{
        backgroundColor: item.theme.bg,
        color: item.theme.text,
        borderTop: `1px solid ${item.theme.border}`,
      }}
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-stretch gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-14">
        {/* Copy Column */}
        <div className="flex flex-col justify-between lg:col-span-5">
          <div>
            <div
              className="flex items-center gap-2 text-xs font-medium"
              style={{ color: item.theme.muted }}
            >
              <span>{item.name}</span>
              <span aria-hidden="true">·</span>
              <span>{item.conceptName} concept direction</span>
            </div>

            <h3 className="mt-4 font-display text-[clamp(2rem,3.4vw,3rem)] font-bold leading-[1.08] tracking-[-0.025em]">
              {item.headline}
            </h3>

            <p
              className="mt-5 max-w-lg text-base leading-[1.68]"
              style={{ color: item.theme.muted }}
            >
              {item.subcopy}
            </p>

            <ul className="mt-8 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {item.features.map((feat) => (
                <li
                  key={feat}
                  className="flex items-center gap-2.5 border-t pt-2.5 text-sm"
                  style={{ borderColor: item.theme.border, color: item.theme.text }}
                >
                  <span aria-hidden="true" style={{ color: item.theme.accent }}>
                    —
                  </span>
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-10 pt-4">
            <button
              type="button"
              onClick={() => onSelectIndustryEnquiry(item.id)}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-md px-6 py-3 text-sm font-semibold transition-transform duration-150 hover:translate-x-0.5 whitespace-nowrap shrink-0 cursor-pointer"
              style={{
                backgroundColor: item.theme.accent,
                color: item.theme.accentText,
              }}
            >
              {item.ctaLabel}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Interactive Concept Website Preview Column */}
        <div className="lg:col-span-7">
          <div
            className="industry-preview-card flex h-full flex-col overflow-hidden rounded-xl border"
            style={{
              backgroundColor: item.theme.surface,
              borderColor: item.theme.border,
            }}
          >
            {/* Minimal preview window bar */}
            <div
              className="flex items-center justify-between border-b px-5 py-3 text-xs"
              style={{ borderColor: item.theme.border, color: item.theme.muted }}
            >
              <span className="font-display font-semibold" style={{ color: item.theme.text }}>
                {item.conceptName}
              </span>
              <span>Interactive Concept Preview</span>
            </div>

            {/* Editorial Photography */}
            <div className="relative aspect-[16/9] w-full overflow-hidden">
              <img
                src={item.image}
                alt={item.imageAlt}
                loading="lazy"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent"
                aria-hidden="true"
              />
              <div className="absolute bottom-4 left-5 right-5 flex flex-wrap items-end justify-between gap-3">
                <div className="font-display text-2xl font-bold tracking-tight text-white">
                  {item.conceptName}
                </div>
                <span className="text-xs font-medium text-white/85">
                  {item.previewActionLabel}
                </span>
              </div>
            </div>

            {/* Interactive Tab Switcher inside Concept Preview */}
            <div className="flex flex-1 flex-col p-5 sm:p-6">
              <div
                className="flex flex-wrap items-center justify-between gap-4 border-b pb-4"
                style={{ borderColor: item.theme.border }}
              >
                <div className="font-display text-lg font-semibold">{currentTab.heading}</div>
                <div
                  role="tablist"
                  aria-label={`${item.conceptName} preview tabs`}
                  className="inline-flex items-center gap-1 rounded-md p-1"
                  style={{ backgroundColor: item.theme.bg }}
                >
                  {item.previewTabs.map((tab) => {
                    const active = tab.id === activeTabId;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setActiveTabId(tab.id)}
                        className="rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        style={
                          active
                            ? { backgroundColor: item.theme.accent, color: item.theme.accentText }
                            : { color: item.theme.muted }
                        }
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-4 divide-y" style={{ borderColor: item.theme.border }}>
                {currentTab.items.map((row) => (
                  <div
                    key={row.name}
                    className="flex items-start justify-between gap-4 py-3.5 first:pt-1 last:pb-0"
                    style={{ borderColor: item.theme.border }}
                  >
                    <div>
                      <div className="text-sm font-semibold">{row.name}</div>
                      <div className="mt-0.5 text-xs" style={{ color: item.theme.muted }}>
                        {row.detail}
                      </div>
                    </div>
                    <div
                      className="shrink-0 font-mono text-xs font-medium tabular-nums"
                      style={{ color: item.theme.accent }}
                    >
                      {row.meta}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

export function IndustryShowcase({ onSelectIndustryEnquiry }: IndustryShowcaseProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const cards = gsap.utils.toArray<HTMLElement>('.industry-preview-card');
      cards.forEach((card) => {
        gsap.fromTo(
          card,
          { y: 28, opacity: 0.92 },
          {
            y: 0,
            opacity: 1,
            duration: 0.85,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: card,
              start: 'top 86%',
              end: 'top 42%',
              scrub: 0.4,
            },
          }
        );
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section id="industries" ref={containerRef} className="bg-[#08080A]">
      <div className="mx-auto max-w-7xl px-5 pt-24 pb-14 sm:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <div className="text-xs font-medium text-[#A8ADB8]">
              Industry Focus · Scroll Showcase
            </div>
            <h2 className="mt-3 font-display text-[clamp(2rem,3.6vw,3.25rem)] font-bold leading-[1.08] tracking-[-0.025em] text-[#F5F4F0]">
              Four industries. Four distinct digital worlds.
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-[#A8ADB8]">
            A fine dining restaurant should never feel like a fitness studio. Scroll through how we
            tailor palette, typography, and enquiry flow to each sector.
          </p>
        </div>
      </div>

      {siteConfig.industries.map((item) => (
        <IndustryInteractivePanel
          key={item.id}
          item={item}
          onSelectIndustryEnquiry={onSelectIndustryEnquiry}
        />
      ))}
    </section>
  );
}
