import { useEffect, useState } from 'react';
import { Monitor, Smartphone, X, ArrowRight } from 'lucide-react';
import { PortfolioProject } from '../config/siteConfig';

interface ConceptPreviewModalProps {
  project: PortfolioProject | null;
  onClose: () => void;
  onEnquireSimilar: (project: PortfolioProject) => void;
}

export function ConceptPreviewModal({
  project,
  onClose,
  onEnquireSimilar,
}: ConceptPreviewModalProps) {
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');

  useEffect(() => {
    if (!project) return;
    setViewport('desktop');
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="concept-modal-title"
      className="fixed inset-0 z-[70] flex flex-col bg-[#08080A]/96"
    >
      {/* Modal Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/12 px-5 py-3.5 sm:px-8">
        <div>
          <h3 id="concept-modal-title" className="font-display text-base font-semibold text-[#F5F4F0]">
            {project.title}
          </h3>
          <div className="text-xs text-[#A8ADB8]">
            {project.statusLabel}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div
            role="group"
            aria-label="Preview viewport size"
            className="inline-flex items-center rounded-md border border-white/12 bg-[#111115] p-1"
          >
            <button
              type="button"
              onClick={() => setViewport('desktop')}
              className={`inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                viewport === 'desktop'
                  ? 'bg-[#F5F4F0] text-[#08080A]'
                  : 'text-[#A8ADB8] hover:text-[#F5F4F0]'
              }`}
            >
              <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
              Desktop
            </button>
            <button
              type="button"
              onClick={() => setViewport('mobile')}
              className={`inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                viewport === 'mobile'
                  ? 'bg-[#F5F4F0] text-[#08080A]'
                  : 'text-[#A8ADB8] hover:text-[#F5F4F0]'
              }`}
            >
              <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
              Mobile
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              onClose();
              onEnquireSimilar(project);
            }}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-md bg-[#7C5CFF] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#9E86FF] hover:text-[#08080A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Build Something Similar
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close fullscreen preview"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-white/15 text-[#F5F4F0] hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Preview Canvas */}
      <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-8 sm:py-10">
        <div
          className={`mx-auto overflow-hidden rounded-xl border border-white/15 transition-all duration-300 ${
            viewport === 'mobile' ? 'max-w-[390px]' : 'max-w-5xl'
          }`}
          style={{
            backgroundColor: project.palette.bg,
            color: project.palette.text,
          }}
        >
          {/* Mini Concept Site Header */}
          <div
            className="flex items-center justify-between border-b px-5 py-4"
            style={{ borderColor: project.palette.border }}
          >
            <span className="font-display text-base font-bold tracking-tight">
              {project.title}
            </span>
            <span className="text-xs font-medium" style={{ color: project.palette.muted }}>
              {viewport === 'desktop' ? 'Menu · About · Reserve' : 'Menu'}
            </span>
          </div>

          {/* Concept Hero */}
          <div className="relative">
            <img
              src={project.image}
              alt={project.imageAlt}
              referrerPolicy="no-referrer"
              className={`w-full object-cover ${viewport === 'mobile' ? 'h-60' : 'h-80 sm:h-96'}`}
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent"
              aria-hidden="true"
            />
            <div className="absolute bottom-6 left-6 right-6">
              <div className="text-xs font-medium text-white/80">
                {project.previewSections.heroTag}
              </div>
              <h4
                className={`mt-2 font-display font-bold leading-tight text-white ${
                  viewport === 'mobile' ? 'text-2xl' : 'text-3xl sm:text-4xl'
                }`}
              >
                {project.previewSections.heroTitle}
              </h4>
              <p className="mt-2 max-w-xl text-sm text-white/85">
                {project.previewSections.heroSubtitle}
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEnquireSimilar(project);
                }}
                className="mt-5 inline-flex items-center gap-2 rounded px-4 py-2 text-xs font-semibold cursor-pointer"
                style={{
                  backgroundColor: project.palette.accent,
                  color: project.palette.bg === '#F4EFE6' ? '#F4EFE6' : '#0B0B0D',
                }}
              >
                {project.previewSections.ctaLabel}
              </button>
            </div>
          </div>

          {/* Concept Content List */}
          <div className="p-6 sm:p-8">
            <div className="font-display text-xl font-semibold">
              {project.previewSections.itemsTitle}
            </div>
            <div
              className={`mt-5 grid gap-4 ${
                viewport === 'mobile' ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'
              }`}
            >
              {project.previewSections.items.map((item) => (
                <div
                  key={item.title}
                  className="flex items-start justify-between gap-4 rounded-lg border p-4"
                  style={{
                    backgroundColor: project.palette.surface,
                    borderColor: project.palette.border,
                  }}
                >
                  <div>
                    <div className="text-sm font-semibold">{item.title}</div>
                    <div className="mt-1 text-xs" style={{ color: project.palette.muted }}>
                      {item.meta}
                    </div>
                  </div>
                  {item.price && (
                    <span
                      className="shrink-0 font-mono text-xs font-medium tabular-nums"
                      style={{ color: project.palette.accent }}
                    >
                      {item.price}
                    </span>
                  )}
                </div>
              ))}
            </div>

            <div
              className="mt-8 border-t pt-4 text-xs"
              style={{ borderColor: project.palette.border, color: project.palette.muted }}
            >
              Interactive concept demonstration created by Rayzr Digital. Fictional brand shown for
              design presentation—not a completed client project.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
