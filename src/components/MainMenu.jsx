import { useEffect, useRef, useState } from 'react';
import AtmosphereCanvas from './AtmosphereCanvas';
import { audioEngine } from '../utils/audio';
import { LOCALES } from '../data/locales';

export default function MainMenu({ settings, onEnter, onOpenSettings, onOpenCredits }) {
  const t = LOCALES[settings.language] || LOCALES.en;
  const imgRef = useRef(null);
  const [hoverEnter, setHoverEnter] = useState(false);
  const [entering, setEntering] = useState(false);

  // Smooth requestAnimationFrame + lerp parallax (±14px)
  useEffect(() => {
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let animId = 0;

    const handleMouseMove = (e) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2; // -1..1
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      targetX = -nx * 14;
      targetY = -ny * 10;
    };

    const tick = () => {
      currentX += (targetX - currentX) * 0.055;
      currentY += (targetY - currentY) * 0.055;
      if (imgRef.current && !entering) {
        imgRef.current.style.transform = `translate3d(${currentX.toFixed(2)}px, ${currentY.toFixed(2)}px, 0) scale(1.07)`;
      }
      animId = requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    animId = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(animId);
    };
  }, [entering]);

  // Diegetic audio response when hovering "Enter Room 14"
  useEffect(() => {
    audioEngine.setRainDeepened(hoverEnter);
    return () => audioEngine.setRainDeepened(false);
  }, [hoverEnter]);

  const handleEnterClick = () => {
    if (entering) return;
    audioEngine.init();
    audioEngine.playDoorLatch();
    setEntering(true);
    setTimeout(() => {
      onEnter();
    }, 1250);
  };

  return (
    <div
      className="relative h-screen w-screen overflow-hidden bg-black"
      onPointerDown={() => audioEngine.init()}
    >
      {/* Layer 1: Living hand-drawn Room 14 with parallax & zoom-in transition */}
      <img
        ref={imgRef}
        src="./assets/menu_room.png"
        alt=""
        draggable={false}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover will-change-transform"
        style={{
          transform: entering ? 'translate3d(0px, -12px, 0) scale(1.14)' : 'scale(1.07)',
          transition: entering ? 'transform 1200ms cubic-bezier(0.22, 1, 0.36, 1)' : 'none',
          filter: `brightness(${settings.brightness / 100})`,
        }}
      />

      {/* Layer 2: Volumetric lamp cone, dust motes, rain shadows & film grain */}
      <AtmosphereCanvas
        quality={settings.effectsQuality}
        filmGrain={settings.filmGrain}
        lampBoost={hoverEnter || entering ? 1 : 0}
        tension={0.1}
        lampXRatio={0.5}
        lampYRatio={0.39}
        showRainShadows={true}
      />

      {/* Layer 3: Lower-third theatrical composition (upper 65% completely clear artwork) */}
      <div
        className="pointer-events-none fixed inset-x-0 bottom-0 z-20 h-[44vh]"
        style={{
          background:
            'linear-gradient(to top, #000000 0%, rgba(0,0,0,0.92) 42%, rgba(0,0,0,0.45) 74%, rgba(0,0,0,0) 100%)',
        }}
      />

      <div
        className="fixed inset-x-0 bottom-0 z-30 flex h-[35vh] flex-col items-center justify-end pb-[7vh] transition-opacity duration-700"
        style={{ opacity: entering ? 0 : 1 }}
      >
        <h1
          className="font-display text-center text-[clamp(2.4rem,4.8vw,4.4rem)] font-normal tracking-[0.26em] text-[#EAE4D9]"
          style={{ textShadow: '0 4px 28px rgba(0,0,0,0.9)' }}
        >
          {t.title}
        </h1>

        {/* Single delicate hairline */}
        <div
          className="my-5 w-[min(460px,68vw)]"
          style={{ height: '1px', backgroundColor: 'rgba(234, 228, 217, 0.14)' }}
        />

        {/* Single horizontal command row — boxless, frameless, unnumbered */}
        <nav
          aria-label="Main Menu"
          className="flex items-center justify-center gap-7 sm:gap-11 text-[1.05rem] sm:text-[1.15rem] tracking-[0.1em]"
        >
          <button
            type="button"
            onMouseEnter={() => {
              setHoverEnter(true);
              audioEngine.playSoftTick();
            }}
            onMouseLeave={() => setHoverEnter(false)}
            onFocus={() => setHoverEnter(true)}
            onBlur={() => setHoverEnter(false)}
            onClick={handleEnterClick}
            className="ink-link font-narrative cursor-pointer bg-transparent p-0 text-[#EAE4D9] outline-none"
          >
            {t.menu.enter}
          </button>

          <span className="text-[#968E83]/45 select-none" aria-hidden="true">
            ·
          </span>

          <button
            type="button"
            onMouseEnter={() => audioEngine.playSoftTick()}
            onClick={() => {
              audioEngine.init();
              onOpenSettings();
            }}
            className="ink-link font-narrative cursor-pointer bg-transparent p-0 text-[#968E83] hover:text-[#EAE4D9] outline-none"
          >
            {t.menu.settings}
          </button>

          <span className="text-[#968E83]/45 select-none" aria-hidden="true">
            ·
          </span>

          <button
            type="button"
            onMouseEnter={() => audioEngine.playSoftTick()}
            onClick={() => {
              audioEngine.init();
              onOpenCredits();
            }}
            className="ink-link font-narrative cursor-pointer bg-transparent p-0 text-[#968E83] hover:text-[#EAE4D9] outline-none"
          >
            {t.menu.credits}
          </button>
        </nav>
      </div>

      {/* Seamless fade to pure cinema black (#000000) when entering Room 14 */}
      <div
        className="pointer-events-none fixed inset-0 z-40 bg-black transition-opacity duration-[1150ms] ease-out"
        style={{ opacity: entering ? 1 : 0 }}
      />
    </div>
  );
}
