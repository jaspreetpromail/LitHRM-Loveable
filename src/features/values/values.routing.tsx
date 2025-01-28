import { lazyLoad } from '@/utils/loadable';
import { Paths } from '@/constants';
import ModuleLoader from '@/components/common/loaders/module-loader';
import { UserModel } from '@/types/auth';
import MainLayout from '@/features/layouts/main-layout';
import Values from '@/features/values/page';

const ValuesPage = lazyLoad(
  () => import('@/features/values/page'),
  (module) => module.default,
  {
    fallback: <ModuleLoader />,
  },
);

export const ValuesRoutes = [
  {
    path: Paths.VALUES,
    element: <Values />,
    layout: MainLayout,
    guard: (user: UserModel, isAuthenticated: boolean) => isAuthenticated && !!user,
    redirectRoute: Paths.LOGIN,
  },
];
