import type { ReactNode } from "react";
import type {
  LevelDefinition,
  LevelResult,
  LiveTelemetry,
  SaveData,
} from "../game/types";
import { levels } from "../levels/levelData";

type ActionButtonProps = {
  children: ReactNode;
  onClick: () => void;
  variant?: "primary" | "secondary" | "ghost" | "danger";
  disabled?: boolean;
  className?: string;
};

export function ActionButton({
  children,
  onClick,
  variant = "secondary",
  disabled,
  className = "",
}: ActionButtonProps) {
  return (
    <button
      className={`action-button ${variant} ${className}`}
      type="button"
      onClick={onClick}
      disabled={disabled}
    >
      <span>{children}</span>
      {variant === "primary" && <span aria-hidden="true" className="button-arrow">↗</span>}
    </button>
  );
}

export function Wordmark({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`wordmark ${compact ? "compact" : ""}`} aria-label="PARKED">
      <span className="wordmark-mark" aria-hidden="true">
        <i />
        <i />
      </span>
      <span>PARKED</span>
    </div>
  );
}

function StarRow({ count, compact = false }: { count: number; compact?: boolean }) {
  return (
    <div className={`star-row ${compact ? "compact" : ""}`} aria-label={`${count} stars`}>
      {[1, 2, 3].map((star) => (
        <span key={star} className={star <= count ? "earned" : ""} aria-hidden="true">
          ★
        </span>
      ))}
    </div>
  );
}

export function HomeScreen({
  save,
  onStart,
  onLevels,
  onControls,
  onToggleSound,
  onReset,
}: {
  save: SaveData;
  onStart: () => void;
  onLevels: () => void;
  onControls: () => void;
  onToggleSound: () => void;
  onReset: () => void;
}) {
  const totalStars = Object.values(save.stars).reduce((total, value) => total + value, 0);
  return (
    <main className="menu-screen home-screen">
      <div className="menu-noise" aria-hidden="true" />
      <header className="home-nav">
        <Wordmark compact />
        <div className="home-nav-actions">
          <button type="button" className="nav-text-button" onClick={onControls}>
            Controls
          </button>
          <button
            type="button"
            className="sound-button"
            onClick={onToggleSound}
            aria-label={save.settings.muted ? "Turn sound on" : "Mute sound"}
          >
            <span aria-hidden="true">{save.settings.muted ? "×" : "◖"}</span>
            {save.settings.muted ? "Sound off" : "Sound on"}
          </button>
        </div>
      </header>

      <section className="home-hero">
        <div className="hero-copy">
          <p className="eyebrow">Regional driving examination · Intake 08</p>
          <h1>
            INDIA’S MOST
            <br />
            CHAOTIC <em>DRIVING TEST</em>
          </h1>
          <p className="hero-description">
            Eight precision tests. One compact sedan. A deeply unconvinced examiner.
            Keep it clean, read the road, and earn the licence.
          </p>
          <div className="hero-actions">
            <ActionButton onClick={onStart} variant="primary">
              Start driving test
            </ActionButton>
            <ActionButton onClick={onLevels} variant="ghost">
              Select a test
            </ActionButton>
          </div>
          <div className="campaign-summary">
            <div>
              <strong>{String(save.unlockedLevel).padStart(2, "0")}</strong>
              <span>Tests unlocked</span>
            </div>
            <div>
              <strong>{String(totalStars).padStart(2, "0")}</strong>
              <span>Stars earned</span>
            </div>
            <div>
              <strong>08</strong>
              <span>Final test</span>
            </div>
          </div>
        </div>

        <div className="hero-visual" aria-hidden="true">
          <div className="visual-orbit orbit-one" />
          <div className="visual-orbit orbit-two" />
          <div className="hero-road">
            <i />
            <i />
            <i />
            <i />
          </div>
          <div className="hero-car">
            <div className="car-cabin" />
            <span className="wheel wheel-a" />
            <span className="wheel wheel-b" />
            <span className="wheel wheel-c" />
            <span className="wheel wheel-d" />
            <span className="headlight headlight-a" />
            <span className="headlight headlight-b" />
          </div>
          <div className="examiner-ticket">
            <span>EXAMINER NOTE</span>
            <strong>“Confidence is not a parking sensor.”</strong>
            <small>Proceed when ready</small>
          </div>
          <div className="hero-level-chip">
            <span>Current clearance</span>
            <strong>TEST {String(save.unlockedLevel).padStart(2, "0")}</strong>
          </div>
        </div>
      </section>

      <footer className="home-footer">
        <span>Keyboard required · Best in landscape</span>
        <button type="button" onClick={onReset}>Reset progress</button>
      </footer>
    </main>
  );
}

