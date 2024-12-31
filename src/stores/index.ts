import { useAlertStore } from './alert';
import { useAuthStore } from './auth';
import { useDialogStore } from './dialog';
import { useLoadingStore } from './loading';
import { useSidebarStore } from './sidebar';
import { createEntityStore } from './base/factories';
import { UserModel } from '@/types/auth';

const useCustomerStore = createEntityStore<UserModel>('customers');

const resetStore = () => {
  useAlertStore.getState().reset?.();
  useAuthStore.getState().reset?.();
  useDialogStore.getState().reset?.();
  useLoadingStore.getState().reset?.();
  useSidebarStore.getState().reset?.();
  useCustomerStore.getState().reset?.();
};

export {
  useAlertStore,
  useAuthStore,
  useDialogStore,
  useLoadingStore,
  useSidebarStore,
  useCustomerStore,
  resetStore,
};
