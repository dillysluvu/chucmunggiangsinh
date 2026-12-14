import React from 'react';
import { RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { CONFIG } from '../../config';

export default function HudOverlay({ isMusicOn, onToggleMusic, onResetCamera }) {
  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-3 sm:p-5">
      {/* Top Header */}
      <header className="flex items-center justify-between gap-2">
        <div className="min-w-0 rounded-2xl border border-pink-200/25 bg-slate-900/35 px-3 py-1.5 backdrop-blur-md shadow-sm sm:px-5 sm:py-2.5">
          <p className="font-script truncate text-lg font-bold tracking-wide text-pink-100 drop-shadow sm:text-3xl">
            {CONFIG.titlePrefix} <span className="text-amber-200">{CONFIG.recipientName}</span> 🎄🎀
          </p>
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={onResetCamera}
            title="Đưa góc nhìn về ban đầu"
            aria-label="Đưa góc nhìn về ban đầu"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-pink-200/30 bg-slate-900/45 text-pink-100 backdrop-blur-md transition hover:bg-pink-400/25 active:scale-95"
          >
            <RotateCcw className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onToggleMusic}
            title={isMusicOn ? 'Tắt nhạc nền' : 'Bật nhạc nền'}
            aria-label={isMusicOn ? 'Tắt nhạc nền' : 'Bật nhạc nền'}
            className="flex h-10 items-center gap-1.5 rounded-full border border-pink-200/30 bg-slate-900/45 px-3.5 text-xs font-semibold text-pink-100 backdrop-blur-md transition hover:bg-pink-400/25 active:scale-95"
          >
            {isMusicOn ? (
              <Volume2 className="h-4 w-4 text-amber-300" />
            ) : (
              <VolumeX className="h-4 w-4 text-slate-300" />
            )}
            <span className="hidden sm:inline">{isMusicOn ? 'Nhạc: Bật' : 'Nhạc: Tắt'}</span>
          </button>
        </div>
      </header>

      {/* Bottom Compact Interaction Hint */}
      <footer className="flex justify-center pb-1">
        <div className="rounded-full border border-pink-200/25 bg-slate-900/40 px-4 py-1.5 text-center text-[11px] font-medium text-pink-50/90 backdrop-blur-md shadow-sm sm:text-xs">
          {CONFIG.hintText}
        </div>
      </footer>
    </div>
  );
}
