import { lazyLoad } from '@/utils/loadable';
import { Paths } from '@/constants';
import ModuleLoader from '@/components/common/loaders/module-loader';
import { UserModel } from '@/types/auth';
import MainLayout from '@/features/layouts/main-layout';

const ProjectTaskPage = lazyLoad(
  () => import('@/features/project-task/page'),
  (module) => module.default,
  {
    fallback: <ModuleLoader />,
  },
);

export const projectTaskRoutes = [
  {
    path: Paths.PROJECT_TASK,
    element: <ProjectTaskPage />,
    layout: MainLayout,
    guard: (user: UserModel, isAuthenticated: boolean) =>
      isAuthenticated,
    redirectRoute: Paths.LOGIN,
  },
];
