import { create } from 'zustand';

interface FaviconState {
  faviconUrl: string | null;
  setFaviconUrl: (url: string | null) => void;
}

export const useFaviconStore = create<FaviconState>((set) => ({
  faviconUrl: null,
  setFaviconUrl: (url) => set({ faviconUrl: url }),
}));
