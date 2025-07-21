import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';


interface Permission {
  id: string;
  name: string;
  route: string;
  createdAt: string;
  updatedAt: string;
  module: string;
  key: string;
  label: string;
  type: string;
  default: boolean;
}

type State = {
  permissions: Record<string, Permission[]>;
  role: any;
  setRole: (role: any) => void;
  setPermissions: (module: string, permissions: Permission[]) => void;
};

export const useUserPermissionsStore = create(
  devtools(
    immer<State>((set) => ({
      permissions: {},
      role: null,
      setRole: (role) => 
        set((state) => {
          state.role = role;
        }),
      setPermissions: (module, permissions) =>
        set((state) => {
          state.permissions[module] = permissions;
        }),
    })),
    { name: 'permissions' },
  ),
);
