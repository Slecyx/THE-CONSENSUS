import { LOCALES } from '../data/locales';
import { audioEngine } from '../utils/audio';

export default function CreditsScreen({ settings, onClose }) {
  const t = LOCALES[settings.language] || LOCALES.en;
  const c = t.credits;

  return (
    <div className="fixed inset-0 z-40 flex h-screen w-screen flex-col items-center justify-center overflow-y-auto bg-black px-8 py-16 text-center animate-fade-slow">
      <h1 className="font-display text-[clamp(2rem,4vw,3.2rem)] tracking-[0.26em] text-[#EAE4D9]">
        {c.title}
      </h1>
      <p className="font-narrative italic mt-3 text-[1.05rem] text-[#968E83]">
        {c.subtitle}
      </p>

      <div
        className="my-10 w-[min(320px,60vw)]"
        style={{ height: '1px', backgroundColor: 'rgba(234, 228, 217, 0.14)' }}
      />

      <div className="flex flex-col gap-6">
        {c.entries.map((entry) => (
          <div key={entry.role} className="flex flex-col items-center gap-1">
            <span className="font-ui text-[0.74rem] tracking-[0.2em] uppercase text-[#968E83]/80">
              {entry.role}
            </span>
            <span className="font-narrative text-[1.1rem] font-light text-[#EAE4D9]">
              {entry.name}
            </span>
          </div>
        ))}
      </div>

      <p className="font-display italic mt-12 text-[1.05rem] tracking-[0.04em] text-[#968E83]">
        {c.closing}
      </p>

      <button
        type="button"
        onClick={() => {
          audioEngine.playSoftTick();
          onClose();
        }}
        className="ink-link font-narrative mt-10 cursor-pointer bg-transparent p-0 text-[1rem] tracking-[0.12em] text-[#EAE4D9] outline-none"
      >
        {c.back}
      </button>
    </div>
  );
}
