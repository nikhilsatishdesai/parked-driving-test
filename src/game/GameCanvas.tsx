import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Physics, RigidBody, CuboidCollider, type RapierRigidBody } from "@react-three/rapier";
import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
} from "react";
import * as THREE from "three";
import { gameAudio } from "./audio";
import {
  CAR_HALF_LENGTH,
  CAR_HALF_WIDTH,
  carIntersectsObstacle,
  clamp,
  distance2D,
  groundHeight,
  moveTowards,
  nearestPointDistance,
  normalizeAngle,
  sampleMovingObstacle,
} from "./math";
import { CheckpointMarkers, ParkingMarker } from "./Markers";
import {
  Environment,
  MovingObstacle,
  PlayerSedan,
  StaticObstacle,
} from "./SceneObjects";
import type {
  CameraMode,
  Gear,
  LevelDefinition,
  LevelResult,
  LiveTelemetry,
  ObstacleDefinition,
  ParkingFeedback,
  ParkingZoneDefinition,
} from "./types";

type GameCanvasProps = {
  level: LevelDefinition;
  paused: boolean;
  reducedMotion: boolean;
  onTelemetry: (telemetry: LiveTelemetry) => void;
  onSuccess: (result: LevelResult) => void;
  onFail: (result: LevelResult) => void;
  onPause: () => void;
  onRestart: () => void;
};

type Pose = {
  x: number;
  y: number;
  z: number;
  yaw: number;
};

type Keys = {
  forward: boolean;
  reverse: boolean;
  left: boolean;
  right: boolean;
  brake: boolean;
};

type MarkerState = {
  checkpoint: number;
  parking: ParkingFeedback;
  intermediateComplete: boolean;
};

const emptyParking: ParkingFeedback = {
  near: false,
  position: false,
  angle: false,
  stopped: false,
  checkpoints: false,
  reverse: true,
  progress: 0,
  accuracy: 0,
  intermediate: false,
};

function evaluateParking(
  zone: ParkingZoneDefinition,
  x: number,
  z: number,
  yaw: number,
  speed: number,
  checkpoints: boolean,
  reverseEntry: boolean,
  progress: number,
  intermediate: boolean,
): ParkingFeedback {
  const dx = x - zone.position[0];
  const dz = z - zone.position[1];
  const cos = Math.cos(zone.yaw);
  const sin = Math.sin(zone.yaw);
  const localX = cos * dx - sin * dz;
  const localZ = sin * dx + cos * dz;
  const yawError = Math.abs(normalizeAngle(yaw - zone.yaw));
  const projectedHalfWidth =
    Math.abs(Math.cos(yawError)) * CAR_HALF_WIDTH +
    Math.abs(Math.sin(yawError)) * CAR_HALF_LENGTH;
  const projectedHalfLength =
    Math.abs(Math.sin(yawError)) * CAR_HALF_WIDTH +
    Math.abs(Math.cos(yawError)) * CAR_HALF_LENGTH;
  const near =
    Math.abs(localX) < zone.width / 2 + 2.6 &&
    Math.abs(localZ) < zone.length / 2 + 3.5;
  const position =
    Math.abs(localX) + projectedHalfWidth <= zone.width / 2 + 0.16 &&
    Math.abs(localZ) + projectedHalfLength <= zone.length / 2 + 0.16;
  const angle = yawError <= THREE.MathUtils.degToRad(12);
  const stopped = Math.abs(speed) < 0.18;
  const reverse = !zone.reverseRequired || reverseEntry;
  const positionError = Math.hypot(
    localX / Math.max(0.1, zone.width / 2),
    localZ / Math.max(0.1, zone.length / 2),
  );
  const positionAccuracy = clamp(1 - positionError * 0.68, 0, 1);
  const angleAccuracy = clamp(1 - yawError / THREE.MathUtils.degToRad(35), 0, 1);
  const stabilityAccuracy = stopped ? 1 : clamp(1 - Math.abs(speed) / 3, 0, 1);
  return {
    near,
    position,
    angle,
    stopped,
    checkpoints,
    reverse,
    progress,
    accuracy: Math.round(
      (positionAccuracy * 0.5 + angleAccuracy * 0.35 + stabilityAccuracy * 0.15) *
        100,
    ),
    intermediate,
  };
}

