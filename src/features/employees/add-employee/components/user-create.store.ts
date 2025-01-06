import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

type FormData = {
  imgUrl?: string;
  fullName?: string;
  phone?: string;
  dob?: string | Date;
  bloodGroup?: string;
  address?: string;
  email?: string;
  password?: string;
};

type State = {
  formData: FormData;
  setFormData: (formData: FormData) => void;
  resetFormData: () => void;
};

export const useFormStore = create(
  devtools(
    immer<State>((set) => ({
      formData: {
        imgUrl: '',
        fullName: '',
        phone: '',
        dob: '',
        bloodGroup: '',
        address: '',
        email: '',
      },
      setFormData: (formData) =>
        set((state) => {
          state.formData = formData;
        }),
      resetFormData: () =>
        set((state) => {
          state.formData = {
            imgUrl: '',
            fullName: '',
            phone: '',
            dob: '',
            bloodGroup: '',
            address: '',
            email: '',
          };
        }),
    })),
    { name: 'form data store' },
  ),
);
