import { IApplicationsType, IInterviewRounds } from '@/types/applications';
import { IRAssets } from '@/types/assets-access';
import { IWeeklyData } from '@/types/attandance';
import { IAttendance } from '@/types/attendance';
import { IHoliday } from '@/types/calender';
import { IDepartment } from '@/types/department';
import { IDesignation } from '@/types/designation';
import { ICategories, IDocuments, IEmployee, IProfile, IRatingFactor } from '@/types/employee';
import { IExpenses } from '@/types/expenses';
import { IIncentive } from '@/types/incentive';
import { IJobs } from '@/types/jobs';
import { ILeaveBalance } from '@/types/leave-balance';
import { ILeave, ILeaveType } from '@/types/leaves';
import { IRMyRating } from '@/types/my-rating';
import { IOrganization } from '@/types/organization';
import { IRole, IRolePermission } from '@/types/permissions';
import { IOrganizationPlan } from '@/types/plans';
import { IPolicy } from '@/types/policies';
import { ICardList, IProject, ITask } from '@/types/project';
import { IDepartmentRatingFactor, IRatings } from '@/types/rating-management';
import { IReferenceCode } from '@/types/referencec-code';
import { INoticeRule } from '@/types/rules';
import { ISalary } from '@/types/salary';
import { ISalaryStructure } from '@/types/salary-structure';
import { IUserSession } from '@/types/security';
import { ITransaction } from '@/types/transaction';
import { IValue } from '@/types/value';
import { IWorkShift } from '@/types/work-shift';
import { useAlertStore } from './alert';
import { useAuthStore } from './auth';
import { createEntityStore } from './base/factories';
import { useCategoryTabsStore } from './categories-tabs-store';
import { useDialogStore } from './dialog';
import { useLoadingStore } from './loading';
import { useSidebarStore } from './sidebar';
import { useSignupStore } from './signup';
import { ITemplate } from '@/types/template';

const useEmployeeStore = createEntityStore<IEmployee>('employees');
const useAttendanceStore = createEntityStore<IAttendance>('attendance');
const useRolesStore = createEntityStore<IRole>('roles');
const useLeaveStore = createEntityStore<ILeave>('leaves');
const useLeavePendigsStore = createEntityStore<ILeave>('leaves-pendings');
const useLeaveTypeStore = createEntityStore<ILeaveType>('leaveTypes');
const useHolidaysStore = createEntityStore<IHoliday>('holidays');
const useDepartmentsStore = createEntityStore<IDepartment>('department');
const useRatingStore = createEntityStore<IRatings>('rating');
const useValuesStore = createEntityStore<IValue>('values');
const useDesignationStore = createEntityStore<IDesignation>('designation');
const useProjectsStore = createEntityStore<IProject>('projects');
const useTaskStore = createEntityStore<ITask>('task');
const usePoliciesStore = createEntityStore<IPolicy>('policies');
const usePoliciesCategoryStore = createEntityStore<ICategories>('policiesCategory');
const useCategoriesStore = createEntityStore<ICategories>('categories');
const useRatingManagementStore = createEntityStore<IRatings>('ratingManagement');
const useRatingFactorsStore = createEntityStore<IRatingFactor>('ratingFactore');
const useDesignationOptionsStore = createEntityStore<IDesignation>('designationOptions');
const useDepartmentRatingFactorStore = createEntityStore<IDepartmentRatingFactor>('designationOptions');
const useMyRatingStore = createEntityStore<IRMyRating>('myRating');
const useTimelinesStore = createEntityStore<any>('timelines');
const useFactorStore = createEntityStore<IRatingFactor>('factor');
const useManageLeaveTypeStore = createEntityStore<ILeaveType>('manageLeaveTypes');
const useLeaveBalanceStore = createEntityStore<ILeaveBalance>('leave-balance');
const useDocumentsStore = createEntityStore<IDocuments>('documents');
const useLeaveRulesStore = createEntityStore<INoticeRule>('leave-rules');
const useWorkShiftStore = createEntityStore<IWorkShift>('work-shift');
const useSalaryStructureStore = createEntityStore<ISalaryStructure>('salary-structure');
const useSalaryStore = createEntityStore<ISalary>('salary');
const useAssetsStore = createEntityStore<IRAssets>('assets');
const useIncentivesStore = createEntityStore<IIncentive>('incentives');
const useWeeklyAttendanceChartStore = createEntityStore<IWeeklyData>('weekly-attendance-chart');
const useClientsStore = createEntityStore<IOrganization>('clients');
const usePermissionsStore = createEntityStore<IRolePermission>('permissions');
const usePlansStore = createEntityStore<IOrganizationPlan>('plans');
const useCardsStore = createEntityStore<ICardList>('cards');
const useProfileStore = createEntityStore<IProfile>('profile');
const useJobsStore = createEntityStore<IJobs>('jobs');
const useApplicationsStore = createEntityStore<IApplicationsType>('applications');
const useRoundStore = createEntityStore<IInterviewRounds>('applications-rounds');
const useReferenceCodeStore = createEntityStore<IReferenceCode>('reference-code');
const useExpensesStore = createEntityStore<IExpenses>('expenses');
const useSecurityStore = createEntityStore<IUserSession>('security');
const usePaymentStore = createEntityStore<ITransaction>('transactions');
const useTemplatesStore = createEntityStore<ITemplate>('templates');
const useLeaveBalanceLogsStore = createEntityStore<any>('leave-balance-logs');

