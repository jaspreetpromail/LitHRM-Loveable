import { lazyLoad } from '@/utils/loadable';
import { Paths } from '@/constants';
import { UserModel } from '@/types/auth';
import AuthLayout from '@/features/layouts/auth-layout';
import { useAuthStore } from '@/stores';

const RegisterPage = lazyLoad(
  () => import('@/features/auth/register/page'),
  (module) => module.default,
);
const ForgotPasswordPage = lazyLoad(
  () => import('@/features/auth/forgot-password/page'),
  (module) => module.default,
);
const ResetPasswordPage = lazyLoad(
  () => import('@/features/auth/reset-password/page'),
  (module) => module.default,
);
const VerifyEmailPage = lazyLoad(
  () => import('@/features/auth/verify-email/page'),
  (module) => module.default,
);
const LoginPage = lazyLoad(
  () => import('@/features/auth/login/page'),
  (module) => module.default,
);

export const authRoutes = [
  {
    path: Paths.LOGIN,
    element: <LoginPage />,
    layout: AuthLayout,
    guard: (user: UserModel, isAuthenticated: boolean) => !isAuthenticated && !user,
    redirectRoute: {
      SUPER_ADMIN: Paths.CLIENTS,
      ORGANIZATION: Paths.DASHBOARD,
      EMPLOYEE: Paths.DASHBOARD,
      OTHER:Paths.DASHBOARD
     
    },
  },
  {
    path: Paths.REGISTER,
    element: <RegisterPage />,
    layout: AuthLayout,
    guard: (user: UserModel, isAuthenticated: boolean) => !isAuthenticated && !user,
    redirectRoute: Paths.LOGIN,
  },
  {
    path: Paths.FORGOT_PASSWORD,
    element: <ForgotPasswordPage />,
    layout: AuthLayout,
    guard: (user: UserModel, isAuthenticated: boolean) => !isAuthenticated && !user,
    redirectRoute: Paths.LOGIN,
  },
  {
    path: Paths.RESET_PASSWORD,
    element: <ResetPasswordPage />,
    layout: AuthLayout,
    guard: (user: UserModel, isAuthenticated: boolean) => !isAuthenticated && !user,
    redirectRoute: Paths.LOGIN,
  },
  {
    path: Paths.OTP,
    element: <VerifyEmailPage />,
    layout: AuthLayout,
    guard: (user: UserModel, isAuthenticated: boolean) => !isAuthenticated && !user,
    redirectRoute: Paths.LOGIN,
  },
];
