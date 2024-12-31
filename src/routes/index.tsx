import { ReactElement, ReactNode } from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import useNetwork from '@/hooks/useNetwork';
import NoInternetConnection from '@/features/errors/no-internet-connection';
import RouteGuard from '@/routes/guard';
import { UserModel } from '@/types/auth';
import { authRoutes } from '@/features/auth/auth.routing';
import { dashboardRoutes } from '@/features/dashboard/dashboard.routing';
import { useAuthStore } from '@/stores';
import { lazyLoad } from '@/utils/loadable';
import { employeeRoutes } from '@/features/employees/employeeRoutes.routing';

const PageNotFound = lazyLoad(
  () => import('@/features/errors/not-found.page'),
  (module) => module.default,
);

interface RouteConfig {
  path: string;
  element: ReactNode;
  layout?: React.ComponentType<{ children: ReactNode }>;
  guard?: (user: UserModel, isAuthenticated: boolean) => boolean;
  public?: boolean;
  redirectRoute: string;
  children?: RouteConfig[];
}

const renderRoutes = (routesArray: RouteConfig[], user: UserModel, isAuthenticated: boolean): ReactElement[] => {
  return routesArray.map(({ path, element, layout: Layout, guard, public: isPublic, redirectRoute, children }) => {
    const isAccessible = isPublic || (guard ? guard(user, isAuthenticated) : true);

    return (
      <Route
        key={path}
        path={path}
        element={
          <RouteGuard isAccessible={isAccessible} redirectTo={redirectRoute}>
            {Layout ? <Layout>{element}</Layout> : element}
          </RouteGuard>
        }
      >
        {children && renderRoutes(children, user, isAuthenticated)}
      </Route>
    );
  });
};

const App = () => {
  const isOnline = useNetwork();
  const { isAuthenticated, user } = useAuthStore();

  return (
    <Router>
      <Routes>
        {renderRoutes(authRoutes, user!, isAuthenticated)}
        {renderRoutes(dashboardRoutes, user!, isAuthenticated)}
        {renderRoutes(employeeRoutes, user!, isAuthenticated)}
        <Route path="*" element={<PageNotFound />} />
      </Routes>
      {!isOnline && <NoInternetConnection />}
    </Router>
  );
};

export default App;
