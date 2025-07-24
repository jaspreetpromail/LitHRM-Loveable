import { lazyLoad } from '@/utils/loadable';
import { Paths } from '@/constants';
import ModuleLoader from '@/components/common/loaders/module-loader';
import { UserModel } from '@/types/auth';
import MainLayout from '@/features/layouts/main-layout';

const DesignationPage = lazyLoad(
  () => import('@/features/designation/page'),
  (module) => module.default,
  {
    fallback: <ModuleLoader />,
  },
);

export const designationRoutes = [
  {
    path: Paths.DESIGNATION,
    element: <DesignationPage />,
    layout: MainLayout,
    guard: (user: UserModel, isAuthenticated: boolean) =>
      isAuthenticated && ['ORGANIZATION', 'EMPLOYEE'].includes(user?.role?.code ?? ''),
    redirectRoute: Paths.LOGIN,
  },
];
 