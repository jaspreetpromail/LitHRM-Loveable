import ModuleLoader from '@/components/common/loaders/module-loader';
import { Paths } from '@/constants';
import { lazyLoad } from '@/utils/loadable';
import MainLayout from '@/features/layouts/main-layout';
import { UserModel } from '@/types/auth';

const ApplicationsPage = lazyLoad(
  () => import('@/features/applications/page'),
  (module) => module.default,
  {
    fallback: <ModuleLoader />,
  },
);
const ApplicationDetails = lazyLoad(
  () => import('@/features/applications/components/application-details'),
  (module) => module.default,
  {
    fallback: <ModuleLoader />,
  },
);

export const applicationsRoutes = [
  {
    path: Paths.APPLICATIONS,
    element: <ApplicationsPage />,
    layout: MainLayout,
    guard: (user: UserModel, isAuthenticated: boolean) => isAuthenticated,
    redirectRoute: Paths.LOGIN,
  },
  {
    path: Paths.APPLICATIONS_DETAILS,
    element: <ApplicationDetails />,
    layout: MainLayout,
    guard: (user: UserModel, isAuthenticated: boolean) => isAuthenticated,
    redirectRoute: Paths.LOGIN,
  },
];
