import { create } from 'zustand';
import { createJSONStorage, devtools, persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import { AuthModel, SessionModel, UserModel } from '@/types/auth';
import { resetStore } from './';

type State = {
  session?: SessionModel;
  user?: UserModel;
  admin_session?: SessionModel;
  admin_user?: UserModel;
  isAuthenticated: boolean;
  login: (model: AuthModel) => void;
  access_login: (model: AuthModel) => void;
  access_exit: () => void;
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
        access_login: (model) =>
          set((state) => {
            state.admin_session = state.session;
            state.admin_user = state.user;
            state.session = model.session;
            state.user = model;
            state.isAuthenticated = true;
          }),
        access_exit: () =>
          set((state) => {
            state.session = state.admin_session;
            state.user = state.admin_user;
            state.admin_session = undefined;
            state.admin_user = undefined;
          }),
        logout: () =>
          set((state) => {
            state.user = undefined;
            state.session = undefined;
            state.isAuthenticated = false;
            state.admin_session = undefined
            state.admin_user = undefined;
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
            state.admin_user = undefined;
            state.admin_session = undefined;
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
