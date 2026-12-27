import { useState } from 'react';
import { ArrowRight, ArrowUpRight, Expand, Monitor, Smartphone } from 'lucide-react';
import { IndustryId, PortfolioProject, siteConfig } from '../config/siteConfig';
import { ConceptPreviewModal } from './ConceptPreviewModal';

interface PortfolioSectionProps {
  onEnquireSimilar: (industry: IndustryId) => void;
}

type FilterValue = 'all' | IndustryId;

const FILTERS: { id: FilterValue; label: string }[] = [
  { id: 'all', label: 'All Concepts' },
  { id: 'restaurants', label: 'Restaurants' },
  { id: 'cafes', label: 'Cafés' },
  { id: 'gyms', label: 'Gyms' },
  { id: 'salons', label: 'Salons' },
];

export function PortfolioSection({ onEnquireSimilar }: PortfolioSectionProps) {
  const [filter, setFilter] = useState<FilterValue>('all');
  const [deviceView, setDeviceView] = useState<'desktop' | 'mobile'>('desktop');
  const [activeModalProject, setActiveModalProject] = useState<PortfolioProject | null>(null);

  const visibleProjects =
    filter === 'all'
      ? siteConfig.portfolio
      : siteConfig.portfolio.filter((p) => p.industry === filter);

  const handleEnquireFromProject = (project: PortfolioProject) => {
    if (project.industry !== 'software') {
      onEnquireSimilar(project.industry);
    }
  };

  return (
    <section
      id="work"
      className="border-t border-white/10 bg-[#08080A] py-24 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Section Heading */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <div className="text-xs font-medium text-[#A8ADB8]">
              Portfolio · Live Interactive Template Demos
            </div>
            <h2 className="mt-3 font-display text-[clamp(2rem,3.6vw,3.25rem)] font-bold leading-[1.08] tracking-[-0.025em] text-[#F5F4F0]">
              Explore our industry templates live.
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#A8ADB8]">
              All four websites below are fictional concept builds powered by reusable commercial
              templates—not completed client commissions. Launch any full site demo or inspect a
              quick preview.
            </p>
          </div>

          {/* Filter & Device Switcher */}
          <div className="flex flex-wrap items-center gap-3">
            <div
              role="tablist"
              aria-label="Filter concept projects by industry"
              className="flex flex-wrap items-center gap-1 rounded-lg border border-white/10 bg-[#111115] p-1"
            >
              {FILTERS.map((item) => {
                const active = filter === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setFilter(item.id)}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#F5F4F0] text-[#08080A]'
                        : 'text-[#A8ADB8] hover:text-[#F5F4F0]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            <div
              role="group"
              aria-label="Switch mockup preview mode"
              className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-[#111115] p-1"
            >
              <button
                type="button"
                onClick={() => setDeviceView('desktop')}
                aria-label="Desktop mockup view"
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  deviceView === 'desktop'
                    ? 'bg-[#7C5CFF] text-white'
                    : 'text-[#A8ADB8] hover:text-[#F5F4F0]'
                }`}
              >
                <Monitor className="h-3.5 w-3.5" />
                Desktop
              </button>
              <button
                type="button"
                onClick={() => setDeviceView('mobile')}
                aria-label="Mobile mockup view"
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  deviceView === 'mobile'
                    ? 'bg-[#7C5CFF] text-white'
                    : 'text-[#A8ADB8] hover:text-[#F5F4F0]'
                }`}
              >
                <Smartphone className="h-3.5 w-3.5" />
                Mobile
              </button>
            </div>
          </div>
        </div>

        {/* Concept Grid */}
        <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2">
          {visibleProjects.map((project) => (
            <article
              key={project.id}
              className="group flex flex-col overflow-hidden rounded-xl border border-white/10 bg-[#101014] transition-colors duration-200 hover:border-white/25"
            >
              {/* Device Mockup Stage */}
              <div className="relative flex items-center justify-center overflow-hidden bg-[#15151B] p-6 sm:p-8">
                <div
                  className={`relative overflow-hidden rounded-lg border border-white/15 shadow-2xl transition-all duration-300 ${
                    deviceView === 'mobile'
                      ? 'w-[190px] aspect-[9/16]'
                      : 'w-full aspect-[16/10]'
                  }`}
                  style={{ backgroundColor: project.palette.bg }}
                >
                  <div className="flex items-center justify-between border-b border-white/10 bg-black/40 px-3 py-1.5 text-[10px] text-white/70">
                    <span className="truncate font-medium">{project.title}</span>
                    <span>{deviceView === 'mobile' ? 'Mobile' : 'Desktop'}</span>
                  </div>
                  <div className="relative h-[calc(100%-26px)] w-full overflow-hidden">
                    <img
                      src={project.image}
                      alt={project.imageAlt}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                    <div
                      className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"
                      aria-hidden="true"
                    />
                    <div className="absolute bottom-3 left-3 right-3">
                      <div className="font-display text-sm font-semibold text-white">
                        {project.previewSections.heroTitle}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Project Details */}
              <div className="flex flex-1 flex-col p-6 sm:p-7">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#A8ADB8]">
                  <span>{project.subtitle}</span>
                  <span aria-hidden="true">·</span>
                  <span>Concept Demo</span>
                </div>

                <h3 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#F5F4F0]">
                  {project.title}
                </h3>

                <p className="mt-3 text-sm leading-relaxed text-[#B8BDC9]">
                  {project.description}
                </p>

                <ul className="mt-5 grid grid-cols-1 gap-1.5 text-xs text-[#C6C9D2] sm:grid-cols-2">
                  {project.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2">
                      <span aria-hidden="true" className="text-[#9E86FF]">
                        —
                      </span>
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <a
                      href={`#/demo/${project.id}`}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md bg-[#F5F4F0] px-4 py-2 text-xs font-semibold text-[#08080A] hover:bg-[#9E86FF] transition-colors whitespace-nowrap shrink-0"
                    >
                      Open Live Demo
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>

                    <button
                      type="button"
                      onClick={() => setActiveModalProject(project)}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-white/18 px-3.5 py-2 text-xs font-medium text-[#F5F4F0] hover:border-[#9E86FF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Expand className="h-3.5 w-3.5" aria-hidden="true" />
                      Quick Preview
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleEnquireFromProject(project)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9E86FF] hover:text-[#F5F4F0] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Get a Similar Website
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Separate Founder-Built Software Case Study: BrewCRM */}
        <div className="mt-16 overflow-hidden rounded-xl border border-white/12 bg-[#101014]">
          <div className="grid grid-cols-1 items-stretch lg:grid-cols-12">
            <div className="relative min-h-[260px] lg:col-span-5">
              <img
                src={siteConfig.brewCrmCaseStudy.image}
                alt={siteConfig.brewCrmCaseStudy.imageAlt}
                loading="lazy"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-[#101014]/70"
                aria-hidden="true"
              />
            </div>

            <div className="flex flex-col justify-between p-6 sm:p-10 lg:col-span-7">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#A8ADB8]">
                  <span>{siteConfig.brewCrmCaseStudy.label}</span>
                  <span aria-hidden="true">·</span>
                  <span>{siteConfig.brewCrmCaseStudy.creator}</span>
                </div>

                <h3 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#F5F4F0]">
                  {siteConfig.brewCrmCaseStudy.title}
                </h3>

                <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#B8BDC9] sm:text-base">
                  {siteConfig.brewCrmCaseStudy.summary}
                </p>

                <ul className="mt-6 grid grid-cols-1 gap-3 border-t border-white/10 pt-5 text-sm text-[#D4D7DF] sm:grid-cols-2">
                  {siteConfig.brewCrmCaseStudy.capabilities.map((cap) => (
                    <li key={cap} className="flex items-start gap-2">
                      <span aria-hidden="true" className="text-[#9E86FF]">
                        —
                      </span>
                      <span>{cap}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 border-t border-white/10 pt-4 text-xs leading-relaxed text-[#8F95A3]">
                {siteConfig.brewCrmCaseStudy.transparencyNote}
              </div>
            </div>
          </div>
        </div>
      </div>

      <ConceptPreviewModal
        project={activeModalProject}
        onClose={() => setActiveModalProject(null)}
        onEnquireSimilar={handleEnquireFromProject}
      />
    </section>
  );
}
