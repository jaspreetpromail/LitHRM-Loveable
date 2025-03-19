import ModuleLoader from '@/components/common/loaders/module-loader';
import { Paths } from '@/constants';
import { lazyLoad } from '@/utils/loadable';
import MainLayout from '@/features/layouts/main-layout';
import { UserModel } from '@/types/auth';

const LeaveTypesPage = lazyLoad(
    () => import('@/features/leave-types/page'),
    (module) => module.default,
    {
      fallback: <ModuleLoader />,
    },
  );
  
  export const leaveTypesRoutes = [
    {
      path: Paths.LEAVE_TYPES,
      element: <LeaveTypesPage />,
      layout: MainLayout,
      guard: (user: UserModel, isAuthenticated: boolean) =>
        isAuthenticated && ['SUPER_ADMIN'].includes(user?.role?.code ?? ''),
      redirectRoute: Paths.LOGIN,
    },
  ];