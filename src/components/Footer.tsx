import { siteConfig } from '../config/siteConfig';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-white/10 bg-[#08080A] py-14 text-sm text-[#A8ADB8]">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <a href="#top" className="font-display text-xl font-bold tracking-tight text-[#F5F4F0]">
              {siteConfig.brand.name}
            </a>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#A8ADB8]">
              {siteConfig.brand.tagline} Premium, accessible websites for independent restaurants,
              cafés, gyms, and salons in India.
            </p>
          </div>

          <div className="md:col-span-3">
            <div className="text-xs font-semibold text-[#F5F4F0]">Explore</div>
            <ul className="mt-3 space-y-2 text-xs">
              {siteConfig.navLinks.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="hover:text-[#F5F4F0] transition-colors">
                    {link.label}
                  </a>
                </li>
              ))}
              <li>
                <a href="#calculator" className="hover:text-[#F5F4F0] transition-colors">
                  Quote Calculator
                </a>
              </li>
              <li>
                <a href="#founder" className="hover:text-[#F5F4F0] transition-colors">
                  About the Founder
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <div className="text-xs font-semibold text-[#F5F4F0]">Transparency</div>
            <p className="mt-3 text-xs leading-relaxed text-[#8F95A3]">
              Ember &amp; Oak, The Daily Grind, Iron District, and Maison Luxe are fictional concept
              websites presented strictly to demonstrate design quality and industry workflows.
            </p>
            <p className="mt-3 text-xs leading-relaxed text-[#8F95A3]">
              This agency site runs independently from BrewCRM production infrastructure.
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-[#8F95A3]">
          <span>
            © {year} {siteConfig.brand.name}. Founded by {siteConfig.brand.founder}.
          </span>
          <span>Packages starting at {siteConfig.brand.startingPrice}</span>
        </div>
      </div>
    </footer>
  );
}
