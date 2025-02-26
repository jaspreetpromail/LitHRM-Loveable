import { create } from 'zustand';
import { createJSONStorage, devtools, persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import { AuthModel, SessionModel, UserModel } from '@/types/auth';
import { resetStore } from './';

type State = {
  session?: SessionModel;
  user?: UserModel;
  isAuthenticated: boolean;
  login: (model: AuthModel) => void;
  logout: () => void;
  update: (user: UserModel) => void;
  reset: () => void;
};

export const useAuthStore = create(
  devtools(
    persist(
      immer<State>((set) => ({
        session: undefined,
        user: undefined,
        isAuthenticated: false,

        login: (model) =>
          set((state) => {
            state.session = model.session;
            state.user = model;
            state.isAuthenticated = true;
          }),
        logout: () =>
          set((state) => {
            state.user = undefined;
            state.session = undefined;
            state.isAuthenticated = false;
            resetStore();
          }),
        update: (user) =>
          set((state) => {
            state.user = user;
          }),

        reset: () =>
          set((state) => {
            state.session = undefined;
            state.user = undefined;
            state.isAuthenticated = false;
          }),
      })),
      {
        name: 'user-bteam-storage',
        storage: createJSONStorage(() => localStorage),
      },
    ),
    { name: 'auth' },
  ),
);
