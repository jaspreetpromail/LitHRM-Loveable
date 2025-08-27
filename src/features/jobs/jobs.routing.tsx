import ModuleLoader from '@/components/common/loaders/module-loader';
import { Paths } from '@/constants';
import { lazyLoad } from '@/utils/loadable';
import MainLayout from '@/features/layouts/main-layout';
import { UserModel } from '@/types/auth';

const JobsPage = lazyLoad(
  () => import('@/features/jobs/page'),
  (module) => module.default,
  {
    fallback: <ModuleLoader />,
  },
);

const JobsDetails = lazyLoad(
  () => import('@/features/jobs/component/jobs-details'),
  (module) => module.default,
  {
    fallback: <ModuleLoader />, 
  },
);


export const jobsRoutes = [  
  { 
    path: Paths.JOBS,
    element: <JobsPage />,
    layout: MainLayout,
    guard: (user: UserModel, isAuthenticated: boolean) =>
      isAuthenticated,
    redirectRoute: Paths.LOGIN,
  },

    {
    path: Paths.JOBS_DETAILS, 
    element: <JobsDetails />,
    layout: MainLayout,
    guard: (user: UserModel, isAuthenticated: boolean) =>
      isAuthenticated,
    redirectRoute: Paths.LOGIN,
  },
];