const resetStore = () => {
  useWeeklyAttendanceChartStore.getState().reset?.();
  useAlertStore.getState().reset?.();
  useAuthStore.getState().reset?.();
  useDialogStore.getState().reset?.();
  useLoadingStore.getState().reset?.();
  useSidebarStore.getState().reset?.();
  useCategoryTabsStore.getState().reset?.();
  useEmployeeStore.getState().reset?.();
  useAttendanceStore.getState().reset?.();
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
  useFactorStore.getState().reset?.();
  useManageLeaveTypeStore.getState().reset?.();
  useLeaveBalanceStore.getState().reset?.();
  useDocumentsStore.getState().reset?.();
  useLeaveRulesStore.getState().reset?.();
  useWorkShiftStore.getState().reset?.();
  useLeavePendigsStore.getState().reset?.();
  useSalaryStructureStore.getState().reset?.();
  useSalaryStore.getState().reset?.();
  useAssetsStore.getState().reset?.();
  useIncentivesStore.getState().reset?.();
  useClientsStore.getState().reset?.();
  usePermissionsStore.getState().reset?.();
  usePlansStore.getState().reset?.();
  useTaskStore.getState().reset?.();
  useCardsStore.getState().reset?.();
  useProfileStore.getState().reset?.();
  useJobsStore.getState().reset?.();
  useApplicationsStore.getState().reset?.();
  useRoundStore.getState().reset?.();
  useReferenceCodeStore.getState().reset?.();
  useExpensesStore.getState().reset?.();
  useSecurityStore.getState().reset?.();
  usePaymentStore.getState().reset?.();
  useTemplatesStore.getState().reset?.();
  useLeaveBalanceLogsStore.getState().reset?.();
};

const resetStoreWithoutAuth = () => {
  useRoundStore.getState().reset?.();
  useWeeklyAttendanceChartStore.getState().reset?.();
  useAlertStore.getState().reset?.();
  useDialogStore.getState().reset?.();
  useLoadingStore.getState().reset?.();
  useSidebarStore.getState().reset?.();
  useCategoryTabsStore.getState().reset?.();
  useEmployeeStore.getState().reset?.();
  useAttendanceStore.getState().reset?.();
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
  useFactorStore.getState().reset?.();
  useManageLeaveTypeStore.getState().reset?.();
  useLeaveBalanceStore.getState().reset?.();
  useDocumentsStore.getState().reset?.();
  useLeaveRulesStore.getState().reset?.();
  useWorkShiftStore.getState().reset?.();
  useLeavePendigsStore.getState().reset?.();
  useSalaryStructureStore.getState().reset?.();
  useSalaryStore.getState().reset?.();
  useAssetsStore.getState().reset?.();
  useIncentivesStore.getState().reset?.();
  useJobsStore.getState().reset?.();
  useApplicationsStore.getState().reset?.();
  useReferenceCodeStore.getState().reset?.();
  useExpensesStore.getState().reset?.();
  useSecurityStore.getState().reset?.();
  usePaymentStore.getState().reset?.();
  useTemplatesStore.getState().reset?.();
  useLeaveBalanceLogsStore.getState().reset?.();
};

export {
  resetStore,
  resetStoreWithoutAuth,
  useAlertStore,
  useApplicationsStore,
  useAssetsStore,
  useAttendanceStore,
  useAuthStore,
  useCardsStore,
  useCategoriesStore,
  useCategoryTabsStore,
  useClientsStore,
  useDepartmentRatingFactorStore,
  useDepartmentsStore,
  useDesignationOptionsStore,
  useDesignationStore,
  useDialogStore,
  useDocumentsStore,
  useEmployeeStore,
  useExpensesStore,
  useFactorStore,
  useHolidaysStore,
  useIncentivesStore,
  useJobsStore,
  useLeaveBalanceStore,
  useLeavePendigsStore,
  useLeaveRulesStore,
  useLeaveStore,
  useLeaveTypeStore,
  useLoadingStore,
  useManageLeaveTypeStore,
  useMyRatingStore,
  usePaymentStore,
  usePermissionsStore,
  usePlansStore,
  usePoliciesCategoryStore,
  usePoliciesStore,
  useProfileStore,
  useProjectsStore,
  useRatingFactorsStore,
  useRatingManagementStore,
  useRatingStore,
  useReferenceCodeStore,
  useRolesStore,
  useRoundStore,
  useSalaryStore,
  useSalaryStructureStore,
  useSecurityStore,
  useSidebarStore,
  useSignupStore,
  useTaskStore,
  useTimelinesStore,
  useValuesStore,
  useWeeklyAttendanceChartStore,
  useWorkShiftStore,
  useTemplatesStore,
  useLeaveBalanceLogsStore,
};
