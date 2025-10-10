import { lazyLoad } from '@/utils/loadable';
import { Paths } from '@/constants';
import ModuleLoader from '@/components/common/loaders/module-loader';
import { UserModel } from '@/types/auth';
import MainLayout from '@/features/layouts/main-layout';

const ExpensesPage = lazyLoad(
  () => import('@/features/expenses/page'),
  (module) => module.default,
  {
    fallback: <ModuleLoader />,
  },
);

export const expensesRoutes = [
  {
    path: Paths.EXPENSES,
    element: <ExpensesPage />,
    layout: MainLayout,
    guard: (user: UserModel, isAuthenticated: boolean) => isAuthenticated,
    redirectRoute: Paths.LOGIN,
  },
];
