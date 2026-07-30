import { useFrame } from "@react-three/fiber";
import { CuboidCollider, RigidBody } from "@react-three/rapier";
import { useMemo, useRef, type MutableRefObject } from "react";
import * as THREE from "three";
import { groundHeight, sampleMovingObstacle } from "./math";
import type {
  LevelDefinition,
  MovingObstacleDefinition,
  ObstacleDefinition,
} from "./types";

type SedanProps = {
  speedRef: MutableRefObject<number>;
  steerRef: MutableRefObject<number>;
  brakeRef: MutableRefObject<boolean>;
  reverseRef: MutableRefObject<boolean>;
};

const darkGlass = new THREE.MeshStandardMaterial({
  color: "#15252c",
  roughness: 0.25,
  metalness: 0.25,
  transparent: true,
  opacity: 0.86,
});

function Wheel({
  position,
  front,
  speedRef,
  steerRef,
}: {
  position: [number, number, number];
  front?: boolean;
  speedRef: MutableRefObject<number>;
  steerRef: MutableRefObject<number>;
}) {
  const rollRef = useRef<THREE.Group>(null);
  const steerGroup = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (rollRef.current) {
      rollRef.current.rotation.x += (speedRef.current * delta) / 0.38;
    }
    if (front && steerGroup.current) {
      steerGroup.current.rotation.y = THREE.MathUtils.lerp(
        steerGroup.current.rotation.y,
        steerRef.current * 0.48,
        1 - Math.exp(-delta * 12),
      );
    }
  });
  return (
    <group ref={steerGroup} position={position}>
      <group ref={rollRef}>
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.4, 0.4, 0.26, 14]} />
          <meshStandardMaterial color="#111719" roughness={0.92} />
        </mesh>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.22, 0.22, 0.275, 10]} />
          <meshStandardMaterial color="#a6afb1" metalness={0.65} roughness={0.35} />
        </mesh>
      </group>
    </group>
  );
}

export function PlayerSedan({ speedRef, steerRef, brakeRef, reverseRef }: SedanProps) {
  const brakeMaterial = useRef<THREE.MeshStandardMaterial>(null);
  const reverseMaterial = useRef<THREE.MeshStandardMaterial>(null);
  useFrame(() => {
    if (brakeMaterial.current) {
      brakeMaterial.current.emissiveIntensity = brakeRef.current ? 4 : 0.8;
    }
    if (reverseMaterial.current) {
      reverseMaterial.current.emissiveIntensity = reverseRef.current ? 4 : 0.25;
    }
  });

  return (
    <group>
      <mesh position={[0, 0.52, 0]} castShadow>
        <boxGeometry args={[1.88, 0.55, 4.15]} />
        <meshStandardMaterial color="#f0a629" metalness={0.35} roughness={0.34} />
      </mesh>
      <mesh position={[0, 0.86, -0.12]} castShadow>
        <boxGeometry args={[1.72, 0.28, 3.42]} />
        <meshStandardMaterial color="#e89820" metalness={0.32} roughness={0.3} />
      </mesh>
      <mesh position={[0, 1.23, -0.25]} castShadow>
        <boxGeometry args={[1.5, 0.62, 2.05]} />
        <primitive object={darkGlass} attach="material" />
      </mesh>
      <mesh position={[0, 1.55, -0.32]} castShadow>
        <boxGeometry args={[1.25, 0.14, 1.55]} />
        <meshStandardMaterial color="#e79a26" metalness={0.3} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.54, 2.12]}>
        <boxGeometry args={[1.7, 0.22, 0.12]} />
        <meshStandardMaterial color="#28343a" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.54, -2.12]}>
        <boxGeometry args={[1.7, 0.22, 0.12]} />
        <meshStandardMaterial color="#27343a" roughness={0.6} />
      </mesh>
      {[-0.62, 0.62].map((x) => (
        <mesh key={`head-${x}`} position={[x, 0.72, 2.1]}>
          <boxGeometry args={[0.42, 0.18, 0.08]} />
          <meshStandardMaterial
            color="#fff5ce"
            emissive="#fff0ad"
            emissiveIntensity={1.4}
          />
        </mesh>
      ))}
      {[-0.62, 0.62].map((x) => (
        <mesh key={`brake-${x}`} position={[x, 0.72, -2.1]}>
          <boxGeometry args={[0.42, 0.18, 0.08]} />
          <meshStandardMaterial
            ref={x < 0 ? brakeMaterial : undefined}
            color="#e83c33"
            emissive="#f22c22"
            emissiveIntensity={0.8}
          />
        </mesh>
      ))}
      <mesh position={[0, 0.7, -2.115]}>
        <boxGeometry args={[0.34, 0.14, 0.04]} />
        <meshStandardMaterial
          ref={reverseMaterial}
          color="#dce8e6"
          emissive="#ffffff"
          emissiveIntensity={0.25}
        />
      </mesh>
      <mesh position={[0, 0.55, 2.19]}>
        <boxGeometry args={[0.68, 0.2, 0.035]} />
        <meshStandardMaterial color="#f5efe1" />
      </mesh>
      <mesh position={[-1.02, 1.13, 0.4]}>
        <boxGeometry args={[0.16, 0.13, 0.34]} />
        <meshStandardMaterial color="#efaa32" />
      </mesh>
      <mesh position={[1.02, 1.13, 0.4]}>
        <boxGeometry args={[0.16, 0.13, 0.34]} />
        <meshStandardMaterial color="#efaa32" />
      </mesh>
      <Wheel
        position={[-1, 0.43, 1.25]}
        front
        speedRef={speedRef}
        steerRef={steerRef}
      />
      <Wheel
        position={[1, 0.43, 1.25]}
        front
        speedRef={speedRef}
        steerRef={steerRef}
      />
      <Wheel position={[-1, 0.43, -1.28]} speedRef={speedRef} steerRef={steerRef} />
      <Wheel position={[1, 0.43, -1.28]} speedRef={speedRef} steerRef={steerRef} />
    </group>
  );
}