export function LevelSelect({
  save,
  onBack,
  onSelect,
}: {
  save: SaveData;
  onBack: () => void;
  onSelect: (level: LevelDefinition) => void;
}) {
  const totalStars = Object.values(save.stars).reduce((total, value) => total + value, 0);
  return (
    <main className="menu-screen level-screen">
      <header className="subpage-header">
        <Wordmark compact />
        <button className="back-button" type="button" onClick={onBack}>
          <span aria-hidden="true">←</span> Home
        </button>
        <div className="header-total">
          <span>Campaign stars</span>
          <strong>{totalStars} / 24</strong>
        </div>
      </header>
      <section className="level-heading">
        <div>
          <p className="eyebrow">Driving test registry</p>
          <h1>Choose your next problem.</h1>
        </div>
        <p>
          Pass each test to unlock the next. Revisit cleared routes to improve
          accuracy, time and stars.
        </p>
      </section>
      <section className="level-grid" aria-label="Driving tests">
        {levels.map((level) => {
          const locked = level.id > save.unlockedLevel;
          const stars = save.stars[level.id] ?? 0;
          const best = save.bestScores[level.id] ?? 0;
          return (
            <button
              type="button"
              className={`level-card ${locked ? "locked" : ""} ${stars ? "cleared" : ""}`}
              key={level.id}
              onClick={() => onSelect(level)}
              disabled={locked}
            >
              <div className="level-card-top">
                <span className="level-number">{String(level.id).padStart(2, "0")}</span>
                {locked ? (
                  <span className="lock-pill">Locked</span>
                ) : stars ? (
                  <StarRow count={stars} compact />
                ) : (
                  <span className="open-pill">Open</span>
                )}
              </div>
              <div className={`level-thumbnail theme-${level.id}`}>
                <span className="thumbnail-road" />
                <span className="thumbnail-car" />
                <span className="thumbnail-marker" />
              </div>
              <div className="level-card-copy">
                <span>{level.kicker}</span>
                <h2>{level.name}</h2>
                <p>{locked ? "Pass the previous test to unlock." : level.objective}</p>
              </div>
              <div className="level-card-footer">
                <span>{level.timeLimit}s limit</span>
                <strong>{best ? best.toLocaleString() : "—"} best</strong>
              </div>
            </button>
          );
        })}
      </section>
    </main>
  );
}

function RuleItem({
  index,
  title,
  children,
}: {
  index: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="rule-item">
      <span>{index}</span>
      <div>
        <strong>{title}</strong>
        <p>{children}</p>
      </div>
    </div>
  );
}

