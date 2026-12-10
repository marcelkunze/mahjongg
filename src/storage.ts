import { z } from 'zod';
import { ScoreEntry, UserSettings } from './types';

const SETTINGS_KEY = 'gnome-mahjongg-shiny:settings:v1';
const SCORES_KEY = 'gnome-mahjongg-shiny:scores:v1';

export const UserSettingsSchema = z.object({
  language: z.enum(['de', 'en']),
  theme: z.enum(['jade', 'obsidian', 'sakura', 'imperial']),
  layoutId: z.string().min(1),
  soundEnabled: z.boolean(),
  highlightFreeTiles: z.boolean(),
});

export const ScoreEntrySchema = z.object({
  id: z.string().min(1),
  layoutId: z.string().min(1),
  timeSeconds: z.number().int().nonnegative(),
  hintsUsed: z.number().int().nonnegative(),
  shufflesUsed: z.number().int().nonnegative(),
  completedAtIso: z.string().min(1),
});

export const ScoreListSchema = z.array(ScoreEntrySchema);

export function getDefaultSettings(): UserSettings {
  const navLang =
    typeof navigator !== 'undefined' && navigator.language.toLowerCase().startsWith('en')
      ? 'en'
      : 'de';
  return {
    language: navLang,
    theme: 'jade',
    layoutId: 'taipei',
    soundEnabled: true,
    highlightFreeTiles: false,
  };
}

export function loadSettings(): UserSettings {
  const fallback = getDefaultSettings();
  if (typeof localStorage === 'undefined') {
    return fallback;
  }
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) {
      return fallback;
    }
    const parsed: unknown = JSON.parse(raw);
    const result = UserSettingsSchema.safeParse(parsed);
    return result.success ? result.data : fallback;
  } catch {
    return fallback;
  }
}

export function saveSettings(settings: UserSettings): void {
  if (typeof localStorage === 'undefined') {
    return;
  }
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota / private mode failures
  }
}

export function loadScores(): ScoreEntry[] {
  if (typeof localStorage === 'undefined') {
    return [];
  }
  try {
    const raw = localStorage.getItem(SCORES_KEY);
    if (!raw) {
      return [];
    }
    const parsed: unknown = JSON.parse(raw);
    const result = ScoreListSchema.safeParse(parsed);
    return result.success ? result.data : [];
  } catch {
    return [];
  }
}

export function recordScore(entry: ScoreEntry): ScoreEntry[] {
  const existing = loadScores();
  const next = [...existing, entry]
    .sort((a, b) => a.timeSeconds - b.timeSeconds)
    .slice(0, 100);
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(SCORES_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota failures
    }
  }
  return next;
}

export function clearScores(): void {
  if (typeof localStorage === 'undefined') {
    return;
  }
  try {
    localStorage.removeItem(SCORES_KEY);
  } catch {
    // Ignore
  }
}