function VehicleVisual({
  color,
  kind,
}: {
  color: string;
  kind: "vehicle" | MovingObstacleDefinition["kind"];
}) {
  const length = kind === "bus" ? 6.6 : kind === "rickshaw" ? 2.8 : 4.35;
  const width = kind === "bus" ? 2.5 : kind === "rickshaw" ? 1.75 : 2.05;
  const height = kind === "bus" ? 2.5 : kind === "rickshaw" ? 1.8 : 1.42;
  return (
    <group>
      <mesh position={[0, height * 0.46, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, height * 0.72, length]} />
        <meshStandardMaterial color={color} roughness={0.52} metalness={0.12} />
      </mesh>
      <mesh position={[0, height * 0.9, kind === "vehicle" ? -0.15 : 0]} castShadow>
        <boxGeometry
          args={[
            width * 0.83,
            height * 0.42,
            kind === "rickshaw" ? length * 0.6 : length * 0.65,
          ]}
        />
        <meshStandardMaterial color="#25353c" roughness={0.3} metalness={0.2} />
      </mesh>
      {[-width * 0.48, width * 0.48].flatMap((x) =>
        [-length * 0.3, length * 0.3].map((z) => (
          <mesh key={`${x}-${z}`} position={[x, 0.38, z]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.34, 0.34, 0.18, 10]} />
            <meshStandardMaterial color="#111719" />
          </mesh>
        )),
      )}
      <mesh position={[0, 0.65, length / 2 + 0.02]}>
        <boxGeometry args={[width * 0.55, 0.16, 0.05]} />
        <meshStandardMaterial color="#fff1b0" emissive="#ffd675" emissiveIntensity={1.1} />
      </mesh>
    </group>
  );
}

function ConeVisual() {
  return (
    <group>
      <mesh position={[0, 0.09, 0]} receiveShadow>
        <boxGeometry args={[0.55, 0.18, 0.55]} />
        <meshStandardMaterial color="#e76524" />
      </mesh>
      <mesh position={[0, 0.48, 0]} castShadow>
        <coneGeometry args={[0.23, 0.75, 12]} />
        <meshStandardMaterial color="#ff7b2a" />
      </mesh>
      <mesh position={[0, 0.48, 0]}>
        <cylinderGeometry args={[0.18, 0.2, 0.11, 12]} />
        <meshStandardMaterial color="#f7efe4" />
      </mesh>
    </group>
  );
}

