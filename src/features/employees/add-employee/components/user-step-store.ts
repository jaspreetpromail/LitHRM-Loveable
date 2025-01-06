import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

export const useStepStore = create(
  devtools(
    immer<State>((set) => ({
      step: 'step1',
      setStep: (step) =>
        set((state) => {
          state.step = step;
        }),
    })),
    { name: 'step Store' },
  ),
);

type State = {
  step: string;
  setStep: (step: string) => void;
};
