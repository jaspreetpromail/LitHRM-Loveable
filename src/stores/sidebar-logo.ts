import { create } from 'zustand';

interface SidebarLogoState {
  logoUrl: string | null;
  setLogoUrl: (url: string | null) => void;
}

export const useSidebarLogoStore = create<SidebarLogoState>((set) => ({
  logoUrl: null,
  setLogoUrl: (url) => set({ logoUrl: url }),
}));