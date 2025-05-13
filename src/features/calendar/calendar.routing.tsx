import { lazyLoad } from '@/utils/loadable';
import { Paths } from '@/constants';
import ModuleLoader from '@/components/common/loaders/module-loader';
import { UserModel } from '@/types/auth';
import MainLayout from '@/features/layouts/main-layout';

const CalendarPage = lazyLoad(
  () => import('@/features/calendar/page'),
  (module) => module.default,
  {
    fallback: <ModuleLoader />,
  },
);

export const calendarRoutes = [
  {
    path: Paths.CALENDAR,
    element: <CalendarPage />,
    layout: MainLayout,
    guard: (user: UserModel, isAuthenticated: boolean) =>
      isAuthenticated && ['ORGANIZATION', 'EMPLOYEE'].includes(user?.role?.code ?? ''), 
    redirectRoute: Paths.LOGIN,
  },
];
