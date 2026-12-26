import { useCallback, useEffect, useState } from 'react';
import MainMenu from './components/MainMenu';
import IntroSequence from './components/IntroSequence';
import GameStage from './components/GameStage';
import DossierInteractive from './components/DossierInteractive';
import SettingsScreen from './components/SettingsScreen';
import CreditsScreen from './components/CreditsScreen';
import EndingScreen from './components/EndingScreen';
import { INITIAL_ROOM_STATE, STORY_NODES } from './data/storyGraph';
import { audioEngine } from './utils/audio';

const SETTINGS_KEY = 'the_consensus_settings_v1';
const MEMORY_KEY = 'the_consensus_endings_v1';

const DEFAULT_SETTINGS = {
  language: 'en',
  effectsQuality: 'high',
  filmGrain: true,
  brightness: 100,
  masterVolume: 0.8,
  ambienceVolume: 0.65,
  sfxVolume: 0.8,
  droneVolume: 0.6,
  textSpeed: 'normal',
  autoEpigraph: true,
};

function loadSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export default function App() {
  const [settings, setSettings] = useState(loadSettings);
  // screen: 'menu' | 'intro' | 'game' | 'dossier' | 'ending' | 'credits'
  const [screen, setScreen] = useState('menu');
  const [settingsOpen, setSettingsOpen] = useState(false);

  const [nodeId, setNodeId] = useState('act1_open');
  const [roomState, setRoomState] = useState(INITIAL_ROOM_STATE);
  const [endingId, setEndingId] = useState('unanimity');

  // Persist settings & sync audio volumes immediately
  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // ignore storage errors
    }
    audioEngine.updateVolumes({
      master: settings.masterVolume,
      ambience: settings.ambienceVolume,
      sfx: settings.sfxVolume,
      drone: settings.droneVolume,
    });
  }, [settings]);

  // Global ESC (Settings / Pause) and F11 (Fullscreen)
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (screen === 'credits') {
          setScreen('menu');
        } else {
          setSettingsOpen((open) => !open);
        }
      } else if (e.key === 'F11') {
        e.preventDefault();
        if (!document.fullscreenElement) {
          document.documentElement.requestFullscreen?.().catch(() => {});
        } else {
          document.exitFullscreen?.().catch(() => {});
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [screen]);

  const updateSettings = useCallback((patch) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetProgress = useCallback(() => {
    try {
      localStorage.removeItem(MEMORY_KEY);
    } catch {
      // ignore
    }
    setRoomState(INITIAL_ROOM_STATE);
  }, []);

  const recordEnding = useCallback((id) => {
    try {
      const existing = JSON.parse(localStorage.getItem(MEMORY_KEY) || '[]');
      if (!existing.includes(id)) {
        localStorage.setItem(MEMORY_KEY, JSON.stringify([...existing, id]));
      }
    } catch {
      // ignore
    }
  }, []);

  const startFreshRun = useCallback((skipIntro = false) => {
    audioEngine.stopRoomClock();
    setRoomState({
      ...INITIAL_ROOM_STATE,
      cluesFound: { ...INITIAL_ROOM_STATE.cluesFound },
    });
    setNodeId('act1_open');
    setSettingsOpen(false);
    setScreen(skipIntro ? 'game' : 'intro');
  }, []);

  const returnToMenu = useCallback(() => {
    audioEngine.stopRoomClock();
    audioEngine.setDroneLevel(0, 1.2);
    setSettingsOpen(false);
    setScreen('menu');
  }, []);

  const navigateTarget = useCallback(
    (target, nextState) => {
      const resolved = typeof target === 'function' ? target(nextState) : target;
      if (resolved === 'DOSSIER') {
        setScreen('dossier');
        return;
      }
      if (typeof resolved === 'string' && resolved.startsWith('ENDING:')) {
        const endKey = resolved.replace('ENDING:', '');
        setEndingId(endKey);
        recordEnding(endKey);
        setScreen('ending');
        return;
      }
      setNodeId(resolved);
    },
    [recordEnding]
  );

  const handleAdvance = useCallback(() => {
    const node = STORY_NODES[nodeId];
    if (!node || !node.next) return;
    navigateTarget(node.next, roomState);
  }, [nodeId, roomState, navigateTarget]);

  const handleSelectChoice = useCallback(
    (choice) => {
      if (choice.sfx === 'paper') audioEngine.playPaperRustle();
      if (choice.sfx === 'pen') audioEngine.playPenScratch();

      const patch = choice.effect ? choice.effect(roomState) : {};
      const nextState = {
        ...roomState,
        ...patch,
        tomaszResolve: Math.max(0, Math.min(100, patch.tomaszResolve ?? roomState.tomaszResolve)),
        roomHostility: Math.max(0, Math.min(100, patch.roomHostility ?? roomState.roomHostility)),
      };
      setRoomState(nextState);
      navigateTarget(choice.next, nextState);
    },
    [roomState, navigateTarget]
  );

  const handleFindClue = useCallback((clueId) => {
    setRoomState((prev) => ({
      ...prev,
      cluesFound: {
        ...prev.cluesFound,
        [clueId]: true,
      },
    }));
  }, []);

  const handleResumeFromDossier = useCallback(() => {
    setNodeId('act3_return_table');
    setScreen('game');
  }, []);

  const inGame = screen === 'game' || screen === 'dossier' || screen === 'intro';

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-black">
      {screen === 'menu' && (
        <MainMenu
          settings={settings}
          onEnter={() => startFreshRun(false)}
          onOpenSettings={() => setSettingsOpen(true)}
          onOpenCredits={() => setScreen('credits')}
        />
      )}

      {screen === 'intro' && (
        <IntroSequence
          settings={settings}
          onComplete={() => {
            setNodeId('act1_open');
            setScreen('game');
          }}
        />
      )}

      {screen === 'game' && (
        <GameStage
          nodeId={nodeId}
          roomState={roomState}
          settings={settings}
          onAdvance={handleAdvance}
          onSelectChoice={handleSelectChoice}
        />
      )}

      {screen === 'dossier' && (
        <DossierInteractive
          settings={settings}
          roomState={roomState}
          onFindClue={handleFindClue}
          onResume={handleResumeFromDossier}
        />
      )}

      {screen === 'ending' && (
        <EndingScreen
          endingId={endingId}
          settings={settings}
          onPlayAgain={() => startFreshRun(true)}
          onReturnMenu={returnToMenu}
        />
      )}

      {screen === 'credits' && (
        <CreditsScreen settings={settings} onClose={() => setScreen('menu')} />
      )}

      {settingsOpen && (
        <SettingsScreen
          settings={settings}
          onUpdateSettings={updateSettings}
          onClose={() => setSettingsOpen(false)}
          onResetProgress={resetProgress}
          inGame={inGame}
          onReturnToMenu={returnToMenu}
        />
      )}
    </main>
  );
}