export function LevelBriefing({
  level,
  onBack,
  onStart,
}: {
  level: LevelDefinition;
  onBack: () => void;
  onStart: () => void;
}) {
  return (
    <main className={`menu-screen briefing-screen briefing-theme-${level.id}`}>
      <header className="subpage-header">
        <Wordmark compact />
        <button className="back-button" type="button" onClick={onBack}>
          <span aria-hidden="true">←</span> Test registry
        </button>
        <div className="briefing-index">TEST {String(level.id).padStart(2, "0")} / 08</div>
      </header>
      <section className="briefing-layout">
        <div className="briefing-map" aria-hidden="true">
          <div className="map-grid" />
          <div className="route-line route-line-a" />
          <div className="route-line route-line-b" />
          <div className="route-start">S</div>
          <div className="route-finish">P</div>
          <div className="briefing-map-label">
            <span>Route preview</span>
            <strong>{level.environment.toUpperCase()} KIT / {level.weather.toUpperCase()}</strong>
          </div>
        </div>
        <div className="briefing-card">
          <p className="eyebrow">{level.kicker}</p>
          <h1>{level.name}</h1>
          <blockquote>“{level.examinerStart}”</blockquote>
          <div className="briefing-rules">
            <RuleItem index="01" title="Objective">{level.objective}</RuleItem>
            <RuleItem index="02" title="Special condition">{level.specialRule}</RuleItem>
            <RuleItem index="03" title="Timing">
              {level.timeLimit} second limit. Clean-run par is {level.parTime} seconds.
            </RuleItem>
          </div>
          <div className="briefing-controls">
            <span><kbd>WASD</kbd> Drive</span>
            <span><kbd>Space</kbd> Brake</span>
            <span><kbd>C</kbd> Camera</span>
            <span><kbd>R</kbd> Restart</span>
          </div>
          <ActionButton onClick={onStart} variant="primary">Begin test</ActionButton>
        </div>
      </section>
    </main>
  );
}

