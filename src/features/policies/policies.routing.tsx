import { lazyLoad } from '@/utils/loadable';
import { Paths } from '@/constants';
import ModuleLoader from '@/components/common/loaders/module-loader';
import { UserModel } from '@/types/auth';
import MainLayout from '@/features/layouts/main-layout';

const PoliciesPage = lazyLoad(
  () => import('@/features/policies/page'),
  (module) => module.default,
  {
    fallback: <ModuleLoader />,
  },
);

const PoliciesDetails = lazyLoad(
  () => import('@/features/policies/components/detail'),
  (module) => module.default,
  {
    fallback: <ModuleLoader />,
  },
);

const AddPolicy = lazyLoad(
  () => import('@/features/policies/components/Add-policy'),
  (module) => module.default,
  {
    fallback: <ModuleLoader />,
  },
);
const EditPolicy = lazyLoad(
  () => import('@/features/policies/components/edit-policy'),
  (module) => module.default,
  {
    fallback: <ModuleLoader />,
  },
);


export const policiesRoutes = [
  {
    path: Paths.POLICIES,
    element: <PoliciesPage />,
    layout: MainLayout,
    guard: (user: UserModel, isAuthenticated: boolean) =>
      isAuthenticated && ['ORGANIZATION', 'EMPLOYEE'].includes(user?.role?.code ?? ''),
    redirectRoute: Paths.LOGIN, 
  },

  {
    path: Paths.POLICIES_DETAILS,
    element: <PoliciesDetails />,
    layout: MainLayout,
    guard: (user: UserModel, isAuthenticated: boolean) =>
      isAuthenticated && ['ORGANIZATION',"EMPLOYEE"].includes(user?.role?.code ?? ''),
    redirectRoute: Paths.LOGIN,
  },
  {
    path: Paths.POLICIES_EDIT,
    element: <EditPolicy />,
    layout: MainLayout,
    guard: (user: UserModel, isAuthenticated: boolean) =>
      isAuthenticated && ['ORGANIZATION'].includes(user?.role?.code ?? ''),
    redirectRoute: Paths.LOGIN,
  },
  {
    path: Paths.ADD_POLICY,
    element: <AddPolicy/>,
    layout: MainLayout,
    guard: (user: UserModel, isAuthenticated: boolean) =>
      isAuthenticated && ['ORGANIZATION'].includes(user?.role?.code ?? ''),
    redirectRoute: Paths.LOGIN,
  },
];
