import { create } from 'zustand';
import { devtools, persist, createJSONStorage } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

type State = {
  isVerfied: boolean;
  setIsVerfying: (verifed: boolean) => void;
};

export const useVerificationStore = create(
  devtools(
    persist(
      immer<State>((set, get) => ({
        isVerfied: false,

        setIsVerfying: (verfied) =>
          set((state) => {
            state.isVerfied = verfied;
          }),
      })),
      {
        name: 'verified',
        storage: createJSONStorage(() => localStorage),
      },
    ),
    { name: 'verification' },
  ),
);
