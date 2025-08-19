import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

type State = {
  action: string;
  setAction: (action: string) => void;
};

export const useActionStore = create(
  devtools(
    immer<State>((set) => ({
      action: 'applications-details',
      setAction: (action) =>
        set((state) => {
          state.action = action;
        }),
    })),
    { name: 'action Store' },
  ),
);
 