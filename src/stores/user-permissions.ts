import { IPermission } from '@/types/permissions';
import { create } from 'zustand';
import { devtools, persist, createJSONStorage } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

type State = {
  permissions: IPermission[];
  role: any;
  setRole: (role: any) => void;
  setPermissions: (permissions: IPermission[]) => void;
  hasPermission: (module: string, name: string) => boolean;
};

export const useUserPermissionsStore = create(
  devtools(
    persist(
      immer<State>((set, get) => ({
        permissions: [],
        role: null,
        setRole: (role) =>
          set((state) => {
            state.role = role;
          }),
        setPermissions: (permissions) =>
          set((state) => {
            state.permissions = permissions;
          }),
        hasPermission: (module, name) => {
          const { permissions } = get();
          if (!Array.isArray(permissions)) return false;

          return permissions.some((perm) => perm.name?.split('.')[0] === module && perm?.name?.split('.')[1] === name);
        },
      })),
      {
        name: 'user-permissions',
        storage: createJSONStorage(() => localStorage),
      },
    ),
    { name: 'permissions' },
  ),
);
