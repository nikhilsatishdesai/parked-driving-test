import type { MovingObstacleDefinition, ObstacleDefinition, Vec2 } from "./types";

export const CAR_HALF_WIDTH = 0.92;
export const CAR_HALF_LENGTH = 2.05;

export function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

export function moveTowards(current: number, target: number, maxDelta: number) {
  if (Math.abs(target - current) <= maxDelta) return target;
  return current + Math.sign(target - current) * maxDelta;
}

export function normalizeAngle(value: number) {
  let angle = value;
  while (angle > Math.PI) angle -= Math.PI * 2;
  while (angle < -Math.PI) angle += Math.PI * 2;
  return angle;
}

export function distance2D(a: Vec2, b: Vec2) {
  return Math.hypot(a[0] - b[0], a[1] - b[1]);
}

export function nearestPointDistance(point: Vec2, path: Vec2[]) {
  let best = Number.POSITIVE_INFINITY;
  for (let i = 0; i < path.length - 1; i += 1) {
    const a = path[i];
    const b = path[i + 1];
    const dx = b[0] - a[0];
    const dz = b[1] - a[1];
    const lengthSq = dx * dx + dz * dz;
    const t = lengthSq
      ? clamp(((point[0] - a[0]) * dx + (point[1] - a[1]) * dz) / lengthSq, 0, 1)
      : 0;
    const nearest: Vec2 = [a[0] + dx * t, a[1] + dz * t];
    best = Math.min(best, distance2D(point, nearest));
  }
  return best;
}

function projectionRadius(
  axisX: number,
  axisZ: number,
  halfX: number,
  halfZ: number,
  yaw: number,
) {
  const rightX = Math.cos(yaw);
  const rightZ = -Math.sin(yaw);
  const forwardX = Math.sin(yaw);
  const forwardZ = Math.cos(yaw);
  return (
    halfX * Math.abs(axisX * rightX + axisZ * rightZ) +
    halfZ * Math.abs(axisX * forwardX + axisZ * forwardZ)
  );
}

export function carIntersectsObstacle(
  carX: number,
  carZ: number,
  carYaw: number,
  obstacle: ObstacleDefinition,
) {
  const obstacleYaw = obstacle.yaw ?? 0;
  const dx = obstacle.position[0] - carX;
  const dz = obstacle.position[1] - carZ;
  const axes = [
    [Math.cos(carYaw), -Math.sin(carYaw)],
    [Math.sin(carYaw), Math.cos(carYaw)],
    [Math.cos(obstacleYaw), -Math.sin(obstacleYaw)],
    [Math.sin(obstacleYaw), Math.cos(obstacleYaw)],
  ] as const;
  for (const [axisX, axisZ] of axes) {
    const distance = Math.abs(dx * axisX + dz * axisZ);
    const carRadius = projectionRadius(
      axisX,
      axisZ,
      CAR_HALF_WIDTH,
      CAR_HALF_LENGTH,
      carYaw,
    );
    const obstacleRadius = projectionRadius(
      axisX,
      axisZ,
      obstacle.size[0] / 2,
      obstacle.size[1] / 2,
      obstacleYaw,
    );
    if (distance > carRadius + obstacleRadius) return false;
  }
  return true;
}

export function groundHeight(levelId: number, x: number, z: number) {
  if (levelId === 5) {
    if (z >= 0) return 2.2;
    if (Math.abs(x + 7) < 6 && z >= -12) return ((z + 12) / 12) * 2.2;
  }
  if (levelId === 8 && x > 8) {
    if (z >= 18 && z < 29) return ((z - 18) / 11) * 2;
    if (z >= 29) return 2;
  }
  if (levelId === 7) {
    return clamp((z + 30) * 0.035, 0, 2.1);
  }
  return 0;
}

export function sampleMovingObstacle(definition: MovingObstacleDefinition, elapsed: number) {
  const path = definition.path;
  if (path.length < 2) return { position: path[0] ?? ([0, 0] as Vec2), yaw: 0 };
  const segmentLengths: number[] = [];
  let total = 0;
  for (let i = 0; i < path.length - 1; i += 1) {
    const length = distance2D(path[i], path[i + 1]);
    segmentLengths.push(length);
    total += length;
  }
  const pingpong = definition.loop !== "loop";
  const routeLength = pingpong ? total * 2 : total;
  let distance = routeLength ? (elapsed * definition.speed) % routeLength : 0;
  let direction = 1;
  if (pingpong && distance > total) {
    distance = routeLength - distance;
    direction = -1;
  }
  let segmentIndex = 0;
  while (
    segmentIndex < segmentLengths.length - 1 &&
    distance > segmentLengths[segmentIndex]
  ) {
    distance -= segmentLengths[segmentIndex];
    segmentIndex += 1;
  }
  const from =
    direction === 1 ? path[segmentIndex] : path[segmentIndex + 1];
  const to =
    direction === 1 ? path[segmentIndex + 1] : path[segmentIndex];
  const segmentLength = segmentLengths[segmentIndex] || 1;
  const t = clamp(distance / segmentLength, 0, 1);
  return {
    position: [
      from[0] + (to[0] - from[0]) * t,
      from[1] + (to[1] - from[1]) * t,
    ] as Vec2,
    yaw: Math.atan2(to[0] - from[0], to[1] - from[1]),
  };
}
