import React, { useCallback, useState } from 'react';
import ChristmasScene from './components/Scene/ChristmasScene';
import IntroScreen from './components/UI/IntroScreen';
import HudOverlay from './components/UI/HudOverlay';
import GiftModal from './components/UI/GiftModal';
import { CONFIG } from './config';
import { audioEngine } from './utils/audioEngine';

export default function App() {
  const [introOpen, setIntroOpen] = useState(true);
  const [introFading, setIntroFading] = useState(false);
  const [isMusicOn, setIsMusicOn] = useState(false);
  const [activeGift, setActiveGift] = useState(null);
  const [resetViewKey, setResetViewKey] = useState(0);

  const handleStartExperience = useCallback(async () => {
    setIntroFading(true);
    const started = await audioEngine.start(CONFIG.musicUrl);
    setIsMusicOn(started);
    audioEngine.playSparkleChime(1.0);
    window.setTimeout(() => {
      setIntroOpen(false);
    }, 700);
  }, []);

  const handleToggleMusic = useCallback(async () => {
    const playing = await audioEngine.toggle(CONFIG.musicUrl);
    setIsMusicOn(playing);
  }, []);

  const handleOpenGift = useCallback((gift) => {
    setActiveGift(gift);
  }, []);

  const handleCloseGift = useCallback(() => {
    setActiveGift(null);
  }, []);

  const handleResetCamera = useCallback(() => {
    setResetViewKey((k) => k + 1);
  }, []);

  return (
    <main className="relative h-dvh w-screen overflow-hidden bg-[#0F172A]">
      <ChristmasScene
        activeGiftId={activeGift?.id || null}
        onOpenGift={handleOpenGift}
        resetViewKey={resetViewKey}
      />

      {!introOpen && (
        <HudOverlay
          isMusicOn={isMusicOn}
          onToggleMusic={handleToggleMusic}
          onResetCamera={handleResetCamera}
        />
      )}

      <IntroScreen
        isOpen={introOpen}
        isFading={introFading}
        onStart={handleStartExperience}
      />

      <GiftModal gift={activeGift} onClose={handleCloseGift} />
    </main>
  );
}
