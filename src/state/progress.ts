import type { SaveData } from "../game/types";

const STORAGE_KEY = "parked-driving-test-v1";

export const defaultSave: SaveData = {
  version: 1,
  unlockedLevel: 1,
  bestScores: {},
  stars: {},
  totalCollisions: 0,
  settings: {
    muted: false,
    reducedMotion: false,
  },
};

function saneNumber(value: unknown, fallback: number) {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

export function loadProgress(): SaveData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(defaultSave);
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    if (parsed.version !== 1) return structuredClone(defaultSave);
    return {
      version: 1,
      unlockedLevel: Math.max(1, Math.min(8, saneNumber(parsed.unlockedLevel, 1))),
      bestScores:
        parsed.bestScores && typeof parsed.bestScores === "object"
          ? parsed.bestScores
          : {},
      stars: parsed.stars && typeof parsed.stars === "object" ? parsed.stars : {},
      totalCollisions: Math.max(0, saneNumber(parsed.totalCollisions, 0)),
      settings: {
        muted: Boolean(parsed.settings?.muted),
        reducedMotion: Boolean(parsed.settings?.reducedMotion),
      },
    };
  } catch {
    return structuredClone(defaultSave);
  }
}

export function storeProgress(save: SaveData) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
  } catch {
    // Storage can be unavailable in privacy modes. The current session still works.
  }
}

export function resetStoredProgress() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Safe no-op.
  }
}
