import { useEffect, useRef, useState } from 'react';

import { markIntroAsShown } from '@/utils/introSession';

const INTRO_VIDEO_SOURCE = '/media/on11ze-intro-3d.mp4';
const INTRO_FADE_DURATION_MS = 500;

const beginIntroClose = (isClosingRef, setIsClosing) => {
  if (isClosingRef.current) return;
  isClosingRef.current = true;
  setIsClosing(true);
};

export default function IntroOverlay({ onFinish }) {
  // 3. Estados
  const videoRef = useRef(null);
  const isClosingRef = useRef(false);
  const [isClosing, setIsClosing] = useState(false);
  const [needsSoundUnlock, setNeedsSoundUnlock] = useState(false);

  // 4. Efeitos
  useEffect(() => {
    markIntroAsShown();

    const video = videoRef.current;
    if (!video) return undefined;

    video.muted = false;
    video.volume = 1;

    const finishAfterPlaybackFailure = () => {
      beginIntroClose(isClosingRef, setIsClosing);
    };

    const handleAutoplayBlocked = () => {
      // Navegador bloqueou autoplay com som: cai para muted e oferece "Ativar som".
      video.muted = true;
      setNeedsSoundUnlock(true);

      const mutedPlayPromise = video.play();
      mutedPlayPromise?.catch((error) => {
        if (error?.name === 'AbortError') return;
        finishAfterPlaybackFailure();
      });
    };

    const playPromise = video.play();
    playPromise?.catch((error) => {
      if (error?.name === 'AbortError') return;
      handleAutoplayBlocked();
    });

    return () => {
      video.pause();
    };
  }, []);

  useEffect(() => {
    if (!isClosing) return undefined;

    videoRef.current?.pause();
    const timeoutId = setTimeout(() => onFinish?.(), INTRO_FADE_DURATION_MS);
    return () => clearTimeout(timeoutId);
  }, [isClosing, onFinish]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      const isSkipKey =
        event.key === 'Escape' ||
        event.key === 'Enter' ||
        event.key === ' ' ||
        event.key === 'Spacebar';
      if (!isSkipKey) return;

      const target = event.target;
      const isInteractiveTarget =
        target instanceof HTMLElement &&
        Boolean(target.closest('button, a, input, textarea, select'));

      // Enter/Espaço em botão focado deve acionar o próprio botão.
      if (isInteractiveTarget && event.key !== 'Escape') return;

      event.preventDefault();
      event.stopImmediatePropagation();
      beginIntroClose(isClosingRef, setIsClosing);
    };

    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, []);

  // 5. Handlers
  const handleFinish = () => beginIntroClose(isClosingRef, setIsClosing);

  const handleEnableSound = () => {
    const video = videoRef.current;
    if (!video) return;

    video.muted = false;
    video.volume = 1;
    setNeedsSoundUnlock(false);

    const playPromise = video.play();
    playPromise?.catch(() => {
      video.muted = true;
      setNeedsSoundUnlock(true);

      const fallbackPlayPromise = video.play();
      fallbackPlayPromise?.catch((error) => {
        if (error?.name === 'AbortError') return;
        beginIntroClose(isClosingRef, setIsClosing);
      });
    });
  };

  // 7. JSX
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Introdução 3D"
      className={`intro-overlay fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#080B12] transition-opacity duration-500 ease-out-ui ${
        isClosing ? 'pointer-events-none opacity-0' : 'pointer-events-auto opacity-100'
      }`}
    >
      <video
        ref={videoRef}
        src={INTRO_VIDEO_SOURCE}
        playsInline
        preload="auto"
        onEnded={handleFinish}
        onError={handleFinish}
        aria-hidden="true"
        className="h-full w-full object-contain"
      />

      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-gradient-to-t from-black/45 to-transparent p-4 sm:p-6">
        {needsSoundUnlock && !isClosing ? (
          <button
            type="button"
            onClick={handleEnableSound}
            className="intro-sound-btn pointer-events-auto h-9 rounded-control bg-elevated/85 px-4 text-xs font-semibold text-ink ring-1 ring-line backdrop-blur-sm transition-colors duration-150 ease-out-ui hover:bg-elevated hover:ring-line-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60"
          >
            Ativar som
          </button>
        ) : (
          <span aria-hidden="true" />
        )}

        <button
          type="button"
          onClick={handleFinish}
          title="Pular intro (Esc)"
          className="intro-skip-btn pointer-events-auto h-9 rounded-control bg-surface/75 px-4 text-xs font-semibold text-ink-soft ring-1 ring-line backdrop-blur-sm transition-colors duration-150 ease-out-ui hover:bg-surface hover:text-ink hover:ring-line-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60"
        >
          Pular intro
        </button>
      </div>
    </div>
  );
}
