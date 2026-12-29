import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { useColorScheme } from 'react-native';
import { CHALK, PAPER, type ThemeColors, type ThemeName } from '../theme/colors';
import type { ModuleId } from '../modules/registry';
import { DEFAULT_SETTINGS, type PhysicsSettings, type TeachingStyle, type ThemeChoice } from '../core/constants';
import { DEFAULT_VISION_BASE, DEFAULT_VISION_MODEL } from '../core/vision';

export interface SavedPreset {
  id: string;
  moduleId: ModuleId;
  title: string;
  json: string;
  createdAt: number;
}

export interface PracticeStats {
  streak: number;
  attempts: number;
  correct: number;
  weak: Record<string, number>;
}

export interface VisionSettings {
  baseUrl: string;
  model: string;
  apiKey: string;
}

interface AppStateValue {
  themeName: ThemeName;
  theme: ThemeColors;
  setThemeName: (t: ThemeName) => void;
  moduleId: ModuleId;
  setModuleId: (id: ModuleId) => void;
  saved: SavedPreset[];
  savePreset: (p: Omit<SavedPreset, 'id' | 'createdAt'>) => Promise<void>;
  deletePreset: (id: string) => Promise<void>;
  duplicatePreset: (id: string) => Promise<void>;
  replaceLibrary: (items: SavedPreset[]) => Promise<void>;
  practiceMode: boolean;
  setPracticeMode: (v: boolean) => void;
  settings: PhysicsSettings;
  updateSettings: (p: Partial<PhysicsSettings>) => void;
  onboarded: boolean;
  finishOnboarding: () => Promise<void>;
  stats: PracticeStats;
  recordPractice: (moduleId: string, correct: boolean) => Promise<void>;
  vision: VisionSettings;
  saveVision: (v: VisionSettings) => Promise<void>;
  clearVision: () => Promise<void>;
}

const Ctx = createContext<AppStateValue | null>(null);
const THEME_KEY = 'physcanvas.theme';
const SAVED_KEY = 'physcanvas.saved';
const SETTINGS_KEY = 'physcanvas.settings';
const ONBOARD_KEY = 'physcanvas.onboarded';
const STATS_KEY = 'physcanvas.stats';
const VISION_META = 'physcanvas.vision.meta';
const VISION_KEY = 'physcanvas.vision.key';

const EMPTY_STATS: PracticeStats = { streak: 0, attempts: 0, correct: 0, weak: {} };

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const system = useColorScheme();
  const [settings, setSettings] = useState<PhysicsSettings>(DEFAULT_SETTINGS);
  const [moduleId, setModuleId] = useState<ModuleId>('vectors');
  const [saved, setSaved] = useState<SavedPreset[]>([]);
  const [practiceMode, setPracticeMode] = useState(false);
  const [onboarded, setOnboarded] = useState(true);
  const [stats, setStats] = useState<PracticeStats>(EMPTY_STATS);
  const [vision, setVision] = useState<VisionSettings>({ baseUrl: DEFAULT_VISION_BASE, model: DEFAULT_VISION_MODEL, apiKey: '' });

  useEffect(() => {
    (async () => {
      const rawSettings = await AsyncStorage.getItem(SETTINGS_KEY);
      if (rawSettings) setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(rawSettings) });
      const t = await AsyncStorage.getItem(THEME_KEY);
      if (t === 'paper' || t === 'chalkboard') setSettings((s) => ({ ...s, theme: t }));
      const raw = await AsyncStorage.getItem(SAVED_KEY);
      if (raw) setSaved(JSON.parse(raw) as SavedPreset[]);
      const ob = await AsyncStorage.getItem(ONBOARD_KEY);
      setOnboarded(ob === '1');
      const st = await AsyncStorage.getItem(STATS_KEY);
      if (st) setStats(JSON.parse(st) as PracticeStats);
      const meta = await AsyncStorage.getItem(VISION_META);
      const key = (await SecureStore.getItemAsync(VISION_KEY)) ?? '';
      if (meta) {
        const parsed = JSON.parse(meta) as { baseUrl: string; model: string };
        setVision({ baseUrl: parsed.baseUrl, model: parsed.model, apiKey: key });
      } else {
        setVision((v) => ({ ...v, apiKey: key }));
      }
    })().catch(() => undefined);
  }, []);

  const persistSettings = (next: PhysicsSettings) => {
    setSettings(next);
    AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(next)).catch(() => undefined);
  };

  const themeName: ThemeName =
    settings.theme === 'system' ? (system === 'light' ? 'paper' : 'chalkboard') : settings.theme === 'paper' ? 'paper' : 'chalkboard';

  const persist = async (next: SavedPreset[]) => {
    setSaved(next);
    await AsyncStorage.setItem(SAVED_KEY, JSON.stringify(next));
  };

  const value = useMemo<AppStateValue>(
    () => ({
      themeName,
      theme: themeName === 'chalkboard' ? CHALK : PAPER,
      setThemeName: (t) => persistSettings({ ...settings, theme: t }),
      moduleId,
      setModuleId,
      saved,
      savePreset: async (p) => {
        const item: SavedPreset = { ...p, id: `${Date.now()}`, createdAt: Date.now() };
        await persist([item, ...saved]);
      },
      deletePreset: async (id) => persist(saved.filter((s) => s.id !== id)),
      duplicatePreset: async (id) => {
        const src = saved.find((s) => s.id === id);
        if (!src) return;
        await persist([{ ...src, id: `${Date.now()}`, title: `${src.title} copy`, createdAt: Date.now() }, ...saved]);
      },
      replaceLibrary: persist,
      practiceMode,
      setPracticeMode,
      settings,
      updateSettings: (p) => persistSettings({ ...settings, ...p }),
      onboarded,
      finishOnboarding: async () => {
        setOnboarded(true);
        await AsyncStorage.setItem(ONBOARD_KEY, '1');
      },
      stats,
      recordPractice: async (mod, correct) => {
        const next: PracticeStats = {
          streak: correct ? stats.streak + 1 : 0,
          attempts: stats.attempts + 1,
          correct: stats.correct + (correct ? 1 : 0),
          weak: { ...stats.weak, [mod]: (stats.weak[mod] ?? 0) + (correct ? 0 : 1) },
        };
        setStats(next);
        await AsyncStorage.setItem(STATS_KEY, JSON.stringify(next));
      },
      vision,
      saveVision: async (v) => {
        setVision(v);
        await AsyncStorage.setItem(VISION_META, JSON.stringify({ baseUrl: v.baseUrl, model: v.model }));
        if (v.apiKey) await SecureStore.setItemAsync(VISION_KEY, v.apiKey);
        else await SecureStore.deleteItemAsync(VISION_KEY);
      },
      clearVision: async () => {
        setVision({ baseUrl: DEFAULT_VISION_BASE, model: DEFAULT_VISION_MODEL, apiKey: '' });
        await AsyncStorage.removeItem(VISION_META);
        await SecureStore.deleteItemAsync(VISION_KEY);
      },
    }),
    [themeName, moduleId, saved, practiceMode, settings, onboarded, stats, vision],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAppState(): AppStateValue {
  const v = useContext(Ctx);
  if (!v) throw new Error('AppState missing');
  return v;
}

export type { TeachingStyle, ThemeChoice };
