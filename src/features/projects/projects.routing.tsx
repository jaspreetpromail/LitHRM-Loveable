import { lazyLoad } from '@/utils/loadable';
import { Paths } from '@/constants';
import ModuleLoader from '@/components/common/loaders/module-loader';
import { UserModel } from '@/types/auth';
import MainLayout from '@/features/layouts/main-layout';

const ProjectsPage = lazyLoad(
  () => import('@/features/projects/page'),
  (module) => module.default,
  {
    fallback: <ModuleLoader />,
  },
);

const ProjectsDetails = lazyLoad(
  () => import('@/features/projects/components/projects-details'),
  (module) => module.default,
  {
    fallback: <ModuleLoader />, 
  },
);

export const projectsRoutes = [
  {
    path: Paths.PROJECTS,
    element: <ProjectsPage />,
    layout: MainLayout,
    guard: (user: UserModel, isAuthenticated: boolean) =>
      isAuthenticated && ['ORGANIZATION', 'EMPLOYEE'].includes(user?.role?.code ?? ''),
    redirectRoute: Paths.LOGIN,
  },

  {
    path: Paths.PROJECTS_DETAILS,
    element: <ProjectsDetails />,
    layout: MainLayout,
    guard: (user: UserModel, isAuthenticated: boolean) =>
      isAuthenticated && ['ORGANIZATION', 'EMPLOYEE'].includes(user?.role?.code ?? ''),
    redirectRoute: Paths.LOGIN,
  },
];
