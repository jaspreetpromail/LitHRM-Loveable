import { create } from 'zustand';
import { persist } from 'zustand/middleware';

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

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      primaryColor: '#8054f2',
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
    }),
    {
      name: 'theme-storage',
    },
  ),
);
