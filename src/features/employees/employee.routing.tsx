import ModuleLoader from '@/components/common/loaders/module-loader';
import { Paths } from '@/constants';
import MainLayout from '@/features/layouts/main-layout';
import { UserModel } from '@/types/auth';
import { lazyLoad } from '@/utils/loadable';

const EmployeesPage = lazyLoad(
  () => import('@/features/employees/page'),
  (module) => module.default,
  {
    fallback: <ModuleLoader />,
  },
);
const AddEmployeesPage = lazyLoad(
  () => import('@/features/employees/add-employee/page'),
  (module) => module.default,
  {
    fallback: <ModuleLoader />,
  },
);
const EmployeeDetails = lazyLoad(
  () => import('@/features/employees/employee-details/page'),
  (module) => module.default,
  {
    fallback: <ModuleLoader />,
  },
);

export const employeeRoutes = [
  {
    path: Paths.EMPLOYEES,
    element: <EmployeesPage />,
    layout: MainLayout,
    guard: (user: UserModel, isAuthenticated: boolean) =>
      isAuthenticated,
    redirectRoute: Paths.LOGIN,
  },
  {
    path: Paths.ADD_EMPLOYEE,
    element: <AddEmployeesPage />,
    layout: MainLayout,
    guard: (user: UserModel, isAuthenticated: boolean) =>
      isAuthenticated,
    redirectRoute: Paths.LOGIN,
  },
  {
    path: Paths.EDIT_EMPLOYEE,
    element: <AddEmployeesPage />,
    layout: MainLayout,
    guard: (user: UserModel, isAuthenticated: boolean) =>
      isAuthenticated,
    redirectRoute: Paths.LOGIN,
  },
  {
    path: Paths.EMPLOYEE_DETAILS, 
    element: <EmployeeDetails  />,
    layout: MainLayout,
    guard: (user: UserModel, isAuthenticated: boolean) =>
      isAuthenticated,
    redirectRoute: Paths.LOGIN,
  },
];
