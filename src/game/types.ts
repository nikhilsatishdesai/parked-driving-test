export type Vec2 = [number, number];
export type Vec3 = [number, number, number];

export type Screen =
  | "home"
  | "levels"
  | "briefing"
  | "playing"
  | "paused"
  | "result"
  | "complete";

export type EnvironmentKind = "concrete" | "urban" | "hill";
export type Weather = "clear" | "rain" | "mist";
export type CameraMode = "CHASE" | "CLOSE" | "OVERHEAD";
export type Gear = "D" | "R" | "N";
export type ResultKind = "success" | "failed";

export type ParkingZoneDefinition = {
  position: Vec2;
  width: number;
  length: number;
  yaw: number;
  reverseRequired?: boolean;
  label?: string;
};

export type CheckpointDefinition = {
  position: Vec2;
  radius: number;
  yaw?: number;
  label: string;
  requiresIntermediate?: boolean;
};

export type ObstacleDefinition = {
  id: string;
  position: Vec2;
  size: Vec2;
  height?: number;
  yaw?: number;
  color?: string;
  kind:
    | "wall"
    | "pillar"
    | "vehicle"
    | "cone"
    | "barrier"
    | "cart"
    | "guardrail";
  heavy?: boolean;
};

export type MovingObstacleDefinition = {
  id: string;
  kind: "rickshaw" | "bus" | "van" | "wedding";
  path: Vec2[];
  speed: number;
  size: Vec2;
  color: string;
  loop?: "pingpong" | "loop";
};

export type LightingPreset = {
  sky: string;
  fog: string;
  ambient: string;
  key: string;
  keyIntensity: number;
};

export type LevelDefinition = {
  id: number;
  name: string;
  kicker: string;
  environment: EnvironmentKind;
  objective: string;
  specialRule: string;
  examinerStart: string;
  examinerSuccess: string;
  timeLimit: number;
  parTime: number;
  maxCollisions?: number;
  spawn: {
    position: Vec2;
    yaw: number;
  };
  checkpoints: CheckpointDefinition[];
  parkingZone: ParkingZoneDefinition;
  intermediateZone?: ParkingZoneDefinition;
  movingObstacles: MovingObstacleDefinition[];
  obstacles: ObstacleDefinition[];
  weather: Weather;
  wetGrip?: number;
  speedCap?: number;
  lighting: LightingPreset;
  scoring: {
    twoStar: number;
    threeStar: number;
  };
  bounds: {
    x: number;
    z: number;
  };
  roadPath?: Vec2[];
};

export type ParkingFeedback = {
  near: boolean;
  position: boolean;
  angle: boolean;
  stopped: boolean;
  checkpoints: boolean;
  reverse: boolean;
  progress: number;
  accuracy: number;
  intermediate: boolean;
};

export type LiveTelemetry = {
  speed: number;
  gear: Gear;
  timeRemaining: number;
  checkpoint: number;
  collisions: number;
  camera: CameraMode;
  parking: ParkingFeedback;
  message: string;
  collisionFlash: number;
};

export type LevelResult = {
  kind: ResultKind;
  reason?: string;
  score: number;
  stars: number;
  elapsed: number;
  collisions: number;
  accuracy: number;
};

export type SaveData = {
  version: 1;
  unlockedLevel: number;
  bestScores: Record<number, number>;
  stars: Record<number, number>;
  totalCollisions: number;
  settings: {
    muted: boolean;
    reducedMotion: boolean;
  };
};

export type SessionCallbacks = {
  onTelemetry: (telemetry: LiveTelemetry) => void;
  onSuccess: (result: LevelResult) => void;
  onFail: (result: LevelResult) => void;
};
