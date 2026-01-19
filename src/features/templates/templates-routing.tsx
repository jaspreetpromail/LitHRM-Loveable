import { lazyLoad } from '@/utils/loadable';
import { Paths } from '@/constants';
import ModuleLoader from '@/components/common/loaders/module-loader';
import { UserModel } from '@/types/auth';
import MainLayout from '@/features/layouts/main-layout';

const TemplatesPage = lazyLoad(
  () => import('@/features/templates/page'),
  (module) => module.default,
  {
    fallback: <ModuleLoader />,
  },
);

const AddTemplatePage = lazyLoad(
  () => import('@/features/templates/components/add-edit-email-template'),
  (module) => module.default,
  {
    fallback: <ModuleLoader />,
  },
);

export const templatesRoutes = [
  {
    path: Paths.TEMPLATES,
    element: <TemplatesPage />,
    layout: MainLayout,
    guard: (user: UserModel, isAuthenticated: boolean) =>
      isAuthenticated,
    redirectRoute: Paths.LOGIN,
  },
  {
    path: Paths.ADD_EDIT_TEMPLATE,
    element: <AddTemplatePage />,
    guard: (user: UserModel, isAuthenticated: boolean) =>
      isAuthenticated,
    redirectRoute: Paths.LOGIN,
  },
];
 