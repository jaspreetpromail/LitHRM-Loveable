import { create } from 'zustand';

interface LoginPageLogoState {
  loginPageLogoUrl: string | null;
  setLoginPageLogoUrl: (url: string | null) => void;
}

export const useLoginPageLogoStore = create<LoginPageLogoState>((set) => ({
  loginPageLogoUrl: null,
  setLoginPageLogoUrl: (url) => set({ loginPageLogoUrl: url }),
}));