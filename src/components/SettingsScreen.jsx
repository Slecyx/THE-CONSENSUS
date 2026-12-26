import { useEffect, useState } from 'react';
import { LOCALES } from '../data/locales';
import { audioEngine } from '../utils/audio';

function OptionRow({ label, children }) {
  return (
    <div
      className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
      style={{ borderBottom: '1px solid rgba(234, 228, 217, 0.10)' }}
    >
      <span className="font-ui text-[0.92rem] font-light tracking-[0.06em] text-[#EAE4D9]/85">
        {label}
      </span>
      <div className="flex items-center gap-6">{children}</div>
    </div>
  );
}

function ChoiceToggle({ options, value, onChange }) {
  return (
    <div className="flex items-center gap-5">
      {options.map((opt) => {
        const active = value === opt.value;
        return (
          <button
            key={String(opt.value)}
            type="button"
            onClick={() => {
              audioEngine.playSoftTick();
              onChange(opt.value);
            }}
            className={`font-ui cursor-pointer bg-transparent p-0 text-[0.88rem] tracking-[0.08em] transition-colors outline-none ${
              active ? 'text-[#EAE4D9]' : 'text-[#968E83]/55 hover:text-[#EAE4D9]/80'
            }`}
            style={{
              borderBottom: active ? '1px solid rgba(234, 228, 217, 0.7)' : '1px solid transparent',
              paddingBottom: '2px',
            }}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

function SliderRow({ label, value, min, max, step = 1, displayValue, onChange }) {
  return (
    <OptionRow label={label}>
      <div className="flex w-full items-center gap-4 sm:w-[240px]">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="cinema-slider"
        />
        <span className="font-ui w-12 text-right text-[0.82rem] font-light tracking-[0.05em] text-[#968E83]">
          {displayValue}
        </span>
      </div>
    </OptionRow>
  );
}

export default function SettingsScreen({
  settings,
  onUpdateSettings,
  onClose,
  onResetProgress,
  inGame = false,
  onReturnToMenu,
}) {
  const t = LOCALES[settings.language] || LOCALES.en;
  const s = t.settings;
  const [isFullscreen, setIsFullscreen] = useState(Boolean(document.fullscreenElement));
  const [resetConfirmed, setResetConfirmed] = useState(false);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const setDisplayMode = (fullscreen) => {
    if (fullscreen && !document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else if (!fullscreen && document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  const handleReset = () => {
    onResetProgress();
    setResetConfirmed(true);
    setTimeout(() => setResetConfirmed(false), 2400);
  };

  return (
    <div
      className="fixed inset-0 z-50 h-screen w-screen overflow-y-auto no-scrollbar animate-fade-slow"
      style={{
        backgroundColor: 'rgba(0, 0, 0, 0.94)',
        backdropFilter: 'blur(6px)',
      }}
    >
      <div className="mx-auto flex min-h-full max-w-[920px] flex-col justify-between px-8 py-12 sm:px-16 sm:py-16">
        <div>
          {/* Header */}
          <div
            className="mb-12 flex items-baseline justify-between pb-6"
            style={{ borderBottom: '1px solid rgba(234, 228, 217, 0.14)' }}
          >
            <h2 className="font-display text-[2rem] tracking-[0.16em] text-[#EAE4D9]">
              {s.title}
            </h2>
            <button
              type="button"
              onClick={() => {
                audioEngine.playSoftTick();
                onClose();
              }}
              className="ink-link font-ui cursor-pointer bg-transparent p-0 text-[0.88rem] tracking-[0.16em] uppercase text-[#968E83] hover:text-[#EAE4D9] outline-none"
            >
              {s.close}
            </button>
          </div>

          <div className="grid grid-cols-1 gap-x-16 gap-y-12 lg:grid-cols-2">
            {/* Section 1: Display & Atmosphere */}
            <section>
              <h3 className="font-ui mb-3 text-[0.76rem] font-normal tracking-[0.22em] uppercase text-[#968E83]">
                {s.sections.display}
              </h3>

              <OptionRow label={s.displayMode}>
                <ChoiceToggle
                  value={isFullscreen}
                  onChange={setDisplayMode}
                  options={[
                    { value: true, label: s.fullscreen },
                    { value: false, label: s.windowed },
                  ]}
                />
              </OptionRow>

              <OptionRow label={s.effectsQuality}>
                <ChoiceToggle
                  value={settings.effectsQuality}
                  onChange={(v) => onUpdateSettings({ effectsQuality: v })}
                  options={[
                    { value: 'low', label: s.low },
                    { value: 'medium', label: s.medium },
                    { value: 'high', label: s.high },
                  ]}
                />
              </OptionRow>

              <OptionRow label={s.filmGrain}>
                <ChoiceToggle
                  value={settings.filmGrain}
                  onChange={(v) => onUpdateSettings({ filmGrain: v })}
                  options={[
                    { value: true, label: s.on },
                    { value: false, label: s.off },
                  ]}
                />
              </OptionRow>

              <SliderRow
                label={s.brightness}
                value={settings.brightness}
                min={70}
                max={130}
                displayValue={`${settings.brightness}%`}
                onChange={(v) => onUpdateSettings({ brightness: v })}
              />
            </section>

            {/* Section 2: Audio */}
            <section>
              <h3 className="font-ui mb-3 text-[0.76rem] font-normal tracking-[0.22em] uppercase text-[#968E83]">
                {s.sections.audio}
              </h3>

              <SliderRow
                label={s.masterVol}
                value={Math.round(settings.masterVolume * 100)}
                min={0}
                max={100}
                displayValue={`${Math.round(settings.masterVolume * 100)}%`}
                onChange={(v) => onUpdateSettings({ masterVolume: v / 100 })}
              />

              <SliderRow
                label={s.ambienceVol}
                value={Math.round(settings.ambienceVolume * 100)}
                min={0}
                max={100}
                displayValue={`${Math.round(settings.ambienceVolume * 100)}%`}
                onChange={(v) => onUpdateSettings({ ambienceVolume: v / 100 })}
              />

              <SliderRow
                label={s.sfxVol}
                value={Math.round(settings.sfxVolume * 100)}
                min={0}
                max={100}
                displayValue={`${Math.round(settings.sfxVolume * 100)}%`}
                onChange={(v) => onUpdateSettings({ sfxVolume: v / 100 })}
              />

              <SliderRow
                label={s.droneVol}
                value={Math.round(settings.droneVolume * 100)}
                min={0}
                max={100}
                displayValue={`${Math.round(settings.droneVolume * 100)}%`}
                onChange={(v) => onUpdateSettings({ droneVolume: v / 100 })}
              />
            </section>

            {/* Section 3: Narrative & Language */}
            <section>
              <h3 className="font-ui mb-3 text-[0.76rem] font-normal tracking-[0.22em] uppercase text-[#968E83]">
                {s.sections.narrative}
              </h3>

              <OptionRow label={s.language}>
                <ChoiceToggle
                  value={settings.language}
                  onChange={(v) => onUpdateSettings({ language: v })}
                  options={[
                    { value: 'en', label: 'English' },
                    { value: 'tr', label: 'Türkçe' },
                  ]}
                />
              </OptionRow>

              <OptionRow label={s.textSpeed}>
                <ChoiceToggle
                  value={settings.textSpeed}
                  onChange={(v) => onUpdateSettings({ textSpeed: v })}
                  options={[
                    { value: 'slow', label: s.slow },
                    { value: 'normal', label: s.normal },
                    { value: 'fast', label: s.fast },
                    { value: 'instant', label: s.instant },
                  ]}
                />
              </OptionRow>

              <OptionRow label={s.autoEpigraph}>
                <ChoiceToggle
                  value={settings.autoEpigraph}
                  onChange={(v) => onUpdateSettings({ autoEpigraph: v })}
                  options={[
                    { value: true, label: s.on },
                    { value: false, label: s.off },
                  ]}
                />
              </OptionRow>
            </section>

            {/* Section 4: Controls & Memory */}
            <section>
              <h3 className="font-ui mb-3 text-[0.76rem] font-normal tracking-[0.22em] uppercase text-[#968E83]">
                {s.sections.controls}
              </h3>

              {s.controlsList.map((item) => (
                <div
                  key={item.key}
                  className="flex items-center justify-between py-3.5"
                  style={{ borderBottom: '1px solid rgba(234, 228, 217, 0.10)' }}
                >
                  <span className="font-ui text-[0.88rem] font-light text-[#968E83]">
                    {item.desc}
                  </span>
                  <span className="font-ui text-[0.84rem] tracking-[0.08em] text-[#EAE4D9]">
                    {item.key}
                  </span>
                </div>
              ))}

              <div className="mt-6 flex flex-wrap items-center gap-8">
                <button
                  type="button"
                  onClick={handleReset}
                  className="ink-link ink-link-seal font-ui cursor-pointer bg-transparent p-0 text-[0.86rem] tracking-[0.1em] text-[#968E83] hover:text-[#EAE4D9] outline-none"
                >
                  {resetConfirmed ? s.resetDone : s.resetProgress}
                </button>

                {inGame && (
                  <button
                    type="button"
                    onClick={() => {
                      audioEngine.playDoorLatch();
                      onReturnToMenu();
                    }}
                    className="ink-link font-ui cursor-pointer bg-transparent p-0 text-[0.86rem] tracking-[0.1em] text-[#968E83] hover:text-[#EAE4D9] outline-none"
                  >
                    {s.returnToMenu}
                  </button>
                )}
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
