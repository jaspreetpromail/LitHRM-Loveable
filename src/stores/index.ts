import { useAlertStore } from './alert';
import { useAuthStore } from './auth';
import { useDialogStore } from './dialog';
import { useLoadingStore } from './loading';
import { useSidebarStore } from './sidebar';
import { createEntityStore } from './base/factories';
import { IEmployee } from '@/types/employee';
import { IRole } from '@/types/roles';
import { IDepartment, IDesignation, IHoliday, ILeave } from '@/types/leaves';
import { IRDepartment } from '@/types/department-response';
import { IDepartmentRatingFactor } from '@/types/depatment-rating-factor';
import { IRMyRating } from '@/types/my-rating';

const useEmployeeStore = createEntityStore<IEmployee>('employees');
const useRolesStore = createEntityStore<IRole>('roles');
const useLeaveStore = createEntityStore<ILeave>('leaves');
const useHolidaysStore = createEntityStore<IHoliday>('holidays');
const useDepartmentsStore = createEntityStore<IDepartment>('department');
const useRatingStore = createEntityStore<any>('rating');
const useValuesStore = createEntityStore<any>('values');
const useDesignationStore = createEntityStore<any>('designation');
const useProjectsStore = createEntityStore<any>('projects');
const usePoliciesStore = createEntityStore<any>('policies');
const usePoliciesCategoryStore = createEntityStore<any>('policiesCategory');
const useCategoriesStore = createEntityStore<any>('categories');
const useRatingManagementStore = createEntityStore<any>('ratingManagement');
const useRatingFactorsStore = createEntityStore<any>('ratingFactore');
const useDesignationOptionsStore = createEntityStore<IDesignation>('designationOptions');
const useDepartmentRatingFactorStore = createEntityStore<IDepartmentRatingFactor>('designationOptions');
const useMyRatingStore = createEntityStore<IRMyRating>('myRating');
const useTimelinesStore = createEntityStore<any>('timelines');

const resetStore = () => {
  useAlertStore.getState().reset?.();
  useAuthStore.getState().reset?.();
  useDialogStore.getState().reset?.();
  useLoadingStore.getState().reset?.();
  useSidebarStore.getState().reset?.();
  useEmployeeStore.getState().reset?.();
  useRolesStore.getState().reset?.();
  useLeaveStore.getState().reset?.();
  useHolidaysStore.getState().reset?.();
  useDepartmentsStore.getState().reset?.();
  useRatingStore.getState().reset?.();
  useValuesStore.getState().reset?.();
  useDesignationStore.getState().reset?.();
  usePoliciesStore.getState().reset?.();
  useProjectsStore.getState().reset?.();
  useCategoriesStore.getState().reset?.();
  useRatingManagementStore.getState().reset?.();
  useRatingFactorsStore.getState().reset?.();
  useDesignationOptionsStore.getState().reset?.();
  usePoliciesCategoryStore.getState().reset?.();
  useDepartmentRatingFactorStore.getState().reset?.();
  useMyRatingStore.getState().reset?.();
  useTimelinesStore.getState().reset?.();
};

export {
  useMyRatingStore,
  useRatingManagementStore,
  useCategoriesStore,
  useProjectsStore,
  usePoliciesStore,
  useDesignationStore,
  useValuesStore,
  useDepartmentsStore,
  useAlertStore,
  useAuthStore,
  useDialogStore,
  useLoadingStore,
  useSidebarStore,
  useEmployeeStore,
  useRolesStore,
  useLeaveStore,
  useHolidaysStore,
  useRatingStore,
  useRatingFactorsStore,
  useDesignationOptionsStore,
  usePoliciesCategoryStore,
  useDepartmentRatingFactorStore,
  useTimelinesStore,
  resetStore,
};
