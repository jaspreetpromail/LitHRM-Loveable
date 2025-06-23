import { create } from 'zustand';

interface ThemeState {
  primaryColor: string;
  loginPageLogo: string | null;
  favicon: string | null;
  sideBarLogo: string | null;
  sidebarColor: string | null;
  tabsColor: string | null;
  updateTheme: (data: Partial<ThemeState>) => void;
} 

export const useThemeStore = create<ThemeState>((set) => ({
  primaryColor: '#f28e1c',
  sidebarColor: '#222431',
  tabsColor: '#393a46',
  sideBarLogo: null,
  loginPageLogo: null,
  favicon: null,
  updateTheme(data) {
    set(data);
  },
}));
