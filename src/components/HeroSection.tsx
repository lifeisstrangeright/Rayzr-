import { motion } from 'framer-motion';
import { ArrowDownRight, ArrowRight } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';
import { HeroScene3D } from './HeroScene3D';
import { MagneticButton } from './MagneticButton';

export function HeroSection() {
  return (
    <section
      id="top"
      className="relative flex min-h-[100svh] flex-col justify-center overflow-x-clip bg-[#08080A] pt-20 pb-14 lg:pt-24 lg:pb-16"
    >
      {/* Subtle overhead ambient violet wash (non-distracting radial gradient, zero glow blobs) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[620px] bg-[radial-gradient(ellipse_65%_45%_at_72%_28%,rgba(124,92,255,0.16),transparent_70%)]"
      />

      <div className="relative mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:gap-8">
        {/* Left column: clear 5-second proposition */}
        <div className="lg:col-span-6">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#C6C9D2]"
          >
            <span className="font-display text-sm font-semibold tracking-tight text-[#F5F4F0]">
              {siteConfig.brand.name}
            </span>
            <span aria-hidden="true" className="text-white/30">
              ·
            </span>
            <span>{siteConfig.brand.tagline}</span>
            <span aria-hidden="true" className="text-white/30">
              ·
            </span>
            <span>{siteConfig.brand.region}</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.72, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="mt-6 max-w-2xl font-display text-[clamp(2.35rem,4.4vw,3.9rem)] font-bold leading-[1.06] tracking-[-0.03em] text-[#F5F4F0]"
          >
            {siteConfig.hero.headline}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="mt-6 max-w-xl text-base leading-[1.68] text-[#B8BDC9] sm:text-lg"
          >
            {siteConfig.hero.supportingText}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.68, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="mt-8 flex flex-wrap items-center gap-4"
          >
            <MagneticButton>
              <a
                href="#contact"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-md bg-[#F5F4F0] px-6 py-3 text-sm font-semibold text-[#08080A] hover:bg-[#9E86FF] transition-colors whitespace-nowrap shrink-0"
              >
                {siteConfig.hero.primaryCta}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </MagneticButton>
            <a
              href="#work"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-md border border-white/18 px-6 py-3 text-sm font-medium text-[#F5F4F0] hover:border-[#9E86FF] hover:text-[#9E86FF] transition-colors whitespace-nowrap shrink-0"
            >
              {siteConfig.hero.secondaryCta}
              <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.34 }}
            className="mt-8 flex items-center gap-4 border-t border-white/10 pt-5 text-sm text-[#C6C9D2]"
          >
            <span className="font-mono font-medium tabular-nums text-[#F5F4F0]">
              {siteConfig.hero.priceNote}
            </span>
            <span aria-hidden="true" className="text-white/25">
              /
            </span>
            <span>No compulsory monthly retainer</span>
          </motion.div>
        </div>

        {/* Right column: Interactive 3D Floating Website Previews */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.85, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
          className="relative h-[380px] w-full sm:h-[460px] lg:col-span-6 lg:h-[560px]"
        >
          <HeroScene3D />
        </motion.div>
      </div>

      {/* Clean full-width specialization index strip below split */}
      <div className="mx-auto mt-12 w-full max-w-7xl px-5 sm:px-8 lg:mt-16">
        <div className="grid grid-cols-2 gap-x-8 gap-y-4 border-t border-white/10 pt-6 sm:grid-cols-4">
          {siteConfig.industries.map((industry, idx) => (
            <a
              key={industry.id}
              href={`#industry-${industry.id}`}
              className="group flex flex-col gap-1 text-left transition-colors"
            >
              <span className="font-mono text-xs tabular-nums text-[#8F95A3] group-hover:text-[#9E86FF]">
                0{idx + 1}
              </span>
              <span className="font-display text-base font-semibold text-[#F5F4F0] group-hover:text-[#9E86FF] transition-colors">
                {industry.name}
              </span>
              <span className="text-xs text-[#A8ADB8]">{industry.conceptName} concept</span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
