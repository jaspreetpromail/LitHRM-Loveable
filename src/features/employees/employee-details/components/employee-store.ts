import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

type State = {
  employee: Record<string, any>;
  setEmployee: (employee: Record<string, any>) => void;
  reset: () => void;
};

export const useEmployeeStore = create(
  devtools(
    immer<State>((set) => ({
      employee: {},
      setEmployee: (employee) =>
        set((state) => {
          state.employee = employee;
        }),
      reset: () =>
        set((state) => {
          state.employee = {};
        }),
    })),
    { name: 'Employee Store' },
  ),
);