function scoreResult(
  level: LevelDefinition,
  elapsed: number,
  collisions: number,
  accuracy: number,
  collisionPenalty: number,
): LevelResult {
  let score =
    1000 -
    Math.round((elapsed / level.timeLimit) * 250) -
    collisionPenalty;
  if (collisions === 0) score += 150;
  if (elapsed <= level.parTime) score += 100;
  if (accuracy >= 95) score += 100;
  if (collisions === 0 && elapsed <= level.parTime) score += 50;
  score = clamp(Math.round(score), 0, 1500);
  const stars =
    score >= level.scoring.threeStar ? 3 : score >= level.scoring.twoStar ? 2 : 1;
  return {
    kind: "success",
    score,
    stars,
    elapsed,
    collisions,
    accuracy,
  };
}

function useDrivingKeys({
  paused,
  onPause,
  onRestart,
  onCycleCamera,
}: {
  paused: boolean;
  onPause: () => void;
  onRestart: () => void;
  onCycleCamera: () => void;
}) {
  const keys = useRef<Keys>({
    forward: false,
    reverse: false,
    left: false,
    right: false,
    brake: false,
  });

  useEffect(() => {
    const updateKey = (event: KeyboardEvent, down: boolean) => {
      const code = event.code;
      if (
        [
          "KeyW",
          "KeyA",
          "KeyS",
          "KeyD",
          "ArrowUp",
          "ArrowDown",
          "ArrowLeft",
          "ArrowRight",
          "Space",
        ].includes(code)
      ) {
        event.preventDefault();
      }
      if (code === "KeyW" || code === "ArrowUp") keys.current.forward = down;
      if (code === "KeyS" || code === "ArrowDown") keys.current.reverse = down;
      if (code === "KeyA" || code === "ArrowLeft") keys.current.left = down;
      if (code === "KeyD" || code === "ArrowRight") keys.current.right = down;
      if (code === "Space") keys.current.brake = down;
      if (down && !event.repeat && code === "KeyC") onCycleCamera();
      if (down && !event.repeat && code === "KeyR") onRestart();
      if (down && !event.repeat && code === "Escape") onPause();
      if (down) gameAudio.resume();
    };
    const onKeyDown = (event: KeyboardEvent) => updateKey(event, true);
    const onKeyUp = (event: KeyboardEvent) => updateKey(event, false);
    const clear = () => {
      keys.current = {
        forward: false,
        reverse: false,
        left: false,
        right: false,
        brake: false,
      };
      if (!paused) onPause();
    };
    window.addEventListener("keydown", onKeyDown, { passive: false });
    window.addEventListener("keyup", onKeyUp, { passive: false });
    window.addEventListener("blur", clear);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", clear);
    };
  }, [onCycleCamera, onPause, onRestart, paused]);

  return keys;
}

function CameraRig({
  poseRef,
  mode,
  collisionFlashRef,
  reducedMotion,
}: {
  poseRef: MutableRefObject<Pose>;
  mode: CameraMode;
  collisionFlashRef: MutableRefObject<number>;
  reducedMotion: boolean;
}) {
  const { camera } = useThree();
  const initialized = useRef(false);
  const lookTarget = useMemo(() => new THREE.Vector3(), []);
  const desired = useMemo(() => new THREE.Vector3(), []);
  const target = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ clock }, delta) => {
    const pose = poseRef.current;
    const forward = new THREE.Vector3(Math.sin(pose.yaw), 0, Math.cos(pose.yaw));
    if (mode === "CHASE") {
      desired.set(pose.x, pose.y + 4.2, pose.z).addScaledVector(forward, -9.2);
      target.set(pose.x, pose.y + 1.05, pose.z).addScaledVector(forward, 3.2);
    } else if (mode === "CLOSE") {
      desired.set(pose.x, pose.y + 2.45, pose.z).addScaledVector(forward, -5.8);
      target.set(pose.x, pose.y + 0.95, pose.z).addScaledVector(forward, 3.8);
    } else {
      desired.set(pose.x, pose.y + 20, pose.z).addScaledVector(forward, -5.2);
      target.set(pose.x, pose.y, pose.z).addScaledVector(forward, 2.4);
    }
    if (!reducedMotion && collisionFlashRef.current > 0) {
      const shake = collisionFlashRef.current * 0.16;
      desired.x += Math.sin(clock.elapsedTime * 68) * shake;
      desired.y += Math.cos(clock.elapsedTime * 59) * shake * 0.5;
    }
    if (!initialized.current) {
      camera.position.copy(desired);
      initialized.current = true;
    } else {
      camera.position.lerp(desired, 1 - Math.exp(-delta * (mode === "OVERHEAD" ? 4.5 : 6.8)));
    }
    lookTarget.lerp(target, 1 - Math.exp(-delta * 8));
    camera.lookAt(lookTarget);
  });
  return null;
}