function formatTime(value: number) {
  const seconds = Math.max(0, Math.ceil(value));
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${String(seconds % 60).padStart(2, "0")}`;
}

export function HUD({
  level,
  telemetry,
  onPause,
}: {
  level: LevelDefinition;
  telemetry: LiveTelemetry;
  onPause: () => void;
}) {
  const nextCheckpoint = level.checkpoints[telemetry.checkpoint];
  const urgent = telemetry.timeRemaining <= 15;
  return (
    <div className={`hud ${telemetry.collisionFlash > 0 ? "collision" : ""}`}>
      <div className="collision-vignette" aria-hidden="true" />
      <section className="hud-objective">
        <span className="hud-label">TEST {String(level.id).padStart(2, "0")} · OBJECTIVE</span>
        <strong>
          {nextCheckpoint
            ? `${nextCheckpoint.label} · ${telemetry.checkpoint + 1}/${level.checkpoints.length}`
            : level.intermediateZone && !telemetry.parking.intermediate && telemetry.checkpoint >= 2
              ? "Complete the parallel checkpoint"
              : "Enter the highlighted parking bay"}
        </strong>
        <small>{level.objective}</small>
      </section>

      <section className={`hud-timer ${urgent ? "urgent" : ""}`} aria-label="Time remaining">
        <span>Time remaining</span>
        <strong>{formatTime(telemetry.timeRemaining)}</strong>
        <i style={{ width: `${(telemetry.timeRemaining / level.timeLimit) * 100}%` }} />
      </section>

      <section className="hud-status">
        <div>
          <span>Contacts</span>
          <strong>
            {telemetry.collisions}
            <small>{level.maxCollisions ? ` / ${level.maxCollisions}` : ""}</small>
          </strong>
        </div>
        <button type="button" onClick={onPause} aria-label="Pause game">
          <span aria-hidden="true">Ⅱ</span>
        </button>
      </section>

      <section className="speedometer">
        <div className="gear" data-gear={telemetry.gear}>{telemetry.gear}</div>
        <div>
          <strong>{Math.round(Math.abs(telemetry.speed) * 10)}</strong>
          <span>km/h</span>
        </div>
        <i style={{ width: `${Math.min(100, Math.abs(telemetry.speed) / 9.2 * 100)}%` }} />
      </section>

      {telemetry.parking.near && (
        <section className="parking-panel" aria-label="Parking validation">
          <div className="parking-panel-top">
            <span>{telemetry.parking.intermediate ? "Parallel checkpoint" : "Parking alignment"}</span>
            <strong>{telemetry.parking.accuracy}%</strong>
          </div>
          <div className="parking-checks">
            <div className={telemetry.parking.position ? "valid" : ""}>
              <i>{telemetry.parking.position ? "✓" : "·"}</i>
              <span>Position</span>
            </div>
            <div className={telemetry.parking.angle ? "valid" : ""}>
              <i>{telemetry.parking.angle ? "✓" : "·"}</i>
              <span>Angle</span>
            </div>
            <div className={telemetry.parking.stopped ? "valid" : ""}>
              <i>{telemetry.parking.stopped ? "✓" : "·"}</i>
              <span>Stop</span>
            </div>
          </div>
          <div className="hold-track">
            <i style={{ width: `${telemetry.parking.progress * 100}%` }} />
          </div>
          <small>
            {telemetry.parking.progress > 0
              ? "Hold position…"
              : !telemetry.parking.reverse
                ? "Reverse entry required"
                : "Align the whole car and stop"}
          </small>
        </section>
      )}

      <section className="camera-chip">
        <span>Camera</span>
        <strong>{telemetry.camera}</strong>
        <kbd>C</kbd>
      </section>

      <div className="control-strip">
        <span><kbd>WASD</kbd> Drive</span>
        <span><kbd>Space</kbd> Brake</span>
        <span><kbd>R</kbd> Restart</span>
        <span><kbd>Esc</kbd> Pause</span>
      </div>

      {telemetry.message && (
        <div className="examiner-message">
          <span>Examiner</span>
          <strong>“{telemetry.message}”</strong>
        </div>
      )}
    </div>
  );
}

export function PauseMenu({
  level,
  muted,
  onResume,
  onRestart,
  onLevels,
  onControls,
  onToggleSound,
}: {
  level: LevelDefinition;
  muted: boolean;
  onResume: () => void;
  onRestart: () => void;
  onLevels: () => void;
  onControls: () => void;
  onToggleSound: () => void;
}) {
  return (
    <div className="modal-layer pause-layer" role="dialog" aria-modal="true" aria-label="Paused">
      <div className="pause-card">
        <p className="eyebrow">Test suspended</p>
        <h2>Engine idling.</h2>
        <p>{level.name} is paused. The timer and crossing traffic are frozen.</p>
        <div className="pause-actions">
          <ActionButton onClick={onResume} variant="primary">Resume test</ActionButton>
          <ActionButton onClick={onRestart}>Restart test</ActionButton>
          <ActionButton onClick={onControls} variant="ghost">View controls</ActionButton>
          <ActionButton onClick={onToggleSound} variant="ghost">
            {muted ? "Turn sound on" : "Mute sound"}
          </ActionButton>
          <ActionButton onClick={onLevels} variant="ghost">Exit to test registry</ActionButton>
        </div>
        <small>Press <kbd>Esc</kbd> to resume</small>
      </div>
    </div>
  );
}

export function ResultScreen({
  level,
  result,
  bestScore,
  onRetry,
  onNext,
  onLevels,
}: {
  level: LevelDefinition;
  result: LevelResult;
  bestScore: number;
  onRetry: () => void;
  onNext: () => void;
  onLevels: () => void;
}) {
  const passed = result.kind === "success";
  return (
    <div className="modal-layer result-layer" role="dialog" aria-modal="true">
      <div className={`result-card ${passed ? "passed" : "failed"}`}>
        <div className="result-stamp">{passed ? "TEST PASSED" : "TEST FAILED"}</div>
        <p className="eyebrow">Test {String(level.id).padStart(2, "0")} · Examiner report</p>
        <h2>{passed ? level.examinerSuccess : result.reason}</h2>
        {passed ? (
          <StarRow count={result.stars} />
        ) : (
          <div className="failure-mark" aria-hidden="true">×</div>
        )}
        <div className="result-score">
          <span>Final score</span>
          <strong>{result.score.toLocaleString()}</strong>
          <small>Personal best {bestScore.toLocaleString()}</small>
        </div>
        <div className="result-stats">
          <div><span>Time</span><strong>{formatTime(result.elapsed)}</strong></div>
          <div><span>Contacts</span><strong>{result.collisions}</strong></div>
          <div><span>Accuracy</span><strong>{result.accuracy}%</strong></div>
        </div>
        <div className="result-actions">
          <ActionButton onClick={passed ? onNext : onRetry} variant="primary">
            {passed ? (level.id === 8 ? "View licence" : "Next test") : "Retry test"}
          </ActionButton>
          {passed && <ActionButton onClick={onRetry}>Drive again</ActionButton>}
          <ActionButton onClick={onLevels} variant="ghost">Test registry</ActionButton>
        </div>
      </div>
    </div>
  );
}

export function CompletionScreen({
  result,
  save,
  onLevels,
  onReplay,
}: {
  result: LevelResult;
  save: SaveData;
  onLevels: () => void;
  onReplay: () => void;
}) {
  const totalStars = Object.values(save.stars).reduce((total, value) => total + value, 0);
  return (
    <div className="modal-layer completion-layer" role="dialog" aria-modal="true">
      <div className="licence-rays" aria-hidden="true" />
      <div className="completion-card">
        <div className="approval-seal" aria-hidden="true">
          <span>IND</span>
          <strong>✓</strong>
        </div>
        <p className="eyebrow">Regional motor vehicle examination</p>
        <h1>LICENCE<br /><em>APPROVED</em></h1>
        <p className="completion-copy">
          Eight tests survived. The examiner has stopped shouting.
          Use the licence responsibly.
        </p>
        <div className="completion-stats">
          <div><span>Campaign stars</span><strong>{totalStars} / 24</strong></div>
          <div><span>Final score</span><strong>{result.score.toLocaleString()}</strong></div>
          <div><span>Recorded contacts</span><strong>{save.totalCollisions}</strong></div>
        </div>
        <div className="completion-actions">
          <ActionButton onClick={onLevels} variant="primary">Replay any test</ActionButton>
          <ActionButton onClick={onReplay} variant="ghost">Repeat final test</ActionButton>
        </div>
      </div>
    </div>
  );
}

export function ControlsModal({
  reducedMotion,
  onToggleMotion,
  onClose,
}: {
  reducedMotion: boolean;
  onToggleMotion: () => void;
  onClose: () => void;
}) {
  const controls = [
    ["W / ↑", "Accelerate"],
    ["S / ↓", "Brake, then reverse"],
    ["A D / ← →", "Steer"],
    ["Space", "Strong brake"],
    ["C", "Cycle camera"],
    ["R", "Restart test"],
    ["Esc", "Pause / resume"],
  ];
  return (
    <div className="modal-layer controls-layer" role="dialog" aria-modal="true" aria-label="Controls">
      <div className="controls-card">
        <div className="modal-title-row">
          <div>
            <p className="eyebrow">Vehicle handbook</p>
            <h2>Controls</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Close controls">×</button>
        </div>
        <div className="controls-list">
          {controls.map(([key, action]) => (
            <div key={key}><kbd>{key}</kbd><span>{action}</span></div>
          ))}
        </div>
        <div className="controls-advice">
          <strong>Parking standard</strong>
          <p>Bring the whole car inside, align with the bright end marker, stop, and hold.</p>
        </div>
        <button type="button" className="motion-toggle" onClick={onToggleMotion}>
          <span>
            <strong>Reduced motion</strong>
            <small>Disables impact camera shake</small>
          </span>
          <i className={reducedMotion ? "on" : ""}><b /></i>
        </button>
        <ActionButton onClick={onClose} variant="primary">Understood</ActionButton>
      </div>
    </div>
  );
}

export function ConfirmReset({
  onConfirm,
  onCancel,
}: {
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="modal-layer controls-layer" role="dialog" aria-modal="true">
      <div className="confirm-card">
        <p className="eyebrow">Permanent action</p>
        <h2>Reset campaign progress?</h2>
        <p>All unlocked tests, best scores and stars on this device will be removed.</p>
        <div>
          <ActionButton onClick={onConfirm} variant="danger">Reset everything</ActionButton>
          <ActionButton onClick={onCancel} variant="ghost">Keep progress</ActionButton>
        </div>
      </div>
    </div>
  );
}
