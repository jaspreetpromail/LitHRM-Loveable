import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import { IEmployee } from '@/types/employee';

type State = {
  employee: IEmployee | null;
  setEmployee: (employee: IEmployee) => void;
  reset: () => void;
};

export const useEmployeeStore = create(
  devtools(
    immer<State>((set) => ({
      employee: null,
      setEmployee: (employee) =>
        set((state) => {
          state.employee = employee;
        }),
      reset: () =>
        set((state) => {
          state.employee = null;
        }),
    })),
    { name: 'Employee Store' },
  ),
);
