import { lazyLoad } from '@/utils/loadable';
import { Paths } from '@/constants';
import ModuleLoader from '@/components/common/loaders/module-loader';
import { UserModel } from '@/types/auth';
import MainLayout from '@/features/layouts/main-layout';

const DepartmentPage = lazyLoad(
  () => import('@/features/department/page'),
  (module) => module.default,
  {
    fallback: <ModuleLoader />,
  },
);
const AddDepartment = lazyLoad(
  () => import('@/features/department/components/add-department'),
  (module) => module.default,
  {
    fallback: <ModuleLoader />,
  },
);

export const departmentRoutes = [  
  {
    path: Paths.DEPARTMENT,
    element: <DepartmentPage />,
    layout: MainLayout,
    guard: (user: UserModel, isAuthenticated: boolean) => isAuthenticated && !!user,
    redirectRoute: Paths.LOGIN,
  },
  
  {
    path: Paths.ADD_DEPARTMENT,
    element: <AddDepartment />,
    layout: MainLayout,
    guard: (user: UserModel, isAuthenticated: boolean) => isAuthenticated && !!user,
    redirectRoute: Paths.LOGIN,
  },
];
