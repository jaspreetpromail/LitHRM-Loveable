import { lazyLoad } from '@/utils/loadable';
import { Paths } from '@/constants';
import ModuleLoader from '@/components/common/loaders/module-loader';
import OrganizationAuthLayout from '../layouts/organization-auth-layout';

const SignUpPage = lazyLoad(
  () => import('@/features/organizations/sign-up/page'),
  (module) => module.default,
  {
    fallback: <ModuleLoader />,
  },
);

const VerifyAccountPage = lazyLoad(
  () => import('@/features/organizations/verify-account/page'),
  (module) => module.default,
  {
    fallback: <ModuleLoader size="screen" />,
  },
);

const PlansPage = lazyLoad(
  () => import('@/features/organizations/plans/page'),
  (module) => module.default,
  {
    fallback: <ModuleLoader />,
  },
);

const BuyPlanPage = lazyLoad(
  () => import('@/features/organizations/buy-plan/page'),
  (module) => module.default,
  {
    fallback: <ModuleLoader />,
  },
);

export const organizationRoutes = [
  {
    path: Paths.ORGANIZATION_SIGNUP,
    layout: OrganizationAuthLayout,
    element: <SignUpPage />,
    redirectRoute: Paths.LOGIN,
  },
  {
    path: Paths.VERIFY_ACCOUNT,
    layout: OrganizationAuthLayout,
    element: <VerifyAccountPage />,
    redirectRoute: Paths.LOGIN,
  },
  {
    path: Paths.ORGANIZATION_PLANS,
    element: <PlansPage />,
    redirectRoute: Paths.LOGIN,
  },
  {
    path: Paths.BUY_PLAN,
    element: <BuyPlanPage />,
    redirectRoute: Paths.LOGIN,
  },
];
