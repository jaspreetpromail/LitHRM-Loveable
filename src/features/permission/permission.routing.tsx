import { lazyLoad } from '@/utils/loadable';
import { Paths } from '@/constants';
import ModuleLoader from '@/components/common/loaders/module-loader';
import { UserModel } from '@/types/auth';
import MainLayout from '@/features/layouts/main-layout';

const PermissinPage = lazyLoad(
  () => import('@/features/permission/page'),
  (module) => module.default,
  {
    fallback: <ModuleLoader />,
  },
);

const AddPage = lazyLoad(
  () => import('@/features/permission/components/add-edit-permissions'),
  (module) => module.default,
  {
    fallback: <ModuleLoader />, 
  },
);

export const permissionRoutes = [
  {
    path: Paths.PERMISSION,
    element: <PermissinPage />,
    layout: MainLayout,
    guard: (user: UserModel, isAuthenticated: boolean) =>
      isAuthenticated && ['SUPER_ADMIN', 'ORGANIZATION'].includes(user?.role?.code ?? ''),
    redirectRoute: Paths.LOGIN, 
  },
  {
    path: Paths.PERMISSION_ADD,
    element: <AddPage />,
    layout: MainLayout,
    guard: (user: UserModel, isAuthenticated: boolean) =>
      isAuthenticated && ['SUPER_ADMIN', 'ORGANIZATION'].includes(user?.role?.code ?? ''),
    redirectRoute: Paths.LOGIN,
  },
  {
    path: Paths.PERMISSION_EDIT,
    element: <AddPage />,
    layout: MainLayout,
    guard: (user: UserModel, isAuthenticated: boolean) =>
      isAuthenticated && ['SUPER_ADMIN', 'ORGANIZATION'].includes(user?.role?.code ?? ''),
    redirectRoute: Paths.LOGIN,
  },
];
