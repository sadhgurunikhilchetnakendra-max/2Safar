import { useEffect, useRef, useState } from 'react';
import { Check, Download, Share2, X } from 'lucide-react';
import type { BudgetBreakdown, TripPlan, TripRequest } from '../../types';
import type { TripMoodId } from '../../lib/themeMood';
import { useLanguage } from '../../i18n/LanguageContext';
import { getInteractiveStrings } from '../../i18n/interactiveStrings';
import { renderPostcardCanvas } from '../../lib/postcard';

interface PostcardModalProps {
  open: boolean;
  onClose: () => void;
  request: TripRequest;
  plan: TripPlan;
  budget: BudgetBreakdown;
  mood: TripMoodId;
  styleLabel: string;
}

export function PostcardModal({ open, onClose, request, plan, budget, mood, styleLabel }: PostcardModalProps) {
  const { language } = useLanguage();
  const s = getInteractiveStrings(language).postcard;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [shared, setShared] = useState(false);

  useEffect(() => {
    if (!open || !canvasRef.current) return;
    renderPostcardCanvas(canvasRef.current, { request, plan, budget, language, mood, styleLabel });
  }, [open, request, plan, budget, language, mood, styleLabel]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const fileName = `safareasy-${request.from.toLowerCase().replace(/\W+/g, '-')}-to-${request.to.toLowerCase().replace(/\W+/g, '-')}.png`;

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.click();
  };

  const handleShare = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (!blob) {
      handleDownload();
      return;
    }
    const file = new File([blob], fileName, { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({
          title: `SafarEasy: ${request.from} → ${request.to}`,
          files: [file],
        });
        setShared(true);
        window.setTimeout(() => setShared(false), 2500);
        return;
      } catch {
        // user cancelled or unavailable; fall through to download
      }
    }
    handleDownload();
  };

  return (
    <div
      className="no-print fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={s.title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-line px-5 py-4">
          <div>
            <h2 className="font-display text-lg font-bold text-ink">{s.title}</h2>
            <p className="mt-0.5 text-xs text-muted">{s.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={s.close}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line text-muted hover:bg-mist hover:text-ink"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-1 items-center justify-center overflow-auto bg-mist/80 p-4">
          <canvas
            ref={canvasRef}
            className="h-auto max-h-[60dvh] w-auto max-w-full rounded-2xl shadow-lg"
            aria-label={`${request.from} to ${request.to} trip postcard`}
          />
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-line bg-white px-5 py-3.5">
          <button type="button" onClick={handleDownload} className="btn btn-ghost min-h-10 px-4 text-xs">
            <Download className="h-4 w-4" aria-hidden="true" />
            {s.download}
          </button>
          <button type="button" onClick={handleShare} className="btn btn-primary min-h-10 px-4 text-xs">
            {shared ? <Check className="h-4 w-4" aria-hidden="true" /> : <Share2 className="h-4 w-4" aria-hidden="true" />}
            {shared ? s.sharedOk : s.share}
          </button>
        </div>
      </div>
    </div>
  );
}
