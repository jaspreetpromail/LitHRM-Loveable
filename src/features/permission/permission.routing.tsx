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
  () => import('@/features/permission/add-permissions'),
  (module) => module.default,
  {
    fallback: <ModuleLoader />,
  },
);

const EditPage = lazyLoad(
  () => import('@/features/permission/add-permissions'),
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
      isAuthenticated && ['SUPER_ADMIN'].includes(user?.role?.code ?? ''),
    redirectRoute: Paths.LOGIN,
  },
  {
    path: Paths.PERMISSION_ADD,
    element: <AddPage />,
    layout: MainLayout,
    guard: (user: UserModel, isAuthenticated: boolean) =>
      isAuthenticated && ['SUPER_ADMIN'].includes(user?.role?.code ?? ''),
    redirectRoute: Paths.LOGIN,
  },
  {
    path: Paths.PERMISSION_EDIT,
    element: <EditPage />,
    layout: MainLayout,
    guard: (user: UserModel, isAuthenticated: boolean) =>
      isAuthenticated && ['SUPER_ADMIN'].includes(user?.role?.code ?? ''),
    redirectRoute: Paths.LOGIN,
  },
];