export function StaticObstacle({
  obstacle,
  levelId,
}: {
  obstacle: ObstacleDefinition;
  levelId: number;
}) {
  const height = obstacle.height ?? 1.4;
  const y = groundHeight(levelId, obstacle.position[0], obstacle.position[1]);
  const visual = (() => {
    if (obstacle.kind === "vehicle") {
      return <VehicleVisual color={obstacle.color ?? "#536770"} kind="vehicle" />;
    }
    if (obstacle.kind === "cone") return <ConeVisual />;
    if (obstacle.kind === "pillar") {
      return (
        <group>
          <mesh position={[0, height / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[obstacle.size[0], height, obstacle.size[1]]} />
            <meshStandardMaterial color={obstacle.color ?? "#6c777a"} roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.6, obstacle.size[1] / 2 + 0.01]}>
            <boxGeometry args={[obstacle.size[0] * 0.95, 0.34, 0.025]} />
            <meshStandardMaterial color="#e2b13f" />
          </mesh>
        </group>
      );
    }
    if (obstacle.kind === "barrier") {
      return (
        <group>
          <mesh position={[0, height * 0.55, 0]} castShadow>
            <boxGeometry args={[obstacle.size[0], 0.35, obstacle.size[1]]} />
            <meshStandardMaterial color={obstacle.color ?? "#d44b3e"} />
          </mesh>
          {[-obstacle.size[0] / 2 + 0.45, obstacle.size[0] / 2 - 0.45].map((x) => (
            <mesh key={x} position={[x, 0.45, 0]}>
              <boxGeometry args={[0.28, 0.9, 0.4]} />
              <meshStandardMaterial color="#f4eee0" />
            </mesh>
          ))}
        </group>
      );
    }
    return (
      <mesh position={[0, height / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[obstacle.size[0], height, obstacle.size[1]]} />
        <meshStandardMaterial
          color={obstacle.color ?? "#536166"}
          roughness={obstacle.kind === "wall" ? 0.88 : 0.68}
        />
      </mesh>
    );
  })();
  return (
    <RigidBody
      type="fixed"
      colliders={false}
      position={[obstacle.position[0], y, obstacle.position[1]]}
      rotation={[0, obstacle.yaw ?? 0, 0]}
      name={obstacle.id}
    >
      {visual}
      <CuboidCollider
        args={[obstacle.size[0] / 2, height / 2, obstacle.size[1] / 2]}
        position={[0, height / 2, 0]}
      />
    </RigidBody>
  );
}

export function MovingObstacle({
  definition,
  elapsedRef,
  paused,
  levelId,
}: {
  definition: MovingObstacleDefinition;
  elapsedRef: MutableRefObject<number>;
  paused: boolean;
  levelId: number;
}) {
  const body = useRef<import("@dimforge/rapier3d-compat").RigidBody>(null);
  useFrame(() => {
    if (!body.current) return;
    const sample = sampleMovingObstacle(definition, elapsedRef.current);
    const y = groundHeight(levelId, sample.position[0], sample.position[1]);
    body.current.setNextKinematicTranslation({
      x: sample.position[0],
      y,
      z: sample.position[1],
    });
    body.current.setNextKinematicRotation(
      new THREE.Quaternion().setFromEuler(new THREE.Euler(0, sample.yaw, 0)),
    );
    if (paused) {
      body.current.setLinvel({ x: 0, y: 0, z: 0 }, false);
    }
  });
  const initial = sampleMovingObstacle(definition, 0);
  return (
    <RigidBody
      ref={body}
      type="kinematicPosition"
      colliders={false}
      position={[initial.position[0], 0, initial.position[1]]}
      rotation={[0, initial.yaw, 0]}
      name={definition.id}
    >
      <VehicleVisual color={definition.color} kind={definition.kind} />
      <CuboidCollider
        args={[definition.size[0] / 2, 0.85, definition.size[1] / 2]}
        position={[0, 0.85, 0]}
      />
    </RigidBody>
  );
}

function RoadStrip({ from, to }: { from: [number, number]; to: [number, number] }) {
  const dx = to[0] - from[0];
  const dz = to[1] - from[1];
  const length = Math.hypot(dx, dz);
  const yaw = Math.atan2(dx, dz);
  return (
    <group
      position={[(from[0] + to[0]) / 2, 0.025, (from[1] + to[1]) / 2]}
      rotation={[0, yaw, 0]}
    >
      <mesh receiveShadow>
        <boxGeometry args={[12, 0.12, length + 1]} />
        <meshStandardMaterial color="#364043" roughness={0.93} />
      </mesh>
      <mesh position={[0, 0.071, 0]}>
        <boxGeometry args={[0.12, 0.015, length * 0.78]} />
        <meshStandardMaterial color="#d6c99c" />
      </mesh>
    </group>
  );
}

