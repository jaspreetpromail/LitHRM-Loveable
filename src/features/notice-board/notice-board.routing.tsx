import { lazyLoad } from '@/utils/loadable';
import { Paths } from '@/constants';
import ModuleLoader from '@/components/common/loaders/module-loader';
import { UserModel } from '@/types/auth';
import MainLayout from '@/features/layouts/main-layout';

const NoticeBoardPage = lazyLoad(
  () => import('@/features/notice-board/page'),
  (module) => module.default,
  {
    fallback: <ModuleLoader />,
  },
);

export const noticeBoardRoutes = [
  {
    path: Paths.NOTICE_BOARD,
    element: <NoticeBoardPage />,
    layout: MainLayout,
    guard: (user: UserModel, isAuthenticated: boolean) => isAuthenticated && !!user,
    redirectRoute: Paths.LOGIN,
  },
];
