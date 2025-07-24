import { lazyLoad } from '@/utils/loadable';
import { Paths } from '@/constants';
import ModuleLoader from '@/components/common/loaders/module-loader';
import { UserModel } from '@/types/auth';
import MainLayout from '@/features/layouts/main-layout';

const SalaryPage = lazyLoad(
  () => import('@/features/salary/page'),
  (module) => module.default,
  {
    fallback: <ModuleLoader />,
  },
);

const SalaryDetail = lazyLoad(
  () => import('@/features/salary/components/edit-salary'),
  (module) => module.default,
  {
    fallback: <ModuleLoader />,
  },
);

export const salaryRoutes = [
  {
    path: Paths.SALARY,
    element: <SalaryPage />,
    layout: MainLayout,
    guard: (user: UserModel, isAuthenticated: boolean) =>
      isAuthenticated && ['ORGANIZATION', 'EMPLOYEE'].includes(user?.role?.code ?? ''),
    redirectRoute: Paths.LOGIN,
  },
  {
    path: Paths.SALARY_DETAIL,
    element: <SalaryDetail />,
    layout: MainLayout,
    guard: (user: UserModel, isAuthenticated: boolean) =>
      isAuthenticated && ['ORGANIZATION','EMPLOYEE'].includes(user?.role?.code ?? ''),
    redirectRoute: Paths.LOGIN,
  },
];
