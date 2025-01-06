import { useAlertStore } from './alert';
import { useAuthStore } from './auth';
import { useDialogStore } from './dialog';
import { useLoadingStore } from './loading';
import { useSidebarStore } from './sidebar';
import { createEntityStore } from './base/factories';
import { IEmployee } from '@/types/employee';
import { IRole } from '@/types/roles';

const useEmployeeStore = createEntityStore<IEmployee>('employees');
const useRolesStore = createEntityStore<IRole>('roles');

const resetStore = () => {
  useAlertStore.getState().reset?.();
  useAuthStore.getState().reset?.();
  useDialogStore.getState().reset?.();
  useLoadingStore.getState().reset?.();
  useSidebarStore.getState().reset?.();
  useEmployeeStore.getState().reset?.();
  useRolesStore.getState().reset?.();
};

export {
  useAlertStore,
  useAuthStore,
  useDialogStore,
  useLoadingStore,
  useSidebarStore,
  useEmployeeStore,
  useRolesStore,
  resetStore,
};
