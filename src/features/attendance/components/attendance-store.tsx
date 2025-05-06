import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

type State = {
  currentMonthDate?: Date;
  setCurrentMonthDate: (date: Date) => void;
};

export const useAttendanceCalendarStore = create(
  devtools(
    immer<State>((set) => ({
      currentMonthDate: undefined,
      setCurrentMonthDate: (date) =>
        set((state) => {
          state.currentMonthDate = date;
        }),
    })),
    { name: 'attendance calendar Store' },
  ),
);
