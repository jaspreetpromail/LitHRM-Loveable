import { lazyLoad } from '@/utils/loadable';
import { Paths } from '@/constants';
import ModuleLoader from '@/components/common/loaders/module-loader';
import { UserModel } from '@/types/auth';
import MainLayout from '@/features/layouts/main-layout';

const SalaryStructurePage = lazyLoad(
  () => import('@/features/salary-structure/page'),
  (module) => module.default,
  {
    fallback: <ModuleLoader />,
  },
);

const SalaryStructureDetail = lazyLoad(
  () => import('@/features/salary-structure/components/salary-structure-detail'),
  (module) => module.default,
  {
    fallback: <ModuleLoader />,
  },
);

export const salaryStructureRoutes = [
  {
    path: Paths.SALARY_STRUCTURE,
    element: <SalaryStructurePage />,
    layout: MainLayout,
    guard: (user: UserModel, isAuthenticated: boolean) =>
      isAuthenticated && ['ORGANIZATION', 'EMPLOYEE'].includes(user?.role?.code ?? ''),
    redirectRoute: Paths.LOGIN,
  },
  {
    path: Paths.SALARY_STRUCTURE_DETAIL,
    element: <SalaryStructureDetail />,
    layout: MainLayout,
    guard: (user: UserModel, isAuthenticated: boolean) =>
      isAuthenticated && ['ORGANIZATION', 'EMPLOYEE'].includes(user?.role?.code ?? ''),
    redirectRoute: Paths.LOGIN,
  },
];
