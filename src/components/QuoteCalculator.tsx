import { useMemo, useState } from 'react';
import { ArrowRight, MessageSquare } from 'lucide-react';
import {
  buildWhatsAppUrl,
  formatINR,
  IndustryId,
  PackageId,
  siteConfig,
} from '../config/siteConfig';

export interface QuoteEstimatePayload {
  industry: string;
  packageId: PackageId;
  packageName: string;
  pages: number;
  booking: boolean;
  admin: boolean;
  animations: boolean;
  maintenance: boolean;
  estimatedTotal: number;
}

interface QuoteCalculatorProps {
  onApplyToContact: (quote: QuoteEstimatePayload) => void;
}

export function QuoteCalculator({ onApplyToContact }: QuoteCalculatorProps) {
  const [industry, setIndustry] = useState<IndustryId | 'other'>('restaurants');
  const [packageId, setPackageId] = useState<PackageId>('professional');
  const [pages, setPages] = useState<number>(5);
  const [booking, setBooking] = useState<boolean>(false);
  const [admin, setAdmin] = useState<boolean>(false);
  const [animations, setAnimations] = useState<boolean>(false);
  const [maintenance, setMaintenance] = useState<boolean>(false);
  const [waNotice, setWaNotice] = useState<string>('');

  const selectedPkg = useMemo(
    () => siteConfig.pricing.find((p) => p.id === packageId) ?? siteConfig.pricing[1],
    [packageId]
  );

  const calculation = useMemo(() => {
    const base = selectedPkg.price;
    const includedPages = selectedPkg.pagesIncluded;
    const extraPages = Math.max(0, pages - includedPages);
    const extraPagesCost = extraPages * siteConfig.calculatorOptions.extraPagePrice;

    const bookingCost = booking && packageId !== 'premium'
      ? siteConfig.calculatorOptions.addons.booking.price
      : 0;
    const adminCost = admin && packageId !== 'premium'
      ? siteConfig.calculatorOptions.addons.admin.price
      : 0;
    const animationsCost = animations && packageId !== 'premium'
      ? siteConfig.calculatorOptions.addons.animations.price
      : 0;

    const oneTimeTotal = base + extraPagesCost + bookingCost + adminCost + animationsCost;
    const monthlyTotal = maintenance ? siteConfig.calculatorOptions.maintenanceMonthly : 0;

    return {
      base,
      includedPages,
      extraPages,
      extraPagesCost,
      bookingCost,
      adminCost,
      animationsCost,
      oneTimeTotal,
      monthlyTotal,
    };
  }, [selectedPkg, pages, booking, admin, animations, maintenance, packageId]);

  const industryLabel =
    siteConfig.calculatorOptions.industries.find((i) => i.id === industry)?.label ?? 'Business';

  const handlePackageChange = (id: PackageId) => {
    setPackageId(id);
    const pkg = siteConfig.pricing.find((p) => p.id === id);
    if (pkg) {
      setPages(pkg.pagesIncluded);
    }
    setWaNotice('');
  };

  const buildPayload = (): QuoteEstimatePayload => ({
    industry: industryLabel,
    packageId,
    packageName: selectedPkg.name,
    pages,
    booking,
    admin,
    animations,
    maintenance,
    estimatedTotal: calculation.oneTimeTotal,
  });

  const waQuoteUrl = useMemo(() => {
    const lines = [
      `Hi Rayzr Digital, I generated a website estimate:`,
      `- Industry: ${industryLabel}`,
      `- Package: ${selectedPkg.name} (${selectedPkg.priceFormatted})`,
      `- Pages: ${pages}`,
      `- Booking functionality: ${booking ? 'Yes' : 'No'}`,
      `- Admin dashboard: ${admin ? 'Yes' : 'No'}`,
      `- Custom animations: ${animations ? 'Yes' : 'No'}`,
      `- Optional maintenance: ${maintenance ? 'Yes (from ₹499/mo)' : 'No'}`,
      `- Estimated one-time total: ${formatINR(calculation.oneTimeTotal)}`,
      `(Subject to final scope confirmation)`,
    ];
    return buildWhatsAppUrl(lines.join('\n'));
  }, [industryLabel, selectedPkg, pages, booking, admin, animations, maintenance, calculation.oneTimeTotal]);

  const handleWhatsAppUnconfigured = () => {
    setWaNotice(
      'WhatsApp number is not configured yet in src/config/siteConfig.ts. Use "Send Estimate to Enquiry Form" above to copy or forward your brief.'
    );
  };

  return (
    <section
      id="calculator"
      className="border-t border-white/10 bg-[#0B0B0E] py-24 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="max-w-2xl">
          <div className="text-xs font-medium text-[#A8ADB8]">
            Interactive Quote Calculator
          </div>
          <h2 className="mt-3 font-display text-[clamp(2rem,3.6vw,3.25rem)] font-bold leading-[1.08] tracking-[-0.025em] text-[#F5F4F0]">
            Estimate your website scope.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-[#A8ADB8]">
            Configure what your business needs to see a transparent ballpark estimate. All quotes
            remain subject to final written scope confirmation.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* Controls Column */}
          <div className="space-y-8 rounded-xl border border-white/10 bg-[#101014] p-6 sm:p-8 lg:col-span-7">
            {/* Industry */}
            <div>
              <label className="block text-sm font-semibold text-[#F5F4F0]">
                1. Business industry
              </label>
              <div className="mt-3 flex flex-wrap gap-2">
                {siteConfig.calculatorOptions.industries.map((item) => {
                  const active = industry === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setIndustry(item.id)}
                      className={`min-h-[40px] rounded-md px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-[#F5F4F0] text-[#08080A]'
                          : 'border border-white/15 bg-transparent text-[#C6C9D2] hover:border-white/35'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Package */}
            <div className="border-t border-white/10 pt-7">
              <label className="block text-sm font-semibold text-[#F5F4F0]">
                2. Starting package
              </label>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {siteConfig.pricing.map((pkg) => {
                  const active = packageId === pkg.id;
                  return (
                    <button
                      key={pkg.id}
                      type="button"
                      onClick={() => handlePackageChange(pkg.id)}
                      className={`flex flex-col items-start rounded-lg border p-4 text-left transition-colors cursor-pointer ${
                        active
                          ? 'border-[#7C5CFF] bg-[#181626]'
                          : 'border-white/12 bg-[#141419] hover:border-white/25'
                      }`}
                    >
                      <span className="font-display text-base font-semibold text-[#F5F4F0]">
                        {pkg.name}
                      </span>
                      <span className="mt-1 font-mono text-sm tabular-nums text-[#C6C9D2]">
                        {pkg.priceFormatted}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Number of Pages */}
            <div className="border-t border-white/10 pt-7">
              <div className="flex items-center justify-between gap-4">
                <label
                  htmlFor="quote-pages-slider"
                  className="text-sm font-semibold text-[#F5F4F0]"
                >
                  3. Number of pages
                </label>
                <span className="font-mono text-sm font-medium tabular-nums text-[#9E86FF]">
                  {pages} {pages === 1 ? 'page' : 'pages'}
                </span>
              </div>
              <input
                id="quote-pages-slider"
                type="range"
                min={1}
                max={12}
                value={pages}
                onChange={(e) => setPages(Number(e.target.value))}
                className="rayzr-range mt-4"
              />
              <div className="mt-2 flex items-center justify-between text-xs text-[#8F95A3]">
                <span>1 page</span>
                <span>
                  {selectedPkg.name} includes up to {calculation.includedPages}
                </span>
                <span>12 pages</span>
              </div>
            </div>

            {/* Functional Add-ons */}
            <div className="border-t border-white/10 pt-7">
              <div className="text-sm font-semibold text-[#F5F4F0]">
                4. Additional features
              </div>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {[
                  {
                    id: 'booking',
                    checked: booking,
                    onChange: () => setBooking((v) => !v),
                    label: siteConfig.calculatorOptions.addons.booking.label,
                    priceLabel:
                      packageId === 'premium'
                        ? 'Included in Premium scope'
                        : `+${formatINR(siteConfig.calculatorOptions.addons.booking.price)}`,
                  },
                  {
                    id: 'admin',
                    checked: admin,
                    onChange: () => setAdmin((v) => !v),
                    label: siteConfig.calculatorOptions.addons.admin.label,
                    priceLabel:
                      packageId === 'premium'
                        ? 'Included where required'
                        : `+${formatINR(siteConfig.calculatorOptions.addons.admin.price)}`,
                  },
                  {
                    id: 'animations',
                    checked: animations,
                    onChange: () => setAnimations((v) => !v),
                    label: siteConfig.calculatorOptions.addons.animations.label,
                    priceLabel:
                      packageId === 'premium'
                        ? 'Included in Premium'
                        : `+${formatINR(siteConfig.calculatorOptions.addons.animations.price)}`,
                  },
                  {
                    id: 'maintenance',
                    checked: maintenance,
                    onChange: () => setMaintenance((v) => !v),
                    label: 'Optional monthly maintenance',
                    priceLabel: `From ${formatINR(siteConfig.calculatorOptions.maintenanceMonthly)}/mo`,
                  },
                ].map((opt) => (
                  <label
                    key={opt.id}
                    className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition-colors ${
                      opt.checked
                        ? 'border-[#7C5CFF] bg-[#181626]'
                        : 'border-white/12 bg-[#141419] hover:border-white/25'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={opt.checked}
                      onChange={opt.onChange}
                      className="mt-0.5 h-4 w-4 accent-[#7C5CFF]"
                    />
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-[#F5F4F0]">{opt.label}</div>
                      <div className="mt-0.5 font-mono text-xs tabular-nums text-[#A8ADB8]">
                        {opt.priceLabel}
                      </div>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Live Summary Panel */}
          <div className="rounded-xl border border-white/15 bg-[#111118] p-6 sm:p-8 lg:sticky lg:top-24 lg:col-span-5">
            <div className="text-xs font-medium text-[#A8ADB8]">
              Estimated Project Summary
            </div>

            <div className="mt-4 border-b border-white/10 pb-6">
              <div className="font-mono text-4xl font-semibold tabular-nums tracking-tight text-[#F5F4F0] sm:text-5xl">
                {formatINR(calculation.oneTimeTotal)}
              </div>
              <div className="mt-2 text-xs text-[#A8ADB8]">
                Estimated one-time build cost
                {calculation.monthlyTotal > 0 && (
                  <> · +{formatINR(calculation.monthlyTotal)}/month optional maintenance</>
                )}
              </div>
            </div>

            <dl className="mt-6 space-y-3 text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-[#A8ADB8]">Industry</dt>
                <dd className="font-medium text-[#F5F4F0]">{industryLabel}</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-[#A8ADB8]">{selectedPkg.name} package</dt>
                <dd className="font-mono tabular-nums text-[#F5F4F0]">
                  {formatINR(calculation.base)}
                </dd>
              </div>
              {calculation.extraPages > 0 && (
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-[#A8ADB8]">
                    Extra pages ({calculation.extraPages})
                  </dt>
                  <dd className="font-mono tabular-nums text-[#F5F4F0]">
                    +{formatINR(calculation.extraPagesCost)}
                  </dd>
                </div>
              )}
              {calculation.bookingCost > 0 && (
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-[#A8ADB8]">Booking functionality</dt>
                  <dd className="font-mono tabular-nums text-[#F5F4F0]">
                    +{formatINR(calculation.bookingCost)}
                  </dd>
                </div>
              )}
              {calculation.adminCost > 0 && (
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-[#A8ADB8]">Basic admin dashboard</dt>
                  <dd className="font-mono tabular-nums text-[#F5F4F0]">
                    +{formatINR(calculation.adminCost)}
                  </dd>
                </div>
              )}
              {calculation.animationsCost > 0 && (
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-[#A8ADB8]">Custom scroll animations</dt>
                  <dd className="font-mono tabular-nums text-[#F5F4F0]">
                    +{formatINR(calculation.animationsCost)}
                  </dd>
                </div>
              )}
            </dl>

            <div className="mt-8 space-y-3">
              <button
                type="button"
                onClick={() => onApplyToContact(buildPayload())}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-md bg-[#F5F4F0] px-5 py-3 text-sm font-semibold text-[#08080A] hover:bg-[#9E86FF] transition-colors cursor-pointer"
              >
                Send Estimate to Enquiry Form
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              {waQuoteUrl ? (
                <a
                  href={waQuoteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-md border border-white/18 px-5 py-3 text-sm font-medium text-[#F5F4F0] hover:border-[#9E86FF] hover:text-[#9E86FF] transition-colors"
                >
                  <MessageSquare className="h-4 w-4" aria-hidden="true" />
                  Share Estimate on WhatsApp
                </a>
              ) : (
                <button
                  type="button"
                  onClick={handleWhatsAppUnconfigured}
                  className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-md border border-white/18 px-5 py-3 text-sm font-medium text-[#F5F4F0] hover:border-[#9E86FF] hover:text-[#9E86FF] transition-colors cursor-pointer"
                >
                  <MessageSquare className="h-4 w-4" aria-hidden="true" />
                  Share Estimate on WhatsApp
                </button>
              )}
            </div>

            {waNotice && (
              <p
                role="status"
                className="mt-4 rounded-md border border-amber-400/30 bg-amber-400/10 p-3 text-xs leading-relaxed text-amber-200"
              >
                {waNotice}
              </p>
            )}

            <p className="mt-5 text-xs leading-relaxed text-[#8F95A3]">
              Estimates are indicative only and subject to final scope confirmation. Domain
              registration and paid third-party integrations are excluded.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
