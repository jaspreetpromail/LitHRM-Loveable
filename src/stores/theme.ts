import { create } from 'zustand';

interface ThemeState {
  primaryColor: string;
  setPrimaryColor: (color: string) => void;
}

export const useThemeStore = create<ThemeState>((set) => ({
  primaryColor: '#000000',
  setPrimaryColor: (color) => set({ primaryColor: color }),
}));