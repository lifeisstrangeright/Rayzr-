import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-200 ${
        scrolled
          ? 'bg-[#08080A]/95 border-b border-white/10'
          : 'bg-[#08080A]/80 border-b border-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-5 sm:px-8">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="#top"
          className="font-display text-lg font-semibold tracking-tight text-[#F5F4F0] whitespace-nowrap shrink-0"
        >
          {siteConfig.brand.name}
        </a>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#A8ADB8]"
        >
          {siteConfig.navLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="relative py-1 whitespace-nowrap shrink-0 text-[#C6C9D2] hover:text-[#F5F4F0] transition-colors after:absolute after:bottom-0 after:left-0 after:h-px after:w-0 after:bg-[#9E86FF] hover:after:w-full after:transition-all after:duration-200"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 primary action (desktop) + mobile menu toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="#contact"
            className="hidden sm:inline-flex items-center justify-center rounded-md bg-[#F5F4F0] px-4 py-2 text-xs font-semibold text-[#08080A] hover:bg-[#9E86FF] hover:text-[#08080A] transition-colors whitespace-nowrap shrink-0"
          >
            {siteConfig.hero.primaryCta}
          </a>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex md:hidden h-10 w-10 items-center justify-center rounded-md border border-white/15 text-[#F5F4F0] hover:bg-white/10 transition-colors"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-white/10 bg-[#08080A] px-5 py-6">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {siteConfig.navLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] items-center border-b border-white/5 text-base font-medium text-[#F5F4F0] hover:text-[#9E86FF]"
              >
                {item.label}
              </a>
            ))}
            <a
              href="#calculator"
              onClick={() => setMobileOpen(false)}
              className="flex min-h-[44px] items-center border-b border-white/5 text-base font-medium text-[#C6C9D2] hover:text-[#9E86FF]"
            >
              Quote Calculator
            </a>
            <a
              href="#contact"
              onClick={() => setMobileOpen(false)}
              className="mt-4 inline-flex min-h-[46px] items-center justify-center rounded-md bg-[#F5F4F0] px-5 text-sm font-semibold text-[#08080A]"
            >
              {siteConfig.hero.primaryCta}
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
