import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CHALK, PAPER, type ThemeColors, type ThemeName } from '../theme/colors';
import type { ModuleId } from '../modules/registry';

export interface SavedPreset {
  id: string;
  moduleId: ModuleId;
  title: string;
  json: string;
  createdAt: number;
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
  practiceMode: boolean;
  setPracticeMode: (v: boolean) => void;
}

const Ctx = createContext<AppStateValue | null>(null);
const THEME_KEY = 'physcanvas.theme';
const SAVED_KEY = 'physcanvas.saved';

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [themeName, setThemeNameState] = useState<ThemeName>('chalkboard');
  const [moduleId, setModuleId] = useState<ModuleId>('vectors');
  const [saved, setSaved] = useState<SavedPreset[]>([]);
  const [practiceMode, setPracticeMode] = useState(false);

  useEffect(() => {
    (async () => {
      const t = await AsyncStorage.getItem(THEME_KEY);
      if (t === 'paper' || t === 'chalkboard') setThemeNameState(t);
      const raw = await AsyncStorage.getItem(SAVED_KEY);
      if (raw) setSaved(JSON.parse(raw) as SavedPreset[]);
    })().catch(() => undefined);
  }, []);

  const setThemeName = (t: ThemeName) => {
    setThemeNameState(t);
    AsyncStorage.setItem(THEME_KEY, t).catch(() => undefined);
  };

  const persist = async (next: SavedPreset[]) => {
    setSaved(next);
    await AsyncStorage.setItem(SAVED_KEY, JSON.stringify(next));
  };

  const value = useMemo<AppStateValue>(
    () => ({
      themeName,
      theme: themeName === 'chalkboard' ? CHALK : PAPER,
      setThemeName,
      moduleId,
      setModuleId,
      saved,
      savePreset: async (p) => {
        const item: SavedPreset = { ...p, id: `${Date.now()}`, createdAt: Date.now() };
        await persist([item, ...saved]);
      },
      deletePreset: async (id) => persist(saved.filter((s) => s.id !== id)),
      practiceMode,
      setPracticeMode,
    }),
    [themeName, moduleId, saved, practiceMode],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAppState(): AppStateValue {
  const v = useContext(Ctx);
  if (!v) throw new Error('AppState missing');
  return v;
}
