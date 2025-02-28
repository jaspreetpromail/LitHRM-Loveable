import { lazyLoad } from '@/utils/loadable';
import { Paths } from '@/constants';
import ModuleLoader from '@/components/common/loaders/module-loader';
import { UserModel } from '@/types/auth';
import MainLayout from '@/features/layouts/main-layout';

const LeaveApplyPage = lazyLoad(
  () => import('@/features/employee/leave-apply/page'),
  (module) => module.default,
  {
    fallback: <ModuleLoader />,
  },
);

export const leaveApplyRoutes = [
  {
    path: Paths.LEAVE_APPLY,
    element: <LeaveApplyPage />,
    layout: MainLayout,
    guard: (user: UserModel, isAuthenticated: boolean) => isAuthenticated && !!user,
    redirectRoute: Paths.LOGIN,
  },
];
