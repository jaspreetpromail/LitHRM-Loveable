import { lazyLoad } from '@/utils/loadable';
import { Paths } from '@/constants';
import ModuleLoader from '@/components/common/loaders/module-loader';
import { UserModel } from '@/types/auth';
import MainLayout from '@/features/layouts/main-layout';

const CategoriesPage = lazyLoad(
  () => import('@/features/categories/page'),
  (module) => module.default,
  {
    fallback: <ModuleLoader />,
  },
);

export const categoriesRoutes = [
  {
    path: Paths.CATEGORIES,
    element: <CategoriesPage />,
    layout: MainLayout,
    guard: (user: UserModel, isAuthenticated: boolean) => isAuthenticated && !!user,
    redirectRoute: Paths.LOGIN,
  },
  
];
