import { lazyLoad } from '@/utils/loadable';
import { Paths } from '@/constants';
import ModuleLoader from '@/components/common/loaders/module-loader';
import { UserModel } from '@/types/auth';
import MainLayout from '@/features/layouts/main-layout';

const RatingPage = lazyLoad(
  () => import('@/features/rating/page'),
  (module) => module.default,
  {
    fallback: <ModuleLoader />,
  },
);

export const RatingRoutes = [
  {
    path: Paths.RATING,
    element: <RatingPage />,
    layout: MainLayout,
    guard: (user: UserModel, isAuthenticated: boolean) => isAuthenticated && !!user,
    redirectRoute: Paths.LOGIN,
  },
  
];
