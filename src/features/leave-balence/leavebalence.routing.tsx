import ModuleLoader from '@/components/common/loaders/module-loader';
import { Paths } from '@/constants';
import { lazyLoad } from '@/utils/loadable';
import MainLayout from '@/features/layouts/main-layout';
import { UserModel } from '@/types/auth';

const LeaveBalencePage = lazyLoad(
    () => import('@/features/leave-balence/page'),
    (module) => module.default,
    {
      fallback: <ModuleLoader />,
    },
  );
  
  export const leaveBalenceRoutes = [
    {
      path: Paths.LEAVE_BALENCE,
      element: <LeaveBalencePage />,
      layout: MainLayout,
      guard: (user: UserModel, isAuthenticated: boolean) =>
        isAuthenticated && ['SUPER_ADMIN'].includes(user?.role?.code ?? ''),
      redirectRoute: Paths.LOGIN,
    },
  ];