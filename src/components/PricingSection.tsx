import { ArrowRight, Check } from 'lucide-react';
import { PackageId, siteConfig } from '../config/siteConfig';

interface PricingSectionProps {
  onSelectPackage: (pkg: PackageId) => void;
}

export function PricingSection({ onSelectPackage }: PricingSectionProps) {
  return (
    <section
      id="pricing"
      className="border-t border-white/10 bg-[#08080A] py-24 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <div className="text-xs font-medium text-[#A8ADB8]">
              Transparent Pricing · One-Time Website Builds
            </div>
            <h2 className="mt-3 font-display text-[clamp(2rem,3.6vw,3.25rem)] font-bold leading-[1.08] tracking-[-0.025em] text-[#F5F4F0]">
              Clear packages. No hidden retainers.
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-[#A8ADB8]">
            Choose a straightforward starting point, or calculate a custom scope below before
            reaching out.
          </p>
        </div>

        {/* 3 Main Packages */}
        <div className="mt-14 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-3">
          {siteConfig.pricing.map((pkg) => (
            <div
              key={pkg.id}
              className={`flex flex-col justify-between rounded-xl border p-7 sm:p-8 ${
                pkg.recommended
                  ? 'border-[#7C5CFF] bg-[#13121C]'
                  : 'border-white/12 bg-[#101014]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-display text-2xl font-bold tracking-tight text-[#F5F4F0]">
                    {pkg.name}
                  </h3>
                  {pkg.recommended && (
                    <span className="text-xs font-semibold text-[#9E86FF]">
                      Recommended
                    </span>
                  )}
                </div>

                <div className="mt-5 flex items-baseline gap-2 border-b border-white/10 pb-6">
                  <span className="font-mono text-4xl font-medium tabular-nums tracking-tight text-[#F5F4F0]">
                    {pkg.priceFormatted}
                  </span>
                  <span className="text-xs text-[#A8ADB8]">{pkg.billingNote}</span>
                </div>

                <p className="mt-5 text-sm leading-relaxed text-[#B8BDC9]">
                  {pkg.tagline}
                </p>

                <ul className="mt-6 space-y-3 text-sm text-[#D4D7DF]">
                  {pkg.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5">
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#9E86FF]"
                        aria-hidden="true"
                      />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 pt-4">
                <button
                  type="button"
                  onClick={() => onSelectPackage(pkg.id)}
                  className={`inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-md px-5 py-3 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    pkg.recommended
                      ? 'bg-[#7C5CFF] text-white hover:bg-[#9E86FF] hover:text-[#08080A]'
                      : 'border border-white/18 text-[#F5F4F0] hover:bg-[#F5F4F0] hover:text-[#08080A]'
                  }`}
                >
                  {pkg.ctaLabel}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Optional Maintenance & Exclusions Row */}
        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="rounded-xl border border-white/10 bg-[#101014] p-6 sm:p-8 lg:col-span-7">
            <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <h3 className="font-display text-xl font-semibold text-[#F5F4F0]">
                  {siteConfig.maintenance.name}
                </h3>
                <div className="mt-1 text-xs text-[#A8ADB8]">
                  {siteConfig.maintenance.note}
                </div>
              </div>
              <div className="font-mono text-2xl font-medium tabular-nums text-[#F5F4F0]">
                {siteConfig.maintenance.priceFormatted}
              </div>
            </div>
            <ul className="mt-5 grid grid-cols-1 gap-2.5 text-sm text-[#C6C9D2] sm:grid-cols-2">
              {siteConfig.maintenance.features.map((feat) => (
                <li key={feat} className="flex items-center gap-2">
                  <span aria-hidden="true" className="text-[#9E86FF]">
                    —
                  </span>
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#101014] p-6 sm:p-8 lg:col-span-5">
            <div>
              <h3 className="font-display text-xl font-semibold text-[#F5F4F0]">
                Need a custom quote?
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#B8BDC9]">
                {siteConfig.pricingDisclaimer}
              </p>
            </div>
            <div className="mt-6">
              <a
                href="#contact"
                className="inline-flex min-h-[42px] items-center gap-2 text-sm font-semibold text-[#9E86FF] hover:text-[#F5F4F0] transition-colors"
              >
                Request a custom quotation
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
