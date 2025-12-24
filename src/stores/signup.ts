import { create } from 'zustand';
import { createJSONStorage, devtools, persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

type SignupState = {
  authTokenId?: string;
  accessToken?: string;
  setAuthTokenId: (authTokenId: string) => void;
  setAccessToken: (accessToken: string) => void;
  clearSignupData: () => void;
  reset: () => void;
};

export const useSignupStore = create(
  devtools(
    persist(
      immer<SignupState>((set) => ({
        authTokenId: undefined,
        accessToken: undefined,

        setAuthTokenId: (authTokenId) =>
          set((state) => {
            state.authTokenId = authTokenId;
          }),

        setAccessToken: (accessToken) =>
          set((state) => {
            state.accessToken = accessToken;
          }),

        clearSignupData: () =>
          set((state) => {
            state.authTokenId = undefined;
            state.accessToken = undefined;
          }),

        reset: () =>
          set((state) => {
            state.authTokenId = undefined;
            state.accessToken = undefined;
          }),
      })),
      {
        name: 'signup-storage',
        storage: createJSONStorage(() => sessionStorage),
      },
    ),
    { name: 'signup' },
  ),
);
