import ModuleLoader from '@/components/common/loaders/module-loader';
import { Paths } from '@/constants';
import { lazyLoad } from '@/utils/loadable';
import MainLayout from '@/features/layouts/main-layout';
import { UserModel } from '@/types/auth';

const LeaveNoticeRulePage = lazyLoad(
  () => import('@/features/leave-notice-rule/page'),
  (module) => module.default,
  {
    fallback: <ModuleLoader />,
  },
);

export const leaveNoticeRuleRoutes = [
  {
    path: Paths.LEAVE_NOTICE_RULE,
    element: <LeaveNoticeRulePage />,
    layout: MainLayout,
    guard: (user: UserModel, isAuthenticated: boolean) =>
      isAuthenticated && ['ORGANIZATION', 'EMPLOYEE'].includes(user?.role?.code ?? ''),
    redirectRoute: Paths.LOGIN,
  },
];