function Lamp({ x, z, warm = false }: { x: number; z: number; warm?: boolean }) {
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 2.4, 0]} castShadow>
        <cylinderGeometry args={[0.07, 0.1, 4.8, 8]} />
        <meshStandardMaterial color="#26383c" metalness={0.55} />
      </mesh>
      <mesh position={[0, 4.78, 0]}>
        <sphereGeometry args={[0.22, 10, 8]} />
        <meshStandardMaterial
          color={warm ? "#ffd08a" : "#d7f2ed"}
          emissive={warm ? "#ffaf4e" : "#b8e8de"}
          emissiveIntensity={3}
        />
      </mesh>
      <pointLight
        position={[0, 4.6, 0]}
        color={warm ? "#ffb565" : "#b9e4df"}
        intensity={warm ? 8 : 5}
        distance={11}
      />
    </group>
  );
}

function Tree({ x, z, scale = 1 }: { x: number; z: number; scale?: number }) {
  return (
    <group position={[x, 0, z]} scale={scale}>
      <mesh position={[0, 1, 0]} castShadow>
        <cylinderGeometry args={[0.17, 0.28, 2, 7]} />
        <meshStandardMaterial color="#5b4a39" />
      </mesh>
      <mesh position={[0, 2.8, 0]} castShadow>
        <coneGeometry args={[1.35, 3.2, 8]} />
        <meshStandardMaterial color="#4d6651" roughness={0.9} />
      </mesh>
    </group>
  );
}

function Rain() {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const values = new Float32Array(600 * 3);
    for (let i = 0; i < 600; i += 1) {
      values[i * 3] = (Math.random() - 0.5) * 70;
      values[i * 3 + 1] = Math.random() * 18;
      values[i * 3 + 2] = (Math.random() - 0.5) * 85;
    }
    return values;
  }, []);
  useFrame((_, delta) => {
    if (!ref.current) return;
    const attribute = ref.current.geometry.attributes.position;
    for (let i = 1; i < attribute.array.length; i += 3) {
      attribute.array[i] -= delta * 14;
      if (attribute.array[i] < 0) attribute.array[i] = 18;
    }
    attribute.needsUpdate = true;
  });
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#b9d9e5" size={0.065} transparent opacity={0.65} />
    </points>
  );
}

