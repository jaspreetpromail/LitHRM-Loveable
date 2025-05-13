import { lazyLoad } from '@/utils/loadable';
import { Paths } from '@/constants';
import ModuleLoader from '@/components/common/loaders/module-loader';
import { UserModel } from '@/types/auth';
import MainLayout from '@/features/layouts/main-layout';

const AttendancePage = lazyLoad(
  () => import('@/features/attendance/page'),
  (module) => module.default,
  {
    fallback: <ModuleLoader />,
  },
);

export const attendanceRoutes = [
  {
    path: Paths.ATTENDANCE,
    element: <AttendancePage />,
    layout: MainLayout,
    guard: (user: UserModel, isAuthenticated: boolean) =>
      isAuthenticated && ['ORGANIZATION', 'EMPLOYEE'].includes(user?.role?.code ?? ''),
    redirectRoute: Paths.LOGIN,
  },
];
