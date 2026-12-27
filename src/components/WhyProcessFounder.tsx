import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { siteConfig } from '../config/siteConfig';

gsap.registerPlugin(ScrollTrigger);

export function WhyProcessFounder() {
  const processRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const steps = gsap.utils.toArray<HTMLElement>('.process-step');
      gsap.fromTo(
        steps,
        { y: 20, opacity: 0.7 },
        {
          y: 0,
          opacity: 1,
          duration: 0.55,
          stagger: 0.1,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: processRef.current,
            start: 'top 78%',
            once: true,
          },
        }
      );
    }, processRef);

    return () => ctx.revert();
  }, []);

  return (
    <>
      {/* Why Choose Rayzr Digital */}
      <section className="border-t border-white/10 bg-[#08080A] py-24 sm:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="max-w-2xl">
            <div className="text-xs font-medium text-[#A8ADB8]">
              Why Choose {siteConfig.brand.name}
            </div>
            <h2 className="mt-3 font-display text-[clamp(2rem,3.6vw,3.25rem)] font-bold leading-[1.08] tracking-[-0.025em] text-[#F5F4F0]">
              Built with care, priced honestly.
            </h2>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {siteConfig.whyChoose.map((item, idx) => (
              <div key={item.title} className="border-t border-white/12 pt-5">
                <span className="font-mono text-xs tabular-nums text-[#8F95A3]">
                  0{idx + 1}
                </span>
                <h3 className="mt-2.5 font-display text-lg font-semibold text-[#F5F4F0]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#B8BDC9]">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5-Step Development Process */}
      <section
        id="process"
        ref={processRef}
        className="border-t border-white/10 bg-[#0B0B0E] py-24 sm:py-28"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <div className="text-xs font-medium text-[#A8ADB8]">
                Development Process · Simple & Clear
              </div>
              <h2 className="mt-3 font-display text-[clamp(2rem,3.6vw,3.25rem)] font-bold leading-[1.08] tracking-[-0.025em] text-[#F5F4F0]">
                From first chat to live website.
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-[#A8ADB8]">
              Designed for busy business owners—no confusing technical jargon or drawn-out meetings.
            </p>
          </div>

          <ol className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-5">
            {siteConfig.process.map((item) => (
              <li
                key={item.step}
                className="process-step flex flex-col justify-between rounded-xl border border-white/10 bg-[#101014] p-6"
              >
                <div>
                  <div className="font-mono text-sm font-medium tabular-nums text-[#9E86FF]">
                    {item.step}
                  </div>
                  <h3 className="mt-4 font-display text-xl font-bold text-[#F5F4F0]">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#B8BDC9]">
                    {item.description}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* About the Founder */}
      <section
        id="founder"
        className="border-t border-white/10 bg-[#08080A] py-24 sm:py-28"
      >
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <div className="text-xs font-medium text-[#A8ADB8]">About the Founder</div>
            <h2 className="mt-3 font-display text-[clamp(2rem,3.4vw,3rem)] font-bold leading-[1.08] tracking-[-0.025em] text-[#F5F4F0]">
              {siteConfig.founder.name}
            </h2>
            <p className="mt-2 text-sm font-medium text-[#9E86FF]">
              {siteConfig.founder.role}
            </p>
            <div className="mt-6 h-px w-16 bg-white/20" />
            <p className="mt-5 text-xs leading-relaxed text-[#8F95A3]">
              A founder photograph can be added inside src/config/siteConfig.ts once supplied.
            </p>
          </div>

          <div className="lg:col-span-7">
            <div className="space-y-5 text-base leading-[1.72] text-[#D4D7DF]">
              {siteConfig.founder.bio.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>

            <ul className="mt-8 grid grid-cols-1 gap-4 border-t border-white/10 pt-6 sm:grid-cols-3">
              {siteConfig.founder.principles.map((p) => (
                <li key={p} className="text-sm leading-relaxed text-[#B8BDC9]">
                  {p}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
