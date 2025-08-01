import { create } from 'zustand';

interface ThemeState {
  primaryColor: string;
  sidebarColor: string | null;
  tabsColor: string | null;
  tabsTextColor?: string | null;
  tabsHoverColor?: string | null;
  tabsTextHoverColor?: string | null;
  buttonHoverColor?: string | null;
  buttonTextColor?: string | null;
  buttonTextHoverColor?: string | null;
  loginPageLogo: string | null;
  sideBarLogo: string | null;
  favicon: string | null;
  updateTheme: (data: Partial<ThemeState>) => void;
}

export const useThemeStore = create<ThemeState>((set) => ({
  primaryColor: '#f28e1c',
  sidebarColor: '#222431',
  tabsColor: '#393a46',
  tabsTextColor: null,
  tabsHoverColor: null,
  tabsTextHoverColor: '#222431',
  buttonHoverColor: null,
  buttonTextColor: null,
  buttonTextHoverColor: null,
  sideBarLogo: null,
  loginPageLogo: null,
  favicon: null,
  updateTheme(data) {
    set(data);
  },
}));
