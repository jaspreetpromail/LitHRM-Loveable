import ModuleLoader from '@/components/common/loaders/module-loader';
import { Paths } from '@/constants';
import { lazyLoad } from '@/utils/loadable';
import MainLayout from '@/features/layouts/main-layout';
import { UserModel } from '@/types/auth';

const AssetsPage = lazyLoad(
  () => import('@/features/assets/page'),
  (module) => module.default,
  {
    fallback: <ModuleLoader />,
  },
);

export const assetsRoutes = [
  {
    path: Paths.ASSETS,
    element: <AssetsPage />,
    layout: MainLayout,
    guard: (user: UserModel, isAuthenticated: boolean) => isAuthenticated,
    redirectRoute: Paths.LOGIN,
  },
];
