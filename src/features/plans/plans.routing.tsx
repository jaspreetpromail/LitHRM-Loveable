import { lazyLoad } from '@/utils/loadable';
import { Paths } from '@/constants';
import ModuleLoader from '@/components/common/loaders/module-loader';
import { UserModel } from '@/types/auth';
import MainLayout from '@/features/layouts/main-layout';

const PlansPage = lazyLoad(
  () => import('@/features/plans/page'),
  (module) => module.default,
  {
    fallback: <ModuleLoader />,
  },
);

export const plansRoutes = [
  {
    path: Paths.PLANS,
    element: <PlansPage />,
    layout: MainLayout,
    guard: (user: UserModel, isAuthenticated: boolean) =>
      isAuthenticated && ['SUPER_ADMIN'].includes(user?.role?.code ?? ''),
    redirectRoute: Paths.LOGIN,
  },
];
