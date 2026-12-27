import { ArrowLeft, ArrowRight } from 'lucide-react';

interface DemoReturnBarProps {
  templateName: string;
  onBackToAgency: () => void;
  onGetSimilar: () => void;
}

export function DemoReturnBar({
  templateName,
  onBackToAgency,
  onGetSimilar,
}: DemoReturnBarProps) {
  return (
    <div
      role="region"
      aria-label="Concept demo navigation"
      className="fixed bottom-0 left-0 right-0 z-50 border-t border-white/15 bg-[#08080A]/96 px-4 py-2 text-[#F5F4F0]"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onBackToAgency}
            className="inline-flex min-h-[34px] items-center gap-1.5 text-xs font-medium text-[#D4D7DF] hover:text-[#9E86FF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Rayzr Digital
          </button>
          <span aria-hidden="true" className="hidden sm:inline text-white/25">
            |
          </span>
          <span className="hidden sm:inline truncate text-xs text-[#A8ADB8]">
            {templateName} · Fictional Concept Demo
          </span>
        </div>

        <button
          type="button"
          onClick={onGetSimilar}
          className="inline-flex min-h-[34px] items-center gap-1.5 rounded bg-[#7C5CFF] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#9E86FF] hover:text-[#08080A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Get a Similar Website
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
