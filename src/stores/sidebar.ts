import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

type State = {
  expanded: boolean;
  expandedMenus: Record<number, boolean>;
  setExpanded: (value: boolean) => void;
  toggleExpanded: () => void;
  isSmallExpanded: () => void;
  clearExpandedMenus: () => void;
  setExpandedMenus: (index: number, value?: boolean) => void;
  reset: () => void;
};

export const useSidebarStore = create(
  devtools(
    immer<State>((set, get) => ({
      expanded: true,
      expandedMenus: {},
      setExpanded: (value) =>
        set((state) => {
          state.expanded = value;
        }),
      toggleExpanded: () =>
        set((state) => {
          state.expanded = !state.expanded;
        }),
      isSmallExpanded: () =>
        set((state) => {
          state.expanded = false;
        }),
      setExpandedMenus: (index, val) =>
        set((state) => {
          state.expandedMenus[index] = val ?? !state.expandedMenus[index];
        }),
      clearExpandedMenus: () =>
        set((state) => {
          state.expandedMenus = {};
        }),
      reset: () =>
        set({
          expanded: true,
          expandedMenus: {},
        }),
    })),
    { name: 'sidebar' },
  ),
);

// import { create } from 'zustand';
// import { devtools } from 'zustand/middleware';
// import { immer } from 'zustand/middleware/immer';

// type State = {
//   expanded: boolean;
//   expandedMenus: Record<number, boolean>;
//   setExpanded: (value: boolean) => void;
//   toggleExpanded: () => void;
//   isSmallExpanded: () => void;
//   clearExpandedMenus: () => void;
//   setExpandedMenus: (index: number, value?: boolean) => void;
//   reset: () => void;
// };

// export const useSidebarStore = create(
//   devtools(
//     immer<State>((set) => ({
//       expanded: true,
//       setExpanded: (value) =>
//         set((state) => {
//           state.expanded = value;
//         }),
//       toggleExpanded: () =>
//         set((state) => {
//           state.expanded = !state.expanded;
//         }),
//       isSmallExpanded: () =>
//         set((state) => {
//           state.expanded = false
//         }),

//       expandedMenus: {},
//       setExpandedMenus: (index, val) =>
//         set((state) => {
//           state.expandedMenus[index] =  val ?? !state.expandedMenus[index];
//         }),

//       clearExpandedMenus: (index) =>
//         set((state) => {
//           state.expandedMenus = {};
//         }),
//       reset: () => {
//         set({
//           expanded: true,
//           expandedMenus: {},
//         });
//       },
//     })),
//     { name: 'sidebar' },
//   ),
// );
