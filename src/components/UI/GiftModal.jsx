import React, { useEffect, useRef } from 'react';
import { Heart, Sparkles, X } from 'lucide-react';
import { formatPersonalText } from '../../config';

export default function GiftModal({ gift, onClose }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (gift && !dialog.open) {
      dialog.showModal();
    } else if (!gift && dialog.open) {
      dialog.close();
    }
  }, [gift]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return undefined;

    const handleClose = () => {
      dialog.returnValue = '';
      onClose();
    };

    dialog.addEventListener('close', handleClose);

    if (!('closedBy' in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const isOutside = (e) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      const onDown = (e) => {
        pressedOutside = isOutside(e);
      };
      const onUp = (e) => {
        if (pressedOutside && isOutside(e)) dialog.close();
      };
      dialog.addEventListener('pointerdown', onDown);
      dialog.addEventListener('pointerup', onUp);
      return () => {
        dialog.removeEventListener('close', handleClose);
        dialog.removeEventListener('pointerdown', onDown);
        dialog.removeEventListener('pointerup', onUp);
      };
    }

    return () => {
      dialog.removeEventListener('close', handleClose);
    };
  }, [onClose]);

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="gift-modal-title"
      className="gift-dialog-enter"
    >
      {gift && (
        <div className="relative max-h-[86dvh] w-[90vw] max-w-[460px] overflow-y-auto rounded-3xl border border-pink-200/40 bg-slate-900/80 p-5 text-white shadow-[0_24px_60px_rgba(15,23,42,0.7)] backdrop-blur-xl sm:p-6">
          <form method="dialog">
            <button
              type="submit"
              aria-label="Đóng hộp quà"
              className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-pink-200/30 bg-white/10 text-pink-100 transition hover:bg-pink-400/30"
            >
              <X className="h-4 w-4" />
            </button>
          </form>

          <div className="mb-4 flex items-center gap-2 text-xs font-semibold text-pink-200/90">
            <Sparkles className="h-4 w-4 text-amber-300" />
            <span>{gift.dateLabel}</span>
          </div>

          <h1 id="gift-modal-title" className="font-script mb-4 text-3xl font-bold text-pink-100">
            {gift.title}
          </h1>

          {gift.type === 'photo' ? (
            <div className="flex flex-col items-center">
              <div className="w-full max-w-[320px] -rotate-1 rounded-md bg-white p-3 pb-6 text-slate-800 shadow-2xl">
                <div className="aspect-square w-full overflow-hidden rounded-sm bg-slate-100">
                  <img
                    src={gift.photoUrl}
                    alt={gift.title}
                    className="h-full w-full object-cover"
                  />
                </div>
                <p className="font-script mt-3 text-center text-xl font-semibold text-rose-600">
                  {gift.dateLabel} ♥
                </p>
              </div>
              <p className="mt-5 text-center text-sm leading-relaxed text-pink-50/95 sm:text-base">
                {formatPersonalText(gift.caption)}
              </p>
            </div>
          ) : (
            <div className="rounded-2xl border border-amber-200/30 bg-white/10 p-4 text-sm leading-relaxed text-pink-50/95 shadow-inner sm:p-5 sm:text-[15px]">
              <div className="space-y-3">
                {gift.letterParagraphs.map((para, idx) => (
                  <p key={idx} className={idx === 0 ? 'font-semibold text-amber-200' : ''}>
                    {formatPersonalText(para)}
                  </p>
                ))}
              </div>
              <div className="mt-5 flex items-center justify-between border-t border-pink-200/20 pt-3">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-rose-500/80 text-white shadow">
                  <Heart className="h-4 w-4 fill-current" />
                </span>
                <p className="font-script whitespace-pre-line text-right text-xl font-bold text-pink-200">
                  {formatPersonalText(gift.signature)}
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </dialog>
  );
}
