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
    redirectRoute: Paths.LOGIN,
  },
  {
    path: Paths.ORGANIZATION_PLANS,
    element: <PlansPage />,
    redirectRoute: Paths.LOGIN,
  },
  {
    path: Paths.PLAN_DETAILS,
    element: <PlanDetailsPage />,
    redirectRoute: Paths.LOGIN,
  },
];
