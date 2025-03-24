import { lazyLoad } from '@/utils/loadable';
import { Paths } from '@/constants';
import ModuleLoader from '@/components/common/loaders/module-loader';
import { UserModel } from '@/types/auth';
import MainLayout from '@/features/layouts/main-layout';

const LeavesPage = lazyLoad(
  () => import('@/features/leaves/page'),
  (module) => module.default,
  {
    fallback: <ModuleLoader />,
  },
);

export const leavesRoutes = [
  {
    path: Paths.LEAVES_LIST,
    element: <LeavesPage />,
    layout: MainLayout,
    guard: (user: UserModel, isAuthenticated: boolean) =>
      isAuthenticated && ['SUPER_ADMIN'].includes(user?.role?.code ?? ''),
    redirectRoute: Paths.LOGIN,
  },
  {
    path: Paths.LEAVES,
    element: <LeavesPage />,
    layout: MainLayout,
    guard: (user: UserModel, isAuthenticated: boolean) =>
      isAuthenticated && ['EMPLOYEE'].includes(user?.role?.code ?? ''),
    redirectRoute: Paths.LOGIN,
  },
];
