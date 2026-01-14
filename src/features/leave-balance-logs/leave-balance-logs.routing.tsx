import ModuleLoader from '@/components/common/loaders/module-loader';
import { Paths } from '@/constants';
import { lazyLoad } from '@/utils/loadable';
import MainLayout from '@/features/layouts/main-layout';
import { UserModel } from '@/types/auth';

const LeaveBalanceLogsPage = lazyLoad(
  () => import('@/features/leave-balance-logs/page'),
  (module) => module.default,
  {
    fallback: <ModuleLoader />,
  },
);

export const leaveBalanceLogsRoutes = [
  {
    path: Paths.LEAVE_BALANCE_LOGS,
    element: <LeaveBalanceLogsPage />,
    layout: MainLayout,
    guard: (user: UserModel, isAuthenticated: boolean) =>
      isAuthenticated,
    redirectRoute: Paths.LOGIN,
  },
];
