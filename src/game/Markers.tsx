import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import { groundHeight } from "./math";
import type {
  CheckpointDefinition,
  ParkingFeedback,
  ParkingZoneDefinition,
} from "./types";

function markerColor(feedback: ParkingFeedback | null, active: boolean) {
  if (!active) return "#4e6569";
  if (!feedback?.near) return "#f2b43c";
  if (feedback.position && feedback.angle && feedback.stopped) return "#4fe199";
  if (feedback.position || feedback.angle) return "#51b4de";
  return "#ef8b42";
}

export function ParkingMarker({
  zone,
  levelId,
  feedback,
  active,
  intermediate = false,
}: {
  zone: ParkingZoneDefinition;
  levelId: number;
  feedback: ParkingFeedback | null;
  active: boolean;
  intermediate?: boolean;
}) {
  const pulseRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!pulseRef.current) return;
    const pulse = active ? 1 + Math.sin(clock.elapsedTime * 3) * 0.035 : 1;
    pulseRef.current.scale.setScalar(pulse);
  });
  const color = markerColor(feedback, active);
  const y = groundHeight(levelId, zone.position[0], zone.position[1]) + 0.045;
  const border = 0.13;
  return (
    <group
      ref={pulseRef}
      position={[zone.position[0], y, zone.position[1]]}
      rotation={[0, zone.yaw, 0]}
    >
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[zone.width, zone.length]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={active ? 0.38 : 0.04}
          transparent
          opacity={active ? 0.14 : 0.05}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[0, 0.025, zone.length / 2]}>
        <boxGeometry args={[zone.width, 0.07, border]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={2} />
      </mesh>
      <mesh position={[0, 0.025, -zone.length / 2]}>
        <boxGeometry args={[zone.width, 0.07, border]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.1} />
      </mesh>
      <mesh position={[zone.width / 2, 0.025, 0]}>
        <boxGeometry args={[border, 0.07, zone.length]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.4} />
      </mesh>
      <mesh position={[-zone.width / 2, 0.025, 0]}>
        <boxGeometry args={[border, 0.07, zone.length]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.4} />
      </mesh>
      <mesh position={[0, 0.04, zone.length * 0.27]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[intermediate ? 0.55 : 0.7, 3]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={2}
          transparent
          opacity={active ? 0.9 : 0.25}
        />
      </mesh>
      {feedback && feedback.progress > 0 && (
        <mesh position={[0, 0.07, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry
            args={[
              Math.min(zone.width, zone.length) * 0.17,
              Math.min(zone.width, zone.length) * 0.22,
              36,
              1,
              0,
              Math.PI * 2 * feedback.progress,
            ]}
          />
          <meshBasicMaterial color="#b8ffe1" side={THREE.DoubleSide} />
        </mesh>
      )}
    </group>
  );
}

function CheckpointGate({
  checkpoint,
  index,
  state,
  levelId,
}: {
  checkpoint: CheckpointDefinition;
  index: number;
  state: "done" | "active" | "waiting";
  levelId: number;
}) {
  const group = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!group.current || state !== "active") return;
    group.current.position.y =
      groundHeight(levelId, checkpoint.position[0], checkpoint.position[1]) +
      Math.sin(clock.elapsedTime * 2.3 + index) * 0.12;
  });
  if (state === "done") return null;
  const color = state === "active" ? "#f4b83f" : "#607276";
  const opacity = state === "active" ? 0.9 : 0.25;
  const y = groundHeight(levelId, checkpoint.position[0], checkpoint.position[1]);
  return (
    <group
      ref={group}
      position={[checkpoint.position[0], y, checkpoint.position[1]]}
      rotation={[0, checkpoint.yaw ?? 0, 0]}
    >
      {[-checkpoint.radius, checkpoint.radius].map((x) => (
        <mesh key={x} position={[x, 1.7, 0]}>
          <boxGeometry args={[0.15, 3.4, 0.15]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={state === "active" ? 1.8 : 0.2}
            transparent
            opacity={opacity}
          />
        </mesh>
      ))}
      <mesh position={[0, 3.35, 0]}>
        <boxGeometry args={[checkpoint.radius * 2, 0.15, 0.15]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={state === "active" ? 2.1 : 0.2}
          transparent
          opacity={opacity}
        />
      </mesh>
      <pointLight
        position={[0, 3, 0]}
        color={color}
        intensity={state === "active" ? 5 : 0}
        distance={7}
      />
    </group>
  );
}

export function CheckpointMarkers({
  checkpoints,
  current,
  intermediateComplete,
  levelId,
}: {
  checkpoints: CheckpointDefinition[];
  current: number;
  intermediateComplete: boolean;
  levelId: number;
}) {
  return checkpoints.map((checkpoint, index) => {
    const waiting = checkpoint.requiresIntermediate && !intermediateComplete;
    return (
      <CheckpointGate
        key={`${index}-${checkpoint.label}`}
        checkpoint={checkpoint}
        index={index}
        levelId={levelId}
        state={index < current ? "done" : index === current && !waiting ? "active" : "waiting"}
      />
    );
  });
}
