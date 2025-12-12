import { lazyLoad } from '@/utils/loadable';
import { Paths } from '@/constants';
import ModuleLoader from '@/components/common/loaders/module-loader';
import { UserModel } from '@/types/auth';
import MainLayout from '@/features/layouts/main-layout';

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
    layout: MainLayout,
    guard: (_: UserModel, isAuthenticated: boolean) => isAuthenticated,
    redirectRoute: Paths.LOGIN,
  },
];
