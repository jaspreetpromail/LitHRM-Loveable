import ModuleLoader from '@/components/common/loaders/module-loader';
import { Paths } from '@/constants';
import { lazyLoad } from '@/utils/loadable';
import MainLayout from '@/features/layouts/main-layout';
import { UserModel } from '@/types/auth';

const LeaveBalancePage = lazyLoad(
  () => import('@/features/leave-balance/page'),
  (module) => module.default,
  {
    fallback: <ModuleLoader />,
  },
);

export const leaveBalenceRoutes = [  
  {
    path: Paths.LEAVE_BALANCE,
    element: <LeaveBalancePage />,
    layout: MainLayout,
    guard: (user: UserModel, isAuthenticated: boolean) =>
      isAuthenticated && ['ORGANIZATION', 'EMPLOYEE'].includes(user?.role?.code ?? ''),
    redirectRoute: Paths.LOGIN,
  },
];