export function Environment({ level }: { level: LevelDefinition }) {
  const groundColor =
    level.environment === "concrete"
      ? level.weather === "rain"
        ? "#38454a"
        : "#5c6668"
      : level.environment === "hill"
        ? "#566956"
        : level.weather === "rain"
          ? "#26343a"
          : "#454849";
  const wet = level.weather === "rain";
  return (
    <group>
      <color attach="background" args={[level.lighting.sky]} />
      <fog
        attach="fog"
        args={[
          level.lighting.fog,
          level.environment === "hill" ? 18 : 38,
          level.environment === "hill" ? 70 : 105,
        ]}
      />
      <hemisphereLight
        intensity={level.environment === "hill" ? 1.55 : 1.15}
        color={level.lighting.ambient}
        groundColor="#182326"
      />
      <directionalLight
        position={[-18, 28, -12]}
        intensity={level.lighting.keyIntensity}
        color={level.lighting.key}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-42}
        shadow-camera-right={42}
        shadow-camera-top={42}
        shadow-camera-bottom={-42}
      />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.08, 0]} receiveShadow>
        <planeGeometry args={[level.bounds.x * 2.5, level.bounds.z * 2.5]} />
        <meshStandardMaterial
          color={groundColor}
          roughness={wet ? 0.3 : 0.92}
          metalness={wet ? 0.22 : 0.02}
        />
      </mesh>

      {level.environment === "concrete" &&
        Array.from({ length: 9 }, (_, i) => {
          const x = -24 + (i % 3) * 24;
          const z = -18 + Math.floor(i / 3) * 18;
          return (
            <mesh key={`bay-line-${i}`} position={[x, 0.015, z]}>
              <boxGeometry args={[0.08, 0.02, 7]} />
              <meshStandardMaterial color="#d9d2a2" />
            </mesh>
          );
        })}

      {level.environment === "urban" &&
        [-20, 20].map((x) => (
          <mesh key={`curb-${x}`} position={[x, 0.18, 0]} receiveShadow>
            <boxGeometry args={[3.6, 0.38, level.bounds.z * 2]} />
            <meshStandardMaterial color="#7c817e" roughness={0.9} />
          </mesh>
        ))}

      {level.environment === "urban" &&
        Array.from({ length: 7 }, (_, i) => (
          <mesh key={`lane-${i}`} position={[0, 0.01, -26 + i * 9]}>
            <boxGeometry args={[0.15, 0.025, 4.2]} />
            <meshStandardMaterial color="#d8c78d" />
          </mesh>
        ))}

      {level.roadPath?.slice(0, -1).map((point, index) => (
        <RoadStrip
          key={`road-${index}`}
          from={point}
          to={level.roadPath![index + 1]}
        />
      ))}

      {level.environment === "hill" &&
        [
          [-27, -23, 1.2],
          [25, -26, 1.3],
          [-25, -10, 1],
          [27, 1, 1.4],
          [-26, 17, 1.1],
          [27, 27, 1.25],
        ].map(([x, z, scale], index) => (
          <Tree key={`tree-${index}`} x={x} z={z} scale={scale} />
        ))}

      {level.environment === "urban" &&
        [
          [-16, -20],
          [16, -14],
          [-16, 4],
          [17, 17],
          [-16, 27],
        ].map(([x, z], index) => (
          <Lamp key={`lamp-${index}`} x={x} z={z} warm={level.id === 4 || level.id === 6} />
        ))}

      {level.id === 4 && (
        <group position={[11, 0, 26]}>
          <mesh position={[-4.2, 2.8, 0]}>
            <boxGeometry args={[0.35, 5.6, 0.35]} />
            <meshStandardMaterial color="#d79347" />
          </mesh>
          <mesh position={[4.2, 2.8, 0]}>
            <boxGeometry args={[0.35, 5.6, 0.35]} />
            <meshStandardMaterial color="#d79347" />
          </mesh>
          <mesh position={[0, 5.4, 0]}>
            <boxGeometry args={[8.7, 0.42, 0.42]} />
            <meshStandardMaterial color="#d79347" />
          </mesh>
          {Array.from({ length: 10 }, (_, i) => (
            <pointLight
              key={`festoon-${i}`}
              position={[-4 + i * 0.9, 5.2, 0]}
              color={i % 2 ? "#ffcf72" : "#ef6c7a"}
              intensity={3}
              distance={5}
            />
          ))}
        </group>
      )}

      {level.id === 5 && (
        <>
          <mesh position={[-8, 0.95, -6]} rotation={[-0.18, 0, 0]} receiveShadow>
            <boxGeometry args={[9.5, 0.3, 12.2]} />
            <meshStandardMaterial color="#46565b" roughness={0.34} metalness={0.18} />
          </mesh>
          <mesh position={[0, 2.05, 15]} receiveShadow>
            <boxGeometry args={[60, 0.3, 30]} />
            <meshStandardMaterial color="#3b494e" roughness={0.34} metalness={0.18} />
          </mesh>
        </>
      )}

      {level.id === 8 && (
        <>
          {[-13, 0, 13].map((x) => (
            <group key={`flyover-${x}`} position={[x, 0, -2]}>
              <mesh position={[0, 4, 0]} castShadow>
                <cylinderGeometry args={[1.2, 1.45, 8, 12]} />
                <meshStandardMaterial color="#4a565b" roughness={0.85} />
              </mesh>
            </group>
          ))}
          <mesh position={[0, 8.1, -2]} receiveShadow>
            <boxGeometry args={[68, 0.7, 8]} />
            <meshStandardMaterial color="#3c484d" roughness={0.9} />
          </mesh>
          <mesh position={[14, 0.9, 23.5]} rotation={[-0.18, 0, 0]} receiveShadow>
            <boxGeometry args={[9.5, 0.3, 11.2]} />
            <meshStandardMaterial color="#394a50" roughness={0.32} metalness={0.2} />
          </mesh>
          <mesh position={[14, 1.9, 34]} receiveShadow>
            <boxGeometry args={[34, 0.3, 12]} />
            <meshStandardMaterial color="#34464d" roughness={0.3} metalness={0.22} />
          </mesh>
        </>
      )}

      {wet &&
        [
          [-13, -15, 7, 2],
          [7, 3, 9, 2.6],
          [-3, 20, 8, 2],
        ].map(([x, z, width, depth], index) => (
          <mesh
            key={`puddle-${index}`}
            position={[x, 0.018, z]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <planeGeometry args={[width, depth]} />
            <meshStandardMaterial
              color="#5c8494"
              transparent
              opacity={0.38}
              roughness={0.08}
              metalness={0.25}
            />
          </mesh>
        ))}
      {wet && <Rain />}
    </group>
  );
}
