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

type State = {
  formData: FormData;
  setFormData: (formData: Partial<FormData>) => void;
  resetFormData: () => void;
};

export const useFormStore = create(
  devtools(
    immer<State>((set) => ({
      formData: {
        personalInfo: null,
        officialInfo: null,
        taxInfo: null,
        password: null,
        salary: null,
        leaveDetails: null,
        step: 'personalInfo',
      },
      setFormData: (formData) =>
        set((state) => {
          state.formData = { ...state.formData, ...formData };
        }),
      resetFormData: () =>
        set((state) => {
          state.formData = {
            personalInfo: null,
            officialInfo: null,
            taxInfo: null,
            password: null,
            salary: null,
            leaveDetails: null,
            step: 'personalInfo',
          };
        }),
    })),
    { name: 'form data store' },
  ),
);
