import { lazyLoad } from '@/utils/loadable';
import { Paths } from '@/constants';
import ModuleLoader from '@/components/common/loaders/module-loader';
import { UserModel } from '@/types/auth';
import MainLayout from '@/features/layouts/main-layout';

const OurRulesPage = lazyLoad(
  () => import('@/features/our-rules/page'),
  (module) => module.default,
  {
    fallback: <ModuleLoader />,
  },
);

export const ourRulesRoutes = [
  {
    path: Paths.OUR_RULES,
    element: <OurRulesPage />,
    layout: MainLayout,
    guard: (user: UserModel, isAuthenticated: boolean) => isAuthenticated && !!user,
    redirectRoute: Paths.LOGIN,
  },
];
