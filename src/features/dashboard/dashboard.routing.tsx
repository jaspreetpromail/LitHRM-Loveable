import ModuleLoader from '@/components/common/loaders/module-loader';
import { Paths } from '@/constants';
import { UserModel } from '@/types/auth';
import { lazyLoad } from '@/utils/loadable';
import { SubscriptionGuardedLayout } from '../guards/subscription-guard';

const DashboardPage = lazyLoad(
  () => import('@/features/dashboard/page'),
  (module) => module.default,
  {
    fallback: <ModuleLoader />,
  },
);

export const dashboardRoutes = [
  {
    path: Paths.DASHBOARD,
    element: <DashboardPage />,
    layout: SubscriptionGuardedLayout,
    guard: (_: UserModel, isAuthenticated: boolean) => isAuthenticated,
    redirectRoute: Paths.LOGIN,
  },
];
