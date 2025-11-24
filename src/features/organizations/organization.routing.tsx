import { lazyLoad } from '@/utils/loadable';
import { Paths } from '@/constants';
import ModuleLoader from '@/components/common/loaders/module-loader';

const SignUpPage = lazyLoad(
  () => import('@/features/organizations/sign-up/page'),
  (module) => module.default,
  {
    fallback: <ModuleLoader />,
  },
);

const PlansPage = lazyLoad(
  () => import('@/features/organizations/plans/page'),
  (module) => module.default,
  {
    fallback: <ModuleLoader />,
  },
);

const PlanDetailsPage = lazyLoad(
  () => import('@/features/organizations/plans-detail/page'),
  (module) => module.default,
  {
    fallback: <ModuleLoader />,
  },
);

export const organizationRoutes = [
  {
    path: Paths.ORGANIZATION_SIGNUP,
    element: <SignUpPage />,
    // layout: AuthLayout,
    // guard: (user: UserModel, isAuthenticated: boolean) => !isAuthenticated && !user,
    redirectRoute: Paths.LOGIN,
  },
  {
    path: Paths.PLANS,
    element: <PlansPage />,
    redirectRoute: Paths.LOGIN,
  },
  {
    path: Paths.PLAN_DETAILS,
    element: <PlanDetailsPage />,
    redirectRoute: Paths.LOGIN,
  },
];
