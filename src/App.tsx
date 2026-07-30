import { useCallback, useEffect, useMemo, useState } from "react";
import GameCanvas from "./game/GameCanvas";
import { gameAudio } from "./game/audio";
import type {
  LevelResult,
  LiveTelemetry,
  SaveData,
  Screen,
} from "./game/types";
import { getLevel } from "./levels/levelData";
import {
  defaultSave,
  loadProgress,
  resetStoredProgress,
  storeProgress,
} from "./state/progress";
import {
  CompletionScreen,
  ConfirmReset,
  ControlsModal,
  HomeScreen,
  HUD,
  LevelBriefing,
  LevelSelect,
  PauseMenu,
  ResultScreen,
  Wordmark,
} from "./ui/Screens";

function initialTelemetry(levelId: number): LiveTelemetry {
  const level = getLevel(levelId);
  return {
    speed: 0,
    gear: "N",
    timeRemaining: level.timeLimit,
    checkpoint: 0,
    collisions: 0,
    camera: "CHASE",
    parking: {
      near: false,
      position: false,
      angle: false,
      stopped: true,
      checkpoints: false,
      reverse: true,
      progress: 0,
      accuracy: 0,
      intermediate: false,
    },
    message: level.examinerStart,
    collisionFlash: 0,
  };
}

