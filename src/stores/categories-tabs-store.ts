import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

type State = {
  categoriesTabs: string;
  categoriesTabName: string;
  setCategoriesTabs: (value: string) => void;
  setCategoriesTabName: (value: string) => void;
  reset: () => void;
};

export const useCategoryTabsStore = create(
  devtools(
    immer<State>((set) => ({
        categoriesTabs: '',
        categoriesTabName:'',
      setCategoriesTabs: (value) =>
        set((state) => {
          state.categoriesTabs = value;
        }),
      setCategoriesTabName: (value) =>
        set((state) => {
          state.categoriesTabName = value;
        }),

      reset: () => {
        set({
            categoriesTabs: '',
            categoriesTabName:''
        });
      },
    })),
    { name: 'categoriesTabs' },
  ),
);
