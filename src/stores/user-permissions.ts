import { IPermission } from '@/types/permissions';
import { create } from 'zustand';
import { devtools, persist, createJSONStorage } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

type State = {
  permissions: IPermission[];
  role: any;
  isAdminView: boolean;
  setRole: (role: any) => void;
  setPermissions: (permissions: IPermission[]) => void;
  setIsAdminView: (value: boolean) => void;
  hasPermission: (module: string, name: string) => boolean;
  reset: () => void;
};

export const useUserPermissionsStore = create(
  devtools(
    persist(
      immer<State>((set, get) => ({ 
        permissions: [],
        role: null,
        isAdminView: true,

        setRole: (role) =>
          set((state) => {
            state.role = role;
          }),

        setPermissions: (permissions) =>
          set((state) => {
            state.permissions = permissions;
          }),

        setIsAdminView: (value) =>
          set((state) => {
            state.isAdminView = value;
          }),

        hasPermission: (module, name) => {
          const { permissions } = get();
          if (!Array.isArray(permissions)) return false;

          return permissions.some((perm) => perm.name?.split('.')[0] === module && perm?.name?.split('.')[1] === name);
        },
        reset: () =>
          set((state) => {
            state.permissions = [];
            state.role = null;
            state.isAdminView = true;
          }),
      })),
      {
        name: 'user-permissions',
        storage: createJSONStorage(() => localStorage),
      },
    ),
    { name: 'permissions' },
  ),
);
