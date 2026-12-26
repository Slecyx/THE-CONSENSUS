import { useState } from 'react';
import AtmosphereCanvas from './AtmosphereCanvas';
import { audioEngine } from '../utils/audio';
import { LOCALES } from '../data/locales';

const HOTSPOTS = [
  {
    id: 'disposal409',
    // Left open manila official folder
    style: { left: '12%', top: '26%', width: '28%', height: '56%' },
  },
  {
    id: 'elenaLedger',
    // Center open worn leather patient ledger & brass clinic key
    style: { left: '42%', top: '46%', width: '35%', height: '41%' },
  },
  {
    id: 'clauseNine',
    // Right folded regulation slip beside the wooden stamp
    style: { left: '78%', top: '46%', width: '19%', height: '34%' },
  },
];

export default function DossierInteractive({ settings, roomState, onFindClue, onResume }) {
  const t = LOCALES[settings.language] || LOCALES.en;
  const [activeClue, setActiveClue] = useState(null);
  const [hoveredClue, setHoveredClue] = useState(null);

  const examinedCount = Object.values(roomState.cluesFound).filter(Boolean).length;

  const handleInspect = (clueId) => {
    audioEngine.playPaperRustle();
    onFindClue(clueId);
    setActiveClue(clueId);
  };

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-black">
      {/* Full-screen hand-drawn evidence table */}
      <img
        src="./assets/dossier_closeup.png"
        alt=""
        draggable={false}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover scale-[1.03]"
        style={{ filter: `brightness(${settings.brightness / 100})` }}
      />

      <AtmosphereCanvas
        quality={settings.effectsQuality}
        filmGrain={settings.filmGrain}
        lampBoost={hoveredClue ? 0.45 : 0.1}
        tension={roomState.roomHostility / 100}
        lampXRatio={0.5}
        lampYRatio={0.08}
        showRainShadows={false}
      />

      {/* Subtle Act II heading top-left */}
      <div className="pointer-events-none fixed top-7 left-9 z-20">
        <p className="font-display text-[0.95rem] tracking-[0.14em] text-[#EAE4D9]/65">
          {t.acts.act2}
        </p>
        <p className="font-ui mt-1 text-[0.76rem] tracking-[0.12em] text-[#968E83]/75">
          {t.dossier.examinedCount(examinedCount)}
        </p>
      </div>

      {/* Three physical interactive zones directly over the drawn items (no neon boxes) */}
      <div className="fixed inset-0 z-20">
        {HOTSPOTS.map((spot) => {
          const isHovered = hoveredClue === spot.id;
          const isFound = roomState.cluesFound[spot.id];
          const clueMeta = t.dossier.clues[spot.id];

          return (
            <button
              key={spot.id}
              type="button"
              onMouseEnter={() => {
                setHoveredClue(spot.id);
                audioEngine.playSoftTick();
              }}
              onMouseLeave={() => setHoveredClue(null)}
              onClick={() => handleInspect(spot.id)}
              style={spot.style}
              className="group absolute cursor-pointer bg-transparent outline-none"
              aria-label={clueMeta.label}
            >
              {/* Soft pale lamp gleam on hover or gentle pulse before discovery */}
              <div
                className={`pointer-events-none absolute inset-0 rounded-full transition-opacity duration-500 ${
                  !isFound && !isHovered ? 'animate-clue-pulse' : ''
                }`}
                style={{
                  opacity: isHovered ? 0.95 : isFound ? 0.12 : 0.4,
                  background:
                    'radial-gradient(circle at center, rgba(234, 224, 195, 0.22) 0%, rgba(234, 224, 195, 0.06) 45%, rgba(0,0,0,0) 72%)',
                }}
              />

              {/* Delicate bottom caption on hover */}
              <div
                className="pointer-events-none absolute inset-x-0 -bottom-2 flex justify-center transition-all duration-300"
                style={{
                  opacity: isHovered ? 1 : 0,
                  transform: isHovered ? 'translateY(0)' : 'translateY(4px)',
                }}
              >
                <span
                  className="font-ui text-[0.78rem] tracking-[0.16em] uppercase text-[#EAE4D9]"
                  style={{ textShadow: '0 2px 12px #000000' }}
                >
                  {clueMeta.label}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Bottom soft black gradient for boxless reading & resume command */}
      <div
        className="pointer-events-none fixed inset-x-0 bottom-0 z-20 h-[46vh]"
        style={{
          background:
            'linear-gradient(to top, #000000 0%, rgba(0,0,0,0.92) 48%, rgba(0,0,0,0.45) 78%, rgba(0,0,0,0) 100%)',
        }}
      />

      <div className="fixed inset-x-0 bottom-0 z-30 mx-auto flex max-w-[820px] flex-col items-center px-8 pb-9 text-center">
        {activeClue ? (
          <div key={activeClue} className="animate-fade-slow mb-6">
            <p className="font-ui mb-2 text-[0.78rem] tracking-[0.18em] uppercase text-[#968E83]">
              {t.dossier.clues[activeClue].heading}
            </p>
            <p className="font-narrative font-light text-[clamp(1.05rem,1.6vw,1.25rem)] leading-[1.78] text-[#EAE4D9]">
              {t.dossier.clues[activeClue].body}
            </p>
          </div>
        ) : (
          <p className="font-narrative italic mb-6 text-[1.1rem] text-[#968E83]">
            {t.dossier.prompt}
          </p>
        )}

        <button
          type="button"
          onClick={() => {
            audioEngine.playPaperRustle();
            onResume();
          }}
          className="ink-link font-narrative cursor-pointer bg-transparent p-0 text-[1.05rem] tracking-[0.06em] text-[#EAE4D9] outline-none"
        >
          {t.dossier.resume}
        </button>
      </div>
    </div>
  );
}
