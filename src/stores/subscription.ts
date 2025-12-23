import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { devtools, persist } from 'zustand/middleware';
import { createJSONStorage } from 'zustand/middleware';

type SubscriptionState = {
  status: string;
  isSubscriptionActive: boolean;
  isSubscriptionExpired: boolean;
  isSubscriptionCancelled: boolean;

  setSubscription: (status: string, isExpired?: boolean) => void;
  reset: () => void;
};

export const useSubscriptionStore = create(
  devtools(
    persist(
      immer<SubscriptionState>((set) => ({
        status: 'none',
        isSubscriptionActive: false,
        isSubscriptionExpired: false,
        isSubscriptionCancelled: false,

        setSubscription: (status, isExpired = false) =>
          set((state) => {
            state.status = status;
            state.isSubscriptionActive = status === 'active' && !isExpired;
            state.isSubscriptionExpired = status === 'expired' && isExpired;
            state.isSubscriptionCancelled = status === 'cancelled' && isExpired;
          }),

        reset: () =>
          set((state) => {
            state.status = 'none';
            state.isSubscriptionActive = false;
            state.isSubscriptionExpired = false;
            state.isSubscriptionCancelled = false;
          }),
      })),
      {
        name: 'subscription-storage',
        storage: createJSONStorage(() => localStorage),
      },
    ),
    { name: 'subscription' },
  ),
);
