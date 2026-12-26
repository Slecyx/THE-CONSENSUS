import { useEffect, useMemo, useRef, useState } from 'react';
import AtmosphereCanvas from './AtmosphereCanvas';
import { audioEngine } from '../utils/audio';
import { LOCALES } from '../data/locales';
import { STORY_NODES } from '../data/storyGraph';

const SPEED_MS = {
  slow: 36,
  normal: 22,
  fast: 11,
  instant: 0,
};

export default function GameStage({
  nodeId,
  roomState,
  settings,
  onAdvance,
  onSelectChoice,
}) {
  const t = LOCALES[settings.language] || LOCALES.en;
  const node = STORY_NODES[nodeId];
  const fullText = node ? node.text[settings.language] || node.text.en : '';

  const [displayedLen, setDisplayedLen] = useState(0);
  const [actBanner, setActBanner] = useState('');
  const [sceneFade, setSceneFade] = useState(false);

  const prevSceneRef = useRef(null);
  const prevActRef = useRef(null);
  const imgRef = useRef(null);

  const isComplete = displayedLen >= fullText.length;

  // Trigger scene foley & hostility audio
  useEffect(() => {
    if (!node) return;
    audioEngine.setRoomHostility(roomState.roomHostility);

    if (node.sfx === 'door') audioEngine.playDoorLatch();
    if (node.sfx === 'paper') audioEngine.playPaperRustle();
    if (node.sfx === 'pen') audioEngine.playPenScratch();
    if (node.sfx === 'heartbeat') audioEngine.playHeartbeat();
  }, [nodeId, node, roomState.roomHostility]);

  // Subtle black dip when changing illustration + quiet Act whisper when act changes
  useEffect(() => {
    if (!node) return;
    if (prevSceneRef.current && prevSceneRef.current !== node.scene) {
      setSceneFade(true);
      const id = setTimeout(() => setSceneFade(false), 180);
      prevSceneRef.current = node.scene;
      return () => clearTimeout(id);
    }
    prevSceneRef.current = node.scene;
  }, [node]);

  useEffect(() => {
    if (!node) return;
    if (prevActRef.current !== node.act) {
      prevActRef.current = node.act;
      setActBanner(t.acts[node.act] || '');
    }
  }, [node, t.acts]);

  // Subtle parallax breathing on gameplay illustrations
  useEffect(() => {
    let targetX = 0;
    let targetY = 0;
    let curX = 0;
    let curY = 0;
    let animId = 0;

    const onMove = (e) => {
      targetX = -((e.clientX / window.innerWidth - 0.5) * 12);
      targetY = -((e.clientY / window.innerHeight - 0.5) * 8);
    };

    const tick = () => {
      curX += (targetX - curX) * 0.045;
      curY += (targetY - curY) * 0.045;
      if (imgRef.current) {
        imgRef.current.style.transform = `translate3d(${curX.toFixed(2)}px, ${curY.toFixed(2)}px, 0) scale(1.04)`;
      }
      animId = requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    animId = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener('mousemove', onMove);
      cancelAnimationFrame(animId);
    };
  }, []);

  // Natural punctuation-paused typewriter cadence
  useEffect(() => {
    const baseDelay = SPEED_MS[settings.textSpeed] ?? 22;
    if (baseDelay === 0) {
      setDisplayedLen(fullText.length);
      return;
    }

    setDisplayedLen(0);
    let idx = 0;
    let timerId = null;

    const step = () => {
      idx += 1;
      setDisplayedLen(idx);
      if (idx >= fullText.length) return;

      const ch = fullText[idx - 1];
      let pause = baseDelay;
      if (ch === '.' || ch === '?' || ch === '!') pause = baseDelay * 7;
      else if (ch === '—' || ch === '…' || ch === ';') pause = baseDelay * 5.5;
      else if (ch === ',') pause = baseDelay * 3.2;

      timerId = setTimeout(step, pause);
    };

    timerId = setTimeout(step, 80);
    return () => clearTimeout(timerId);
  }, [nodeId, fullText, settings.textSpeed]);

  const availableChoices = useMemo(() => {
    if (!node?.choices) return [];
    return node.choices.filter((c) => !c.condition || c.condition(roomState));
  }, [node, roomState]);

  const handleStageClick = () => {
    if (!isComplete) {
      setDisplayedLen(fullText.length);
      return;
    }
    if (availableChoices.length === 0) {
      audioEngine.playSoftTick();
      onAdvance();
    }
  };

  // Keyboard shortcuts: Space/Enter advance, 1-4 select response
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        handleStageClick();
        return;
      }
      if (isComplete && availableChoices.length > 0) {
        const num = parseInt(e.key, 10);
        if (num >= 1 && num <= availableChoices.length) {
          e.preventDefault();
          audioEngine.playSoftTick();
          onSelectChoice(availableChoices[num - 1]);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  if (!node) return null;

  const speakerName = t.speakers[node.speaker] || '';
  const visibleText = fullText.slice(0, displayedLen);
  const tension = Math.min(1, roomState.roomHostility / 100);

  return (
    <div
      className="relative h-screen w-screen overflow-hidden bg-black"
      onClick={availableChoices.length === 0 || !isComplete ? handleStageClick : undefined}
    >
      {/* Full-screen hand-drawn scene illustration */}
      <img
        ref={imgRef}
        key={node.scene}
        src={`./assets/${node.scene}`}
        alt=""
        draggable={false}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover will-change-transform transition-opacity duration-500"
        style={{
          opacity: sceneFade ? 0.15 : 1,
          filter: `brightness(${settings.brightness / 100})`,
        }}
      />

      {/* Atmospheric lighting & hostility-reactive canvas */}
      <AtmosphereCanvas
        quality={settings.effectsQuality}
        filmGrain={settings.filmGrain}
        lampBoost={0}
        tension={tension}
        lampXRatio={0.5}
        lampYRatio={0.22}
        showRainShadows={node.scene === 'table_wide.png' || node.scene === 'final_empty.png'}
      />

      {/* Understated Act whisper top-left */}
      {actBanner && (
        <div className="pointer-events-none fixed top-7 left-9 z-20">
          <p
            className="font-display text-[0.92rem] tracking-[0.14em] text-[#EAE4D9]/55"
            style={{ textShadow: '0 2px 14px #000000' }}
          >
            {actBanner}
          </p>
        </div>
      )}

      {/* Bottom soft cinema gradient — zero boxes, zero borders */}
      <div
        className="pointer-events-none fixed inset-x-0 bottom-0 z-20 h-[52vh]"
        style={{
          background:
            'linear-gradient(to top, #000000 0%, rgba(0,0,0,0.92) 48%, rgba(0,0,0,0.42) 78%, rgba(0,0,0,0) 100%)',
        }}
      />

      {/* Boxless cinematic subtitle & choice flow */}
      <div className="fixed inset-x-0 bottom-0 z-30 mx-auto flex max-w-[860px] flex-col items-start px-8 pb-9 sm:px-12 sm:pb-11">
        {speakerName && (
          <p className="font-ui mb-2 text-[0.8rem] font-normal tracking-[0.22em] uppercase text-[#968E83]">
            {speakerName}
          </p>
        )}

        <p
          className={`font-narrative min-h-[3.8rem] text-[clamp(1.12rem,1.75vw,1.38rem)] leading-[1.75] text-[#EAE4D9] ${
            node.speaker === 'narrator' ? 'italic font-light text-[#EAE4D9]/92' : 'font-normal'
          }`}
          style={{ textShadow: '0 2px 16px rgba(0,0,0,0.95)' }}
        >
          {visibleText}
        </p>

        {/* Boxless thin choice lines (appear once dialogue completes) */}
        {isComplete && availableChoices.length > 0 && (
          <div className="mt-5 flex w-full flex-col items-start gap-3.5 animate-fade-slow">
            {availableChoices.map((choice, idx) => (
              <button
                key={idx}
                type="button"
                onMouseEnter={() => audioEngine.playSoftTick()}
                onClick={(e) => {
                  e.stopPropagation();
                  audioEngine.playSoftTick();
                  onSelectChoice(choice);
                }}
                className={`ink-link ${
                  choice.critical ? 'ink-link-seal' : ''
                } font-narrative cursor-pointer bg-transparent p-0 text-left text-[clamp(0.98rem,1.4vw,1.12rem)] leading-[1.55] transition-colors outline-none ${
                  choice.critical
                    ? 'text-[#EAE4D9]/85 hover:text-[#EAE4D9]'
                    : 'text-[#968E83] hover:text-[#EAE4D9]'
                }`}
              >
                {choice.text[settings.language] || choice.text.en}
              </button>
            ))}
          </div>
        )}

        {/* Quiet continuation whisper when no choices are present */}
        {isComplete && availableChoices.length === 0 && (
          <div className="mt-4 flex w-full justify-end">
            <span className="h-1.5 w-1.5 rounded-full bg-[#EAE4D9]/35 animate-clue-pulse" />
          </div>
        )}
      </div>
    </div>
  );
}
