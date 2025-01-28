import { lazyLoad } from '@/utils/loadable';
import { Paths } from '@/constants';
import ModuleLoader from '@/components/common/loaders/module-loader';
import { UserModel } from '@/types/auth';
import MainLayout from '@/features/layouts/main-layout';
import RatingFactors from '@/features/rating-factors/page';

const RatingPage = lazyLoad(
  () => import('@/features/rating-factors/page'),
  (module) => module.default,
  {
    fallback: <ModuleLoader />,
  },
);

export const RatingRoutes = [
  {
    path: Paths.RATING_FACTORS,
    element: <RatingFactors />,
    layout: MainLayout,
    guard: (user: UserModel, isAuthenticated: boolean) => isAuthenticated && !!user,
    redirectRoute: Paths.LOGIN,
  },
  
];