function VehicleRuntime({
  level,
  paused,
  keysRef,
  cameraMode,
  poseRef,
  elapsedRef,
  collisionFlashRef,
  onTelemetry,
  onMarkerState,
  onSuccess,
  onFail,
}: {
  level: LevelDefinition;
  paused: boolean;
  keysRef: MutableRefObject<Keys>;
  cameraMode: CameraMode;
  poseRef: MutableRefObject<Pose>;
  elapsedRef: MutableRefObject<number>;
  collisionFlashRef: MutableRefObject<number>;
  onTelemetry: (telemetry: LiveTelemetry) => void;
  onMarkerState: (state: MarkerState) => void;
  onSuccess: (result: LevelResult) => void;
  onFail: (result: LevelResult) => void;
}) {
  const body = useRef<RapierRigidBody>(null);
  const speedRef = useRef(0);
  const steerRef = useRef(0);
  const brakeRef = useRef(false);
  const reverseRef = useRef(false);
  const collisionCooldown = useRef(0);
  const collisions = useRef(0);
  const collisionPenalty = useRef(0);
  const checkpoint = useRef(0);
  const hold = useRef(0);
  const intermediateHold = useRef(0);
  const intermediateComplete = useRef(false);
  const reverseEntry = useRef(false);
  const completed = useRef(false);
  const lastTelemetry = useRef(0);
  const message = useRef(level.examinerStart);
  const messageUntil = useRef(4.5);
  const validHoldWasActive = useRef(false);
  const currentFeedback = useRef<ParkingFeedback>(emptyParking);
  const position = useRef({
    x: level.spawn.position[0],
    z: level.spawn.position[1],
    yaw: level.spawn.yaw,
  });

  const setMessage = useCallback((text: string, duration = 2.2) => {
    message.current = text;
    messageUntil.current = elapsedRef.current + duration;
  }, [elapsedRef]);

  const fail = useCallback(
    (reason: string) => {
      if (completed.current) return;
      completed.current = true;
      speedRef.current = 0;
      gameAudio.stopEngine();
      gameAudio.failure();
      onFail({
        kind: "failed",
        reason,
        score: 0,
        stars: 0,
        elapsed: elapsedRef.current,
        collisions: collisions.current,
        accuracy: currentFeedback.current.accuracy,
      });
    },
    [elapsedRef, onFail],
  );

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    if (completed.current) return;
    if (paused) {
      gameAudio.stopEngine();
      return;
    }

    elapsedRef.current += delta;
    collisionCooldown.current = Math.max(0, collisionCooldown.current - delta);
    collisionFlashRef.current = Math.max(0, collisionFlashRef.current - delta * 3.6);
    const remaining = Math.max(0, level.timeLimit - elapsedRef.current);
    if (remaining <= 0) {
      fail("Time expired.");
      return;
    }

    const keys = keysRef.current;
    const grip = level.wetGrip ?? 1;
    const maxForward = level.speedCap ?? 9.2;
    const maxReverse = 4.2;
    let speed = speedRef.current;
    if (keys.brake) {
      speed = moveTowards(speed, 0, 16 * grip * delta);
    } else if (keys.forward) {
      speed =
        speed < 0
          ? moveTowards(speed, 0, 11 * grip * delta)
          : Math.min(maxForward, speed + 6.2 * delta);
    } else if (keys.reverse) {
      speed =
        speed > 0
          ? moveTowards(speed, 0, 10.5 * grip * delta)
          : Math.max(-maxReverse, speed - 5.1 * delta);
    } else {
      speed = moveTowards(speed, 0, 2.45 * grip * delta);
    }

    const desiredSteer = (keys.left ? 1 : 0) + (keys.right ? -1 : 0);
    steerRef.current = moveTowards(steerRef.current, desiredSteer, delta * 3.2);
    const speedRatio = clamp(Math.abs(speed) / maxForward, 0, 1);
    const steeringAtSpeed = 1.95 * (1 - speedRatio * 0.46);
    const movementFactor = clamp(Math.abs(speed) / 0.85, 0, 1);
    if (Math.abs(speed) > 0.02) {
      position.current.yaw = normalizeAngle(
        position.current.yaw +
          steerRef.current *
            steeringAtSpeed *
            movementFactor *
            Math.sign(speed) *
            delta,
      );
    }

    const nextX = position.current.x + Math.sin(position.current.yaw) * speed * delta;
    const nextZ = position.current.z + Math.cos(position.current.yaw) * speed * delta;

    if (
      Math.abs(nextX) > level.bounds.x - 0.8 ||
      Math.abs(nextZ) > level.bounds.z - 0.8
    ) {
      fail(level.id === 7 ? "The car left the hill road." : "Vehicle left the test area.");
      return;
    }
    if (
      level.roadPath &&
      nearestPointDistance([nextX, nextZ], level.roadPath) > 8.4
    ) {
      fail("The car left the hill road.");
      return;
    }

    let hitObstacle: ObstacleDefinition | null = null;
    for (const obstacle of level.obstacles) {
      if (
        carIntersectsObstacle(nextX, nextZ, position.current.yaw, obstacle)
      ) {
        hitObstacle = obstacle;
        break;
      }
    }
    if (!hitObstacle) {
      for (const moving of level.movingObstacles) {
        const sample = sampleMovingObstacle(moving, elapsedRef.current);
        const obstacle: ObstacleDefinition = {
          id: moving.id,
          kind: "vehicle",
          position: sample.position,
          size: moving.size,
          yaw: sample.yaw,
          heavy: true,
        };
        if (carIntersectsObstacle(nextX, nextZ, position.current.yaw, obstacle)) {
          hitObstacle = obstacle;
          break;
        }
      }
    }

    if (hitObstacle) {
      const impactSpeed = Math.abs(speed);
      speed *= -0.1;
      if (collisionCooldown.current <= 0 && impactSpeed > 0.3) {
        collisionCooldown.current = 0.72;
        collisions.current += 1;
        const heavy = impactSpeed > 5.2 || Boolean(hitObstacle.heavy);
        const medium = impactSpeed > 2.3;
        collisionPenalty.current += heavy ? 120 : medium ? 70 : 35;
        collisionFlashRef.current = 1;
        gameAudio.collision(heavy);
        setMessage(
          heavy
            ? "That sounded expensive. Control the car."
            : "Contact. The examiner noticed.",
        );
        if (level.maxCollisions && collisions.current >= level.maxCollisions) {
          fail("Collision limit exceeded.");
          return;
        }
      }
    } else {
      position.current.x = nextX;
      position.current.z = nextZ;
    }

    speedRef.current = speed;
    brakeRef.current =
      keys.brake || (keys.reverse && speed > 0.05) || (keys.forward && speed < -0.05);
    reverseRef.current = speed < -0.08;
    gameAudio.setEngine(speed, speed < -0.15);

    const y = groundHeight(level.id, position.current.x, position.current.z);
    poseRef.current = {
      x: position.current.x,
      y,
      z: position.current.z,
      yaw: position.current.yaw,
    };
    if (body.current) {
      body.current.setNextKinematicTranslation({
        x: position.current.x,
        y,
        z: position.current.z,
      });
      body.current.setNextKinematicRotation(
        new THREE.Quaternion().setFromEuler(
          new THREE.Euler(0, position.current.yaw, 0),
        ),
      );
    }

    const activeCheckpoint = level.checkpoints[checkpoint.current];
    if (
      activeCheckpoint &&
      (!activeCheckpoint.requiresIntermediate || intermediateComplete.current) &&
      distance2D(
        [position.current.x, position.current.z],
        activeCheckpoint.position,
      ) <= activeCheckpoint.radius
    ) {
      checkpoint.current += 1;
      gameAudio.checkpoint();
      setMessage(
        checkpoint.current === level.checkpoints.length
          ? "Route clear. Take the marked bay."
          : `${activeCheckpoint.label} cleared.`,
        2.4,
      );
    }

    let intermediateFeedback: ParkingFeedback | null = null;
    if (level.intermediateZone && !intermediateComplete.current) {
      const intermediateReady = checkpoint.current >= 2;
      intermediateFeedback = evaluateParking(
        level.intermediateZone,
        position.current.x,
        position.current.z,
        position.current.yaw,
        speed,
        intermediateReady,
        true,
        intermediateHold.current,
        true,
      );
      const valid =
        intermediateReady &&
        intermediateFeedback.position &&
        intermediateFeedback.angle &&
        intermediateFeedback.stopped;
      intermediateHold.current = valid
        ? Math.min(1, intermediateHold.current + delta / 1)
        : 0;
      intermediateFeedback.progress = intermediateHold.current;
      if (intermediateHold.current >= 1) {
        intermediateComplete.current = true;
        intermediateHold.current = 0;
        gameAudio.checkpoint();
        setMessage("Parallel checkpoint locked. Exit and take the ramp.", 3);
      }
    }

    const distanceToFinal = distance2D(
      [position.current.x, position.current.z],
      level.parkingZone.position,
    );
    if (distanceToFinal > 12) reverseEntry.current = false;
    if (distanceToFinal < 10 && speed < -0.22) reverseEntry.current = true;
    const allCheckpoints = checkpoint.current >= level.checkpoints.length;
    let feedback = evaluateParking(
      level.parkingZone,
      position.current.x,
      position.current.z,
      position.current.yaw,
      speed,
      allCheckpoints && (!level.intermediateZone || intermediateComplete.current),
      reverseEntry.current,
      hold.current,
      false,
    );
    const valid =
      feedback.position &&
      feedback.angle &&
      feedback.stopped &&
      feedback.checkpoints &&
      feedback.reverse;
    if (valid) {
      hold.current = Math.min(1, hold.current + delta / 1.5);
      if (!validHoldWasActive.current) {
        gameAudio.parking();
        setMessage("Position valid. Hold.");
        validHoldWasActive.current = true;
      }
    } else {
      hold.current = 0;
      validHoldWasActive.current = false;
      if (feedback.near && elapsedRef.current > messageUntil.current) {
        if (!feedback.checkpoints) setMessage("Complete the route first.", 1.2);
        else if (!feedback.position) setMessage("Position: bring the whole car inside.", 1.2);
        else if (!feedback.angle) setMessage("Angle: align with the bright end marker.", 1.2);
        else if (!feedback.reverse) setMessage("Reverse entry required.", 1.2);
        else if (!feedback.stopped) setMessage("Stop completely.", 1.2);
      }
    }
    feedback = { ...feedback, progress: hold.current };
    currentFeedback.current =
      intermediateFeedback?.near && !intermediateComplete.current
        ? intermediateFeedback
        : feedback;

    if (hold.current >= 1) {
      completed.current = true;
      speedRef.current = 0;
      gameAudio.stopEngine();
      gameAudio.success();
      const result = scoreResult(
        level,
        elapsedRef.current,
        collisions.current,
        feedback.accuracy,
        collisionPenalty.current,
      );
      onSuccess(result);
      return;
    }

    if (elapsedRef.current - lastTelemetry.current >= 0.075) {
      lastTelemetry.current = elapsedRef.current;
      const gear: Gear =
        speed > 0.08 || keys.forward
          ? "D"
          : speed < -0.08 || keys.reverse
            ? "R"
            : "N";
      const activeFeedback =
        intermediateFeedback?.near && !intermediateComplete.current
          ? intermediateFeedback
          : feedback;
      const currentMessage =
        elapsedRef.current <= messageUntil.current ? message.current : "";
      const telemetry: LiveTelemetry = {
        speed,
        gear,
        timeRemaining: remaining,
        checkpoint: checkpoint.current,
        collisions: collisions.current,
        camera: cameraMode,
        parking: activeFeedback,
        message: currentMessage,
        collisionFlash: collisionFlashRef.current,
      };
      onTelemetry(telemetry);
      onMarkerState({
        checkpoint: checkpoint.current,
        parking: feedback,
        intermediateComplete: intermediateComplete.current,
      });
    }
  });

  return (
    <RigidBody
      ref={body}
      type="kinematicPosition"
      colliders={false}
      canSleep={false}
      position={[
        level.spawn.position[0],
        groundHeight(level.id, level.spawn.position[0], level.spawn.position[1]),
        level.spawn.position[1],
      ]}
      rotation={[0, level.spawn.yaw, 0]}
      name="player-car"
    >
      <PlayerSedan
        speedRef={speedRef}
        steerRef={steerRef}
        brakeRef={brakeRef}
        reverseRef={reverseRef}
      />
      <CuboidCollider args={[CAR_HALF_WIDTH, 0.72, CAR_HALF_LENGTH]} position={[0, 0.76, 0]} />
    </RigidBody>
  );
}

