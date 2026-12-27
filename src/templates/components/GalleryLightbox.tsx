import { useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

export interface GalleryPhoto {
  src: string;
  alt: string;
  caption: string;
}

interface GalleryLightboxProps {
  photos: GalleryPhoto[];
  activeIndex: number | null;
  onClose: () => void;
  onChangeIndex: (nextIndex: number) => void;
}

export function GalleryLightbox({
  photos,
  activeIndex,
  onClose,
  onChangeIndex,
}: GalleryLightboxProps) {
  const open=activeIndex!==null
  useEffect(()=>{
    if(!open)return
    const old=document.activeElement as HTMLElement
    const buttons=Array.from(document.querySelectorAll<HTMLButtonElement>('[role=dialog] button'))
    buttons[0]?.focus()
    function trap(e:KeyboardEvent){
      if(e.key!=='Tab')return
      e.preventDefault()
      const i=buttons.indexOf(document.activeElement as HTMLButtonElement)
      buttons[(i+(e.shiftKey?-1:1)+buttons.length)%buttons.length]?.focus()
    }
    window.addEventListener('keydown',trap)
    return ()=>{window.removeEventListener('keydown',trap);old?.focus({preventScroll:true})}
  },[open])
  useEffect(() => {
    if (activeIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onChangeIndex((activeIndex + 1) % photos.length);
      if (e.key === 'ArrowLeft') onChangeIndex((activeIndex - 1 + photos.length) % photos.length);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [activeIndex, photos.length, onClose, onChangeIndex]);

  if (activeIndex === null || !photos[activeIndex]) return null;
  const photo = photos[activeIndex];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Gallery image viewer"
      className="fixed inset-0 z-[80] flex flex-col justify-between bg-black/95 p-4 sm:p-8"
    >
      <div className="flex items-center justify-between text-xs text-white/75">
        <span className="font-mono tabular-nums">
          {activeIndex + 1} / {photos.length}
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close image viewer"
          className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-white/20 text-white hover:bg-white/10 cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="relative mx-auto flex max-h-[76vh] w-full max-w-5xl items-center justify-center">
        {photos.length > 1 && (
          <button
            type="button"
            onClick={() => onChangeIndex((activeIndex - 1 + photos.length) % photos.length)}
            aria-label="Previous image"
            className="absolute left-0 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/90 cursor-pointer"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
        )}

        <img
          src={photo.src}
          alt={photo.alt}
          referrerPolicy="no-referrer"
          className="max-h-[74vh] w-auto rounded-lg object-contain"
        />

        {photos.length > 1 && (
          <button
            type="button"
            onClick={() => onChangeIndex((activeIndex + 1) % photos.length)}
            aria-label="Next image"
            className="absolute right-0 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/90 cursor-pointer"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        )}
      </div>

      <div className="text-center text-sm text-white/85">{photo.caption}</div>
    </div>
  );
}
