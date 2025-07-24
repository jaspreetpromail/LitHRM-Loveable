import ModuleLoader from '@/components/common/loaders/module-loader';
import { Paths } from '@/constants';
import MainLayout from '@/features/layouts/main-layout';
import { UserModel } from '@/types/auth';
import { lazyLoad } from '@/utils/loadable';

const CustomizationPage = lazyLoad(
  () => import('@/features/Customization/page'),
  (module) => module.default,
  {
    fallback: <ModuleLoader />,
  },
);

export const customizationRoutes = [
  {
    path: Paths.CUSTOMIZATION,
    element: <CustomizationPage />,
    layout: MainLayout,
    guard: (user: UserModel, isAuthenticated: boolean) =>
      isAuthenticated && ['ORGANIZATION', 'EMPLOYEE'].includes(user?.role?.code ?? ''),
    redirectRoute: Paths.LOGIN,
  },
];
