import { lazyLoad } from '@/utils/loadable';
import { Paths } from '@/constants';
import ModuleLoader from '@/components/common/loaders/module-loader';
import { UserModel } from '@/types/auth';
import MainLayout from '@/features/layouts/main-layout';

const ReferenceCodePage = lazyLoad(
  () => import('@/features/reference-code/page'),
  (module) => module.default,
  {
    fallback: <ModuleLoader />,
  },
);

export const referenceCodeRoutes = [
  {
    path: Paths.REFERENCE_CODE,
    element: <ReferenceCodePage />,
    layout: MainLayout,
    guard: (user: UserModel, isAuthenticated: boolean) => isAuthenticated,
    redirectRoute: Paths.LOGIN,
  },
];
