import { lazyLoad } from '@/utils/loadable';
import { Paths } from '@/constants';
import ModuleLoader from '@/components/common/loaders/module-loader';
import { UserModel } from '@/types/auth';
import MainLayout from '@/features/layouts/main-layout';

const SettingsPage = lazyLoad(
  () => import('@/features/Settings/page'),
  (module) => module.default,
  {
    fallback: <ModuleLoader />,
  },
);

export const settingsRoutes = [
  {
    path: Paths.SETTINGS,
    element: <SettingsPage />,
    layout: MainLayout,
    guard: (user: UserModel, isAuthenticated: boolean) => isAuthenticated,
    redirectRoute: Paths.LOGIN,
  },
];
