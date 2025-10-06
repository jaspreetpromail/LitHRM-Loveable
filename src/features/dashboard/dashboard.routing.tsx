import { lazyLoad } from '@/utils/loadable';
import { Paths } from '@/constants';
import ModuleLoader from '@/components/common/loaders/module-loader';
import { UserModel } from '@/types/auth';
import MainLayout from '@/features/layouts/main-layout';
// import { PermissionsVerificationGuardLayout } from '../shared/permission';

const DashboardPage = lazyLoad(
  () => import('@/features/dashboard/page'),
  (module) => module.default,
  {
    fallback: <ModuleLoader />,
  },
);

// const EmployeeProfilePage = lazyLoad(
//   () => import('@/features/shared/header/components/employee-profile'),
//   (module) => module.default,
//   {
//     fallback: <ModuleLoader />,
//   },
// );


export const dashboardRoutes = [
  {
    path: Paths.DASHBOARD,
    element: <DashboardPage />,
    layout: MainLayout,
    guard: (_: UserModel, isAuthenticated: boolean) => isAuthenticated,
    redirectRoute: Paths.LOGIN,
  },
  //  {
  //   path: Paths.EMPLOYEE_PROFILE,
  //   element: <EmployeeProfilePage />,
  //   layout: MainLayout,
  //   guard: (_: UserModel, isAuthenticated: boolean) => isAuthenticated,
  //   redirectRoute: Paths.LOGIN,
  // },
  // {
  //   path: Paths.DASHBOARD,
  //   element: <DashboardPage />,
  //   layout: MainLayout,
  //   guard: (user: UserModel, isAuthenticated: boolean) =>
  //     isAuthenticated && ['ORGANIZATION', 'SUB_ADMIN', 'CUSTOMER'].includes(user?.role?.code ?? ''),
  //   redirectRoute: Paths.LOGIN,
  //   children: [
  //     {
  //       path: Paths.PROFILE,
  //       element: lazyLoad(
  //         () => import('@/features/profile/page'),
  //         (module) => module.default,
  //       ),
  //       redirectRoute: Paths.LOGIN,
  //       guard: (user: UserModel, isAuthenticated: boolean) => isAuthenticated,
  //     },
  //     {
  //       path: Paths.SETTINGS,
  //       element: lazyLoad(
  //         () => import('@/features/settings/page'),
  //         (module) => module.default,
  //       ),
  //       redirectRoute: Paths.LOGIN,
  //       guard: (user: UserModel, isAuthenticated: boolean) => isAuthenticated,
  //     },
  //   ],
  // },
];
