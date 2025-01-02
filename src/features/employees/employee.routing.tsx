import { lazyLoad } from '@/utils/loadable';
import { Paths } from '@/constants';
import ModuleLoader from '@/components/common/loaders/module-loader';
import { UserModel } from '@/types/auth';
import MainLayout from '@/features/layouts/main-layout';

const EmployeesPage = lazyLoad(
  () => import('@/features/employees/page'),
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
    guard: (user: UserModel, isAuthenticated: boolean) => isAuthenticated && !!user,
    redirectRoute: Paths.LOGIN,
    children: [
      {
        path: Paths.ADD_EMPLOYEE,
        element: lazyLoad(
          () => import('@/features/employees/add-employee/page'),
          (module) => module.default,
        ),
        redirectRoute: Paths.LOGIN,
        guard: (user: UserModel, isAuthenticated: boolean) => isAuthenticated,
      },
    ],
  },
];
