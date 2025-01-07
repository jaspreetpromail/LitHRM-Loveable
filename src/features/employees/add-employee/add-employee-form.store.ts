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
  currentStep: EmployeeFormSteps;
  completedSteps: EmployeeFormSteps[];
};

type State = FormData & {
  setFormData: (formData: Partial<FormData>) => void;
  resetFormData: () => void;
  completeStep: (step: EmployeeFormSteps) => void;
};

export enum EmployeeFormSteps {
  PersonalInfo = 'personalInfo',
  OfficialInfo = 'officialInfo',
  TaxInfo = 'taxInfo',
  SetPassword = 'setPassword',
  SalaryDetails = 'salaryDetails',
  LeaveDetails = 'leaveDetails',
}

export const useAddEmployeeFormStore = create<State>()(
  devtools(
    immer((set) => ({
      personalInfo: null,
      officialInfo: null,
      taxInfo: null,
      password: null,
      salary: null,
      leaveDetails: null,
      currentStep: EmployeeFormSteps.PersonalInfo,
      completedSteps: [],
      setFormData: (formData) =>
        set((state) => {
          Object.assign(state, formData);
        }),
      completeStep: (step: EmployeeFormSteps) =>
        set((state) => {
          if (!state.completedSteps.includes(step)) {
            state.completedSteps.push(step);
          }
        }),
      resetFormData: () =>
        set(() => ({
          personalInfo: null,
          officialInfo: null,
          taxInfo: null,
          password: null,
          salary: null,
          leaveDetails: null,
          step: EmployeeFormSteps.PersonalInfo,
          completedSteps: [],
        })),
    })),
    { name: 'add-employee-form' },
  ),
);
