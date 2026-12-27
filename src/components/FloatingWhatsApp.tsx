import { useState } from 'react';
import { MessageCircle, X } from 'lucide-react';
import { buildWhatsAppUrl, siteConfig } from '../config/siteConfig';

export function FloatingWhatsApp() {
  const [open, setOpen] = useState(false);
  const waUrl = buildWhatsAppUrl(
    'Hi Rayzr Digital, I would like to discuss a website for my business.'
  );

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2">
      {open && !waUrl && (
        <div
          role="dialog"
          aria-label="WhatsApp contact configuration notice"
          className="w-72 rounded-xl border border-white/15 bg-[#121218] p-4 text-xs leading-relaxed text-[#D4D7DF] shadow-2xl"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-display text-sm font-semibold text-[#F5F4F0]">
              WhatsApp Enquiry
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close notice"
              className="rounded p-1 text-[#A8ADB8] hover:text-white cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <p className="mt-2 text-[#B8BDC9]">
            Add your real business WhatsApp number in{' '}
            <code className="font-mono text-[#9E86FF]">siteConfig.ts</code> to enable instant chats
            without placeholder numbers.
          </p>
          <a
            href="#contact"
            onClick={() => setOpen(false)}
            className="mt-3 inline-flex w-full items-center justify-center rounded-md bg-[#F5F4F0] px-3 py-2 text-xs font-semibold text-[#08080A] hover:bg-[#9E86FF] transition-colors"
          >
            Go to Enquiry Form
          </a>
        </div>
      )}

      {waUrl ? (
        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Chat with ${siteConfig.brand.name} on WhatsApp`}
          className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-[#15151C] text-[#F5F4F0] shadow-xl hover:border-[#9E86FF] hover:text-[#9E86FF] transition-colors"
        >
          <MessageCircle className="h-5 w-5" aria-hidden="true" />
        </a>
      ) : (
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label="Open WhatsApp contact options"
          className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-[#15151C] text-[#F5F4F0] shadow-xl hover:border-[#9E86FF] hover:text-[#9E86FF] transition-colors cursor-pointer"
        >
          <MessageCircle className="h-5 w-5" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
