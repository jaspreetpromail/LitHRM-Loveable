import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

type FormData = {
  personalInfo?: Record<string, any> | null;
  officialInfo?: Record<string, any> | null;
  taxInfo?: Record<string, any> | null;
  password?: Record<string, any> | null;
  salary?: Record<string, any> | null;
  leaveDetails?: Record<string, any> | null;
  step: string;
};

type State = FormData & {
  setFormData: (formData: Partial<FormData>) => void;
  resetFormData: () => void;
};

export const useAddEmployeeFormStore = create<State>()(
  devtools(
    immer((set) => ({
      personalInfo: null,
      officialInfo: null,
      taxInfo: null,
      password: null,
      salary: null,
      leaveDetails: null,
      step: 'personalInfo',
      setFormData: (formData) =>
        set((state) => {
          Object.assign(state, formData);
        }),
      resetFormData: () =>
        set(() => ({
          personalInfo: null,
          officialInfo: null,
          taxInfo: null,
          password: null,
          salary: null,
          leaveDetails: null,
          step: 'personalInfo',
        })),
    })),
    { name: 'add-employee-form' }
  )
);
