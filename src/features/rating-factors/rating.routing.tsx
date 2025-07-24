import { lazyLoad } from '@/utils/loadable';
import { Paths } from '@/constants';
import ModuleLoader from '@/components/common/loaders/module-loader';
import { UserModel } from '@/types/auth';
import MainLayout from '@/features/layouts/main-layout';

const RatingFactorsPage = lazyLoad(
  () => import('@/features/rating-factors/page'),
  (module) => module.default,
  {
    fallback: <ModuleLoader />,
  },
);

export const ratingRoutes = [
  {
    path: Paths.RATING_FACTORS,
    element: <RatingFactorsPage />,
    layout: MainLayout,
    guard: (user: UserModel, isAuthenticated: boolean) =>
      isAuthenticated && ['ORGANIZATION', 'EMPLOYEE'].includes(user?.role?.code ?? ''),
    redirectRoute: Paths.LOGIN,
  },
];
