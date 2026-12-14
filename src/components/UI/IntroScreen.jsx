import React from 'react';
import { Sparkles } from 'lucide-react';
import { CONFIG, formatPersonalText } from '../../config';

export default function IntroScreen({ isOpen, isFading, onStart }) {
  if (!isOpen) return null;

  return (
    <div
      className={`fixed inset-0 z-40 flex flex-col items-center justify-center px-6 text-center transition-opacity duration-700 ${
        isFading ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
      style={{
        background:
          'radial-gradient(circle at 50% 42%, rgba(88, 28, 135, 0.42), rgba(15, 23, 42, 0.92) 72%)',
        backdropFilter: 'blur(14px)',
        WebkitBackdropFilter: 'blur(14px)',
      }}
    >
      <div className="sparkle-float mb-6 flex items-center gap-2 rounded-full border border-pink-200/30 bg-white/10 px-4 py-1.5 text-xs font-semibold tracking-wide text-pink-100 shadow-sm">
        <Sparkles className="h-3.5 w-3.5 text-amber-300" />
        <span>Một bất ngờ nhỏ dành riêng cho {CONFIG.recipientName}</span>
      </div>

      <button
        type="button"
        onClick={onStart}
        aria-label={formatPersonalText(CONFIG.introPrompt)}
        className="group relative flex flex-col items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-pink-300 rounded-3xl p-4"
      >
        <div className="intro-gift-breath relative flex h-36 w-36 items-center justify-center sm:h-44 sm:w-44">
          {/* Soft warm halo */}
          <div className="absolute inset-0 rounded-full bg-pink-300/25 blur-2xl transition-transform duration-500 group-hover:scale-110" />

          {/* Pastel Pink Gift Box with Red Bow SVG */}
          <svg viewBox="0 0 180 180" className="relative h-full w-full drop-shadow-[0_18px_32px_rgba(244,63,94,0.35)]">
            {/* Bow Left & Right Loops */}
            <path
              d="M90 52 C62 24, 34 38, 48 62 C58 72, 78 64, 90 56 Z"
              fill="#E11D48"
            />
            <path
              d="M90 52 C118 24, 146 38, 132 62 C122 72, 102 64, 90 56 Z"
              fill="#BE123C"
            />
            <circle cx="90" cy="54" r="10" fill="#FB7185" />

            {/* Gift Lid */}
            <rect x="26" y="56" width="128" height="28" rx="8" fill="#FFD1DC" />
            <rect x="78" y="56" width="24" height="28" fill="#E11D48" />

            {/* Gift Base */}
            <rect x="34" y="84" width="112" height="72" rx="10" fill="#FBCFE8" />
            <rect x="78" y="84" width="24" height="72" fill="#BE123C" />
            <rect x="34" y="110" width="112" height="18" fill="#E11D48" opacity="0.92" />

            {/* Highlight Gloss */}
            <rect x="42" y="92" width="10" height="54" rx="5" fill="#FFFFFF" opacity="0.35" />
          </svg>
        </div>

        <h1 className="font-script mt-5 max-w-md text-3xl font-bold leading-snug text-pink-100 drop-shadow-md sm:text-4xl">
          {formatPersonalText(CONFIG.introPrompt)}
        </h1>

        <span className="mt-4 inline-flex items-center gap-2 rounded-full border border-pink-200/45 bg-pink-400/20 px-5 py-2 text-sm font-semibold text-white shadow-lg transition hover:bg-pink-400/35 active:scale-95">
          Mở Quà Ngay 🎀
        </span>
      </button>
    </div>
  );
}
