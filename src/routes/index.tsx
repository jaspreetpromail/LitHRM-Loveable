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
import { employeeRoutes } from '@/features/employees/employee.routing';
import { timelineRoutes } from '@/features/timelines/timelines.routing';
import { calendarRoutes } from '@/features/calendar/calendar.routing';
import { leavesRoutes } from '@/features/leaves/leaves.routing';
import { ourRulesRoutes } from '@/features/our-rules/our-rules.routing';
import { policiesRoutes } from '@/features/policies/policies.routing';
import { salaryRoutes } from '@/features/salary/salary.routing';
import { myRatingRoutes } from '@/features/my-rating/my-rating.routing';
import { noticeBoardRoutes } from '@/features/notice-board/notice-board.routing';
import { departmentRoutes } from '@/features/department/department.routing';
import { ratingRoutes } from '@/features/rating-factors/rating.routing';
import { valuesRoutes } from '@/features/values/values.routing';
import { designationRoutes } from '@/features/designation/designation.routing';
import { projectsRoutes } from '@/features/projects/projects.routing';
import { ratingManagementRoutes } from '@/features/rating-management/rating-management.routing';
import { attendanceRoutes } from '@/features/attendance/attendance.routing';
import { Paths } from '@/constants';
import { leaveTypesRoutes } from '@/features/leave-types/leave-types.routing';
import { leaveBalenceRoutes } from '@/features/leave-balance/leave-balance.routing';
import { leaveNoticeRuleRoutes } from '@/features/leave-notice-rule/leave-notice-rule.routing';
import { workShiftRoutes } from '@/features/work-shift/work-shift.routing';
import { salaryStructureRoutes } from '@/features/salary-structure/salary-structure.routing';
import { customizationRoutes } from '@/features/Customization/Customization.routing';
import { clientsRoutes } from '@/features/clients/clients.routing';
import { permissionRoutes } from '@/features/permission/permission.routing';
import { plansRoutes } from '@/features/plans/plans.routing';
import { SetCustomTheme } from '@/features/shared/custom-theme';
import { useRefetchPermissions } from '@/hooks/permissions';
import LoadingOverlay from '@/components/common/loaders/verfiying-loader';
import PermissionsVerification from '@/features/shared/permission';

const PageNotFound = lazyLoad(
  () => import('@/features/errors/not-found.page'),
  (module) => module.default,
);

interface RouteConfig {
  path: string;
  element: ReactNode;
  layout?: React.ComponentType<{ children: ReactNode }>;
  guard?: (user: UserModel, isAuthenticated: boolean) => boolean;
  redirectRoute: string | Record<string, string>;
}

const renderRoutes = (routesArray: RouteConfig[], user: UserModel, isAuthenticated: boolean): ReactElement[] => {
  return routesArray.map(({ path, element, layout: Layout, guard, redirectRoute }) => {
    const isAccessible = guard ? guard(user, isAuthenticated) : true;

    const redirectPath =
      typeof redirectRoute === 'string'
        ? redirectRoute
        : user && user.role && redirectRoute?.[user.role.code]
          ? redirectRoute[user.role.code]
          : Paths.LOGIN;

    return (
      <Route
        key={path}
        path={path}
        element={
          <RouteGuard isAccessible={isAccessible} redirectTo={redirectPath}>
            {Layout ? <Layout>{element}</Layout> : element}
          </RouteGuard>
        }
      ></Route>
    );
  });
};

const App = () => {
  const isOnline = useNetwork();
  const { isAuthenticated, user } = useAuthStore();
  const { loading } = useRefetchPermissions();

  return (
    <Router>
      <SetCustomTheme organization={user?.organization?.id || ''} />
      <PermissionsVerification/>
      <Routes>
        {renderRoutes(authRoutes, user!, isAuthenticated)}
        {renderRoutes(dashboardRoutes, user!, isAuthenticated)}
        {renderRoutes(employeeRoutes, user!, isAuthenticated)}
        {renderRoutes(attendanceRoutes, user!, isAuthenticated)}
        {renderRoutes(timelineRoutes, user!, isAuthenticated)}
        {renderRoutes(calendarRoutes, user!, isAuthenticated)}
        {renderRoutes(leavesRoutes, user!, isAuthenticated)}
        {renderRoutes(ourRulesRoutes, user!, isAuthenticated)}
        {renderRoutes(policiesRoutes, user!, isAuthenticated)}
        {renderRoutes(salaryRoutes, user!, isAuthenticated)}
        {renderRoutes(myRatingRoutes, user!, isAuthenticated)}
        {renderRoutes(noticeBoardRoutes, user!, isAuthenticated)}
        {renderRoutes(departmentRoutes, user!, isAuthenticated)}
        {renderRoutes(ratingRoutes, user!, isAuthenticated)}
        {renderRoutes(valuesRoutes, user!, isAuthenticated)}
        {renderRoutes(designationRoutes, user!, isAuthenticated)}
        {renderRoutes(projectsRoutes, user!, isAuthenticated)}
        {renderRoutes(ratingManagementRoutes, user!, isAuthenticated)}
        {renderRoutes(leaveTypesRoutes, user!, isAuthenticated)}
        {renderRoutes(leaveBalenceRoutes, user!, isAuthenticated)}
        {renderRoutes(leaveNoticeRuleRoutes, user!, isAuthenticated)}
        {renderRoutes(workShiftRoutes, user!, isAuthenticated)}
        {renderRoutes(salaryStructureRoutes, user!, isAuthenticated)}
        {renderRoutes(customizationRoutes, user!, isAuthenticated)}
        {renderRoutes(clientsRoutes, user!, isAuthenticated)}
        {renderRoutes(permissionRoutes, user!, isAuthenticated)}
        {renderRoutes(plansRoutes, user!, isAuthenticated)}

        <Route path="*" element={<PageNotFound />} />
      </Routes>
      {!isOnline && <NoInternetConnection />}
      
    </Router>
  );
};

export default App;
