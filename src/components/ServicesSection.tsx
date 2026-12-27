import { siteConfig } from '../config/siteConfig';

export function ServicesSection() {
  return (
    <section
      id="services"
      className="border-t border-white/10 bg-[#0B0B0E] py-24 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <div className="text-xs font-medium text-[#A8ADB8]">
              Services · Built For Real Business Outcomes
            </div>
            <h2 className="mt-3 font-display text-[clamp(2rem,3.6vw,3.25rem)] font-bold leading-[1.08] tracking-[-0.025em] text-[#F5F4F0]">
              Everything independent businesses need online.
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-[#A8ADB8]">
            Practical digital capabilities explained around what they actually do for your diners,
            members, and appointment bookings.
          </p>
        </div>

        {/* Asymmetric editorial grid */}
        <div className="mt-14 grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-white/10 bg-white/10 md:grid-cols-2 lg:grid-cols-3">
          {siteConfig.services.map((service) => (
            <div
              key={service.index}
              className={`flex flex-col justify-between bg-[#0B0B0E] p-6 sm:p-8 transition-colors duration-200 hover:bg-[#111116] ${
                service.span === 'wide' ? 'md:col-span-2 lg:col-span-2' : ''
              }`}
            >
              <div>
                <span className="font-mono text-xs tabular-nums text-[#8F95A3]">
                  {service.index}.
                </span>
                <h3 className="mt-3 font-display text-xl font-semibold tracking-tight text-[#F5F4F0]">
                  {service.title}
                </h3>
                <p className="mt-3 max-w-xl text-sm leading-[1.68] text-[#B8BDC9]">
                  {service.benefit}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
