import { lazyLoad } from '@/utils/loadable';
import { Paths } from '@/constants';
import ModuleLoader from '@/components/common/loaders/module-loader';
import { UserModel } from '@/types/auth';
import MainLayout from '@/features/layouts/main-layout';

const PoliciesPage = lazyLoad(
  () => import('@/features/policies/page'),
  (module) => module.default,
  {
    fallback: <ModuleLoader />,
  },
);

export const policiesRoutes = [
  {
    path: Paths.POLICIES,
    element: <PoliciesPage />,
    layout: MainLayout,
    guard: (user: UserModel, isAuthenticated: boolean) =>
      isAuthenticated && ['SUPER_ADMIN', 'EMPLOYEE'].includes(user?.role?.code ?? ''),
    redirectRoute: Paths.LOGIN,
  },
];
