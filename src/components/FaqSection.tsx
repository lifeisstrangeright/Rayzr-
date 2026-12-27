import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="faq"
      className="border-t border-white/10 bg-[#0B0B0E] py-24 sm:py-28"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-5 sm:px-8 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <div className="text-xs font-medium text-[#A8ADB8]">
            Frequently Asked Questions
          </div>
          <h2 className="mt-3 font-display text-[clamp(2rem,3.4vw,2.9rem)] font-bold leading-[1.08] tracking-[-0.025em] text-[#F5F4F0]">
            Straight answers before we start.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-[#A8ADB8]">
            Every answer reflects actual package scope without hidden clauses or inflated promises.
          </p>
        </div>

        <div className="divide-y divide-white/10 border-t border-b border-white/10 lg:col-span-8">
          {siteConfig.faqs.map((faq, idx) => {
            const isOpen = openIndex === idx;
            const panelId = `faq-panel-${idx}`;
            const buttonId = `faq-button-${idx}`;
            return (
              <div key={faq.q}>
                <button
                  id={buttonId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="flex min-h-[60px] w-full items-center justify-between gap-4 py-5 text-left transition-colors hover:text-[#9E86FF] cursor-pointer"
                >
                  <span className="font-display text-base font-semibold text-[#F5F4F0] sm:text-lg">
                    {faq.q}
                  </span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-[#A8ADB8] transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-[#9E86FF]' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    className="pb-6 pr-8 text-sm leading-[1.7] text-[#B8BDC9]"
                  >
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
