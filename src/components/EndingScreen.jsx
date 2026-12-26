import { useEffect, useState } from 'react';
import { LOCALES } from '../data/locales';
import { audioEngine } from '../utils/audio';

export default function EndingScreen({ endingId, settings, onPlayAgain, onReturnMenu }) {
  const t = LOCALES[settings.language] || LOCALES.en;
  const ending = t.endings[endingId] || t.endings.unanimity;
  const [visibleCount, setVisibleCount] = useState(0);

  useEffect(() => {
    audioEngine.stopRoomClock();
    audioEngine.setDroneLevel(0.24, 2.5);
    setVisibleCount(0);

    const timers = ending.paragraphs.map((_, i) =>
      setTimeout(() => setVisibleCount(i + 1), 900 + i * 1400)
    );
    return () => timers.forEach(clearTimeout);
  }, [endingId, ending.paragraphs]);

  return (
    <div className="fixed inset-0 z-40 flex h-screen w-screen flex-col items-center justify-center overflow-y-auto bg-black px-8 py-14 text-center no-scrollbar">
      <div className="mx-auto flex max-w-[700px] flex-col items-center">
        {/* Tally & Seal crimson accent */}
        <p className="font-ui text-[0.78rem] tracking-[0.26em] uppercase text-[#8A2424] animate-fade-slow">
          {ending.tag}
        </p>

        <h1 className="font-display mt-4 text-[clamp(2rem,4vw,3.1rem)] tracking-[0.2em] text-[#EAE4D9] animate-fade-slow">
          {ending.title}
        </h1>

        <div
          className="my-8 w-[min(280px,54vw)]"
          style={{ height: '1px', backgroundColor: 'rgba(234, 228, 217, 0.14)' }}
        />

        <div className="flex flex-col gap-6 text-left sm:text-center">
          {ending.paragraphs.map((para, idx) => (
            <p
              key={idx}
              className="font-narrative font-light text-[clamp(1.06rem,1.6vw,1.24rem)] leading-[1.88] text-[#EAE4D9]/92 transition-all duration-[1200ms] ease-out"
              style={{
                opacity: visibleCount > idx ? 1 : 0,
                transform: visibleCount > idx ? 'translateY(0)' : 'translateY(8px)',
              }}
            >
              {para}
            </p>
          ))}
        </div>

        <div
          className="mt-12 flex items-center justify-center gap-8 transition-opacity duration-1000"
          style={{ opacity: visibleCount >= ending.paragraphs.length ? 1 : 0 }}
        >
          <button
            type="button"
            onClick={() => {
              audioEngine.playDoorLatch();
              onPlayAgain();
            }}
            className="ink-link font-narrative cursor-pointer bg-transparent p-0 text-[1.02rem] tracking-[0.08em] text-[#EAE4D9] outline-none"
          >
            {t.endings.playAgain}
          </button>

          <span className="text-[#968E83]/45 select-none" aria-hidden="true">
            ·
          </span>

          <button
            type="button"
            onClick={() => {
              audioEngine.playSoftTick();
              onReturnMenu();
            }}
            className="ink-link font-narrative cursor-pointer bg-transparent p-0 text-[1.02rem] tracking-[0.08em] text-[#968E83] hover:text-[#EAE4D9] outline-none"
          >
            {t.endings.returnMenu}
          </button>
        </div>
      </div>
    </div>
  );
}
