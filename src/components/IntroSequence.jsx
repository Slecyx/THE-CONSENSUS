import { useEffect, useRef, useState } from 'react';
import { audioEngine } from '../utils/audio';
import { LOCALES } from '../data/locales';

/**
 * Pure #000000 Opening Epigraph (with approach & retreat choreography)
 * followed by 3 stark literary Prologue screens.
 */
export default function IntroSequence({ settings, onComplete }) {
  const t = LOCALES[settings.language] || LOCALES.en;
  // phase: 'epigraph' | 'gap' | 'prologue' | 'exit'
  const [phase, setPhase] = useState('epigraph');
  // epigraphStage: 'dark' | 'approach' | 'drift' | 'retreat'
  const [epiStage, setEpiStage] = useState('dark');
  const [showAuthor, setShowAuthor] = useState(false);
  const [showHint, setShowHint] = useState(false);

  const [prologueIdx, setPrologueIdx] = useState(0);
  const [prologueVisible, setPrologueVisible] = useState(false);
  const timersRef = useRef([]);

  const clearAllTimers = () => {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current = [];
  };

  const schedule = (fn, ms) => {
    const id = setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  };

  // Phase 1: Epigraph choreography (0.0s -> 9.5s)
  useEffect(() => {
    if (phase !== 'epigraph') return;
    clearAllTimers();

    audioEngine.playEpigraphSwell();

    // 1.2s: Emerge from blur and approach camera
    schedule(() => setEpiStage('approach'), 1200);
    // 2.4s: Hannah Arendt name appears softly beneath
    schedule(() => setShowAuthor(true), 2400);
    // 3.8s: Continue slow breathing drift forward
    schedule(() => setEpiStage('drift'), 3800);
    // 4.0s: Barely visible hint dot in bottom-right
    schedule(() => setShowHint(true), 4000);

    if (settings.autoEpigraph) {
      // 7.5s: Pull back slightly and dissolve into darkness
      schedule(() => setEpiStage('retreat'), 7500);
      // 9.5s: Total darkness gap (0.8s) before Prologue
      schedule(() => setPhase('gap'), 9500);
    }

    return clearAllTimers;
  }, [phase, settings.autoEpigraph]);

  // 0.8s darkness gap between Epigraph and Prologue
  useEffect(() => {
    if (phase !== 'gap') return;
    clearAllTimers();
    schedule(() => {
      setPhase('prologue');
      setPrologueIdx(0);
    }, 800);
    return clearAllTimers;
  }, [phase]);

  // Prologue slide entrance
  useEffect(() => {
    if (phase !== 'prologue') return;
    setPrologueVisible(false);
    const id = setTimeout(() => setPrologueVisible(true), 90);
    return () => clearTimeout(id);
  }, [phase, prologueIdx]);

  const advance = () => {
    if (phase === 'epigraph') {
      if (epiStage === 'dark') return;
      clearAllTimers();
      setEpiStage('retreat');
      schedule(() => setPhase('gap'), 1200);
    } else if (phase === 'prologue') {
      if (!prologueVisible) return;
      audioEngine.playSoftTick();
      if (prologueIdx < t.prologue.length - 1) {
        setPrologueVisible(false);
        schedule(() => setPrologueIdx((i) => i + 1), 650);
      } else {
        setPrologueVisible(false);
        setPhase('exit');
        audioEngine.playDoorLatch();
        schedule(() => onComplete(), 1100);
      }
    }
  };

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        advance();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  // Compute epigraph transform/opacity/blur by choreography stage
  const epigraphStyle = (() => {
    if (epiStage === 'dark') {
      return {
        opacity: 0,
        transform: 'scale(0.91)',
        filter: 'blur(5px)',
        transition: 'none',
      };
    }
    if (epiStage === 'approach') {
      return {
        opacity: 1,
        transform: 'scale(1.04)',
        filter: 'blur(0px)',
        transition:
          'opacity 2600ms cubic-bezier(0.22, 1, 0.36, 1), transform 2600ms cubic-bezier(0.22, 1, 0.36, 1), filter 2600ms cubic-bezier(0.22, 1, 0.36, 1)',
      };
    }
    if (epiStage === 'drift') {
      return {
        opacity: 1,
        transform: 'scale(1.07)',
        filter: 'blur(0px)',
        transition: 'transform 3700ms linear, opacity 600ms ease',
      };
    }
    // retreat
    return {
      opacity: 0,
      transform: 'scale(0.96)',
      filter: 'blur(4px)',
      transition: 'opacity 1900ms ease-in-out, transform 1900ms ease-in-out, filter 1900ms ease-in-out',
    };
  })();

  return (
    <div
      className="relative flex h-screen w-screen cursor-pointer items-center justify-center overflow-hidden bg-black px-8"
      onClick={advance}
    >
      {phase === 'epigraph' && (
        <div className="max-w-[740px] text-center will-change-transform" style={epigraphStyle}>
          <blockquote className="font-display italic text-[clamp(1.35rem,2.4vw,2.05rem)] leading-[1.65] tracking-[0.02em] text-[#EAE4D9]">
            {t.epigraph.quote}
          </blockquote>
          <p
            className="font-display mt-8 text-[0.95rem] tracking-[0.18em] text-[#968E83] transition-opacity duration-[1600ms] ease-out"
            style={{ opacity: showAuthor && epiStage !== 'retreat' ? 0.78 : 0 }}
          >
            — {t.epigraph.author}
          </p>
        </div>
      )}

      {phase === 'prologue' && (
        <div
          className="max-w-[680px] text-center transition-all duration-[1100ms] ease-out will-change-transform"
          style={{
            opacity: prologueVisible ? 1 : 0,
            transform: prologueVisible ? 'scale(1)' : 'scale(0.97)',
            filter: prologueVisible ? 'blur(0px)' : 'blur(2px)',
          }}
        >
          <p className="font-narrative font-light text-[clamp(1.18rem,2vw,1.5rem)] leading-[1.9] tracking-[0.015em] text-[#EAE4D9]">
            {t.prologue[prologueIdx]}
          </p>
        </div>
      )}

      {/* Barely visible whisper dot after 4s in Epigraph or during Prologue */}
      {((phase === 'epigraph' && showHint && epiStage !== 'retreat') ||
        (phase === 'prologue' && prologueVisible)) && (
        <div className="pointer-events-none fixed right-10 bottom-9 flex items-center gap-2.5 opacity-25 transition-opacity duration-1000">
          <span className="h-1.5 w-1.5 rounded-full bg-[#EAE4D9]" />
          <span className="font-ui text-[0.72rem] tracking-[0.2em] uppercase text-[#968E83]">
            {t.epigraph.hint}
          </span>
        </div>
      )}
    </div>
  );
}