function GameWorld({
  level,
  paused,
  reducedMotion,
  onTelemetry,
  onSuccess,
  onFail,
  onPause,
  onRestart,
}: GameCanvasProps) {
  const [cameraMode, setCameraMode] = useState<CameraMode>("CHASE");
  const [markerState, setMarkerState] = useState<MarkerState>({
    checkpoint: 0,
    parking: emptyParking,
    intermediateComplete: false,
  });
  const poseRef = useRef<Pose>({
    x: level.spawn.position[0],
    y: groundHeight(level.id, level.spawn.position[0], level.spawn.position[1]),
    z: level.spawn.position[1],
    yaw: level.spawn.yaw,
  });
  const elapsedRef = useRef(0);
  const collisionFlashRef = useRef(0);
  const cycleCamera = useCallback(() => {
    setCameraMode((current) =>
      current === "CHASE" ? "CLOSE" : current === "CLOSE" ? "OVERHEAD" : "CHASE",
    );
    gameAudio.click();
  }, []);
  const keysRef = useDrivingKeys({
    paused,
    onPause,
    onRestart,
    onCycleCamera: cycleCamera,
  });
  const handleMarkerState = useCallback((state: MarkerState) => {
    setMarkerState(state);
  }, []);

  return (
    <>
      <Environment level={level} />
      <Physics gravity={[0, -30, 0]} paused={paused}>
        {level.obstacles.map((obstacle) => (
          <StaticObstacle key={obstacle.id} obstacle={obstacle} levelId={level.id} />
        ))}
        {level.movingObstacles.map((obstacle) => (
          <MovingObstacle
            key={obstacle.id}
            definition={obstacle}
            elapsedRef={elapsedRef}
            paused={paused}
            levelId={level.id}
          />
        ))}
        <VehicleRuntime
          level={level}
          paused={paused}
          keysRef={keysRef}
          cameraMode={cameraMode}
          poseRef={poseRef}
          elapsedRef={elapsedRef}
          collisionFlashRef={collisionFlashRef}
          onTelemetry={onTelemetry}
          onMarkerState={handleMarkerState}
          onSuccess={onSuccess}
          onFail={onFail}
        />
      </Physics>
      <CheckpointMarkers
        checkpoints={level.checkpoints}
        current={markerState.checkpoint}
        intermediateComplete={markerState.intermediateComplete}
        levelId={level.id}
      />
      {level.intermediateZone && (
        <ParkingMarker
          zone={level.intermediateZone}
          levelId={level.id}
          feedback={
            markerState.intermediateComplete
              ? null
              : markerState.parking.intermediate
                ? markerState.parking
                : null
          }
          active={!markerState.intermediateComplete && markerState.checkpoint >= 2}
          intermediate
        />
      )}
      <ParkingMarker
        zone={level.parkingZone}
        levelId={level.id}
        feedback={markerState.parking.intermediate ? null : markerState.parking}
        active={
          markerState.checkpoint >= level.checkpoints.length &&
          (!level.intermediateZone || markerState.intermediateComplete)
        }
      />
      <CameraRig
        poseRef={poseRef}
        mode={cameraMode}
        collisionFlashRef={collisionFlashRef}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default function GameCanvas(props: GameCanvasProps) {
  return (
    <div className="game-canvas" aria-hidden="true">
      <Canvas
        shadows="basic"
        dpr={[1, 1.6]}
        camera={{ fov: 48, near: 0.1, far: 180 }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
      >
        <Suspense fallback={null}>
          <GameWorld {...props} />
        </Suspense>
      </Canvas>
    </div>
  );
}
