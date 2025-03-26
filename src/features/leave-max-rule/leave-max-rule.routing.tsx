import ModuleLoader from '@/components/common/loaders/module-loader';
import { Paths } from '@/constants';
import { lazyLoad } from '@/utils/loadable';
import MainLayout from '@/features/layouts/main-layout';
import { UserModel } from '@/types/auth';

const LeaveMaxRulePage = lazyLoad(
  () => import('@/features/leave-max-rule/page'),
  (module) => module.default,
  {
    fallback: <ModuleLoader />,
  },
);

export const leaveMaxRuleRoutes = [
  {
    path: Paths.LEAVE_MAX_RULE,
    element: <LeaveMaxRulePage />,
    layout: MainLayout,
    guard: (user: UserModel, isAuthenticated: boolean) =>
      isAuthenticated && ['SUPER_ADMIN'].includes(user?.role?.code ?? ''),
    redirectRoute: Paths.LOGIN,
  },
];