export default function App() {
  const [save, setSave] = useState<SaveData>(() => loadProgress());
  const [screen, setScreen] = useState<Screen>("home");
  const [selectedLevelId, setSelectedLevelId] = useState(1);
  const [sessionKey, setSessionKey] = useState(0);
  const [telemetry, setTelemetry] = useState<LiveTelemetry>(() => initialTelemetry(1));
  const [result, setResult] = useState<LevelResult | null>(null);
  const [controlsOpen, setControlsOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const level = useMemo(() => getLevel(selectedLevelId), [selectedLevelId]);
  const gameVisible = ["playing", "paused", "result", "complete"].includes(screen);

  useEffect(() => {
    gameAudio.setMuted(save.settings.muted);
  }, [save.settings.muted]);

  useEffect(() => {
    document.body.classList.toggle("in-game", gameVisible);
    return () => document.body.classList.remove("in-game");
  }, [gameVisible]);

  const commitSave = useCallback((next: SaveData) => {
    setSave(next);
    storeProgress(next);
  }, []);

  const click = useCallback(() => {
    gameAudio.resume();
    gameAudio.click();
  }, []);

  const openBriefing = useCallback(
    (id: number) => {
      if (id > save.unlockedLevel) return;
      click();
      setSelectedLevelId(id);
      setResult(null);
      setScreen("briefing");
    },
    [click, save.unlockedLevel],
  );

  const startLevel = useCallback(() => {
    click();
    setTelemetry(initialTelemetry(selectedLevelId));
    setResult(null);
    setSessionKey((value) => value + 1);
    setScreen("playing");
  }, [click, selectedLevelId]);

  const restartLevel = useCallback(() => {
    click();
    setTelemetry(initialTelemetry(selectedLevelId));
    setResult(null);
    setSessionKey((value) => value + 1);
    setScreen("playing");
  }, [click, selectedLevelId]);

  const togglePause = useCallback(() => {
    setScreen((current) => {
      if (current === "playing") return "paused";
      if (current === "paused") return "playing";
      return current;
    });
  }, []);

  const handleSuccess = useCallback(
    (nextResult: LevelResult) => {
      setResult(nextResult);
      setSave((current) => {
        const next: SaveData = {
          ...current,
          unlockedLevel: Math.max(
            current.unlockedLevel,
            Math.min(8, selectedLevelId + 1),
          ),
          bestScores: {
            ...current.bestScores,
            [selectedLevelId]: Math.max(
              current.bestScores[selectedLevelId] ?? 0,
              nextResult.score,
            ),
          },
          stars: {
            ...current.stars,
            [selectedLevelId]: Math.max(
              current.stars[selectedLevelId] ?? 0,
              nextResult.stars,
            ),
          },
          totalCollisions: current.totalCollisions + nextResult.collisions,
        };
        storeProgress(next);
        return next;
      });
      setScreen(selectedLevelId === 8 ? "complete" : "result");
    },
    [selectedLevelId],
  );

  const handleFail = useCallback(
    (nextResult: LevelResult) => {
      setResult(nextResult);
      setSave((current) => {
        const next = {
          ...current,
          totalCollisions: current.totalCollisions + nextResult.collisions,
        };
        storeProgress(next);
        return next;
      });
      setScreen("result");
    },
    [],
  );

  const goNext = useCallback(() => {
    if (selectedLevelId >= 8) {
      setScreen("complete");
      return;
    }
    click();
    const nextId = selectedLevelId + 1;
    setSelectedLevelId(nextId);
    setResult(null);
    setScreen("briefing");
  }, [click, selectedLevelId]);

  const toggleSound = useCallback(() => {
    click();
    setSave((current) => {
      const next = {
        ...current,
        settings: { ...current.settings, muted: !current.settings.muted },
      };
      storeProgress(next);
      return next;
    });
  }, [click]);

  const toggleReducedMotion = useCallback(() => {
    click();
    setSave((current) => {
      const next = {
        ...current,
        settings: {
          ...current.settings,
          reducedMotion: !current.settings.reducedMotion,
        },
      };
      storeProgress(next);
      return next;
    });
  }, [click]);

  const resetProgress = useCallback(() => {
    resetStoredProgress();
    const fresh = structuredClone(defaultSave);
    commitSave(fresh);
    setSelectedLevelId(1);
    setConfirmReset(false);
    setScreen("home");
  }, [commitSave]);

  const goHome = useCallback(() => {
    click();
    setResult(null);
    setScreen("home");
  }, [click]);

  const goLevels = useCallback(() => {
    click();
    setResult(null);
    setScreen("levels");
  }, [click]);

  return (
    <div
      className={`app-shell screen-${screen}`}
      onPointerDownCapture={() => gameAudio.resume()}
    >
      {gameVisible && (
        <GameCanvas
          key={`${selectedLevelId}-${sessionKey}`}
          level={level}
          paused={screen !== "playing"}
          reducedMotion={save.settings.reducedMotion}
          onTelemetry={setTelemetry}
          onSuccess={handleSuccess}
          onFail={handleFail}
          onPause={togglePause}
          onRestart={restartLevel}
        />
      )}

      {screen === "home" && (
        <HomeScreen
          save={save}
          onStart={() => openBriefing(Math.min(save.unlockedLevel, 8))}
          onLevels={goLevels}
          onControls={() => {
            click();
            setControlsOpen(true);
          }}
          onToggleSound={toggleSound}
          onReset={() => {
            click();
            setConfirmReset(true);
          }}
        />
      )}
      {screen === "levels" && (
        <LevelSelect
          save={save}
          onBack={goHome}
          onSelect={(selected) => openBriefing(selected.id)}
        />
      )}
      {screen === "briefing" && (
        <LevelBriefing level={level} onBack={goLevels} onStart={startLevel} />
      )}
      {screen === "playing" && (
        <HUD level={level} telemetry={telemetry} onPause={togglePause} />
      )}
      {screen === "paused" && (
        <>
          <HUD level={level} telemetry={telemetry} onPause={togglePause} />
          <PauseMenu
            level={level}
            muted={save.settings.muted}
            onResume={togglePause}
            onRestart={restartLevel}
            onLevels={goLevels}
            onControls={() => {
              click();
              setControlsOpen(true);
            }}
            onToggleSound={toggleSound}
          />
        </>
      )}
      {screen === "result" && result && (
        <ResultScreen
          level={level}
          result={result}
          bestScore={save.bestScores[selectedLevelId] ?? result.score}
          onRetry={restartLevel}
          onNext={goNext}
          onLevels={goLevels}
        />
      )}
      {screen === "complete" && result && (
        <CompletionScreen
          result={result}
          save={save}
          onLevels={goLevels}
          onReplay={restartLevel}
        />
      )}

      {controlsOpen && (
        <ControlsModal
          reducedMotion={save.settings.reducedMotion}
          onToggleMotion={toggleReducedMotion}
          onClose={() => {
            click();
            setControlsOpen(false);
          }}
        />
      )}
      {confirmReset && (
        <ConfirmReset
          onConfirm={resetProgress}
          onCancel={() => {
            click();
            setConfirmReset(false);
          }}
        />
      )}

      <div className="keyboard-notice">
        <Wordmark compact />
        <strong>Keyboard and landscape view required</strong>
        <span>Open PARKED on a wider screen to take the driving test.</span>
      </div>
    </div>
  );
}
