import { Paths } from '@/constants';
import { applicationsRoutes } from '@/features/applications/applications.routing';
import { assetsRoutes } from '@/features/assets/assets.routing';
import { attendanceRoutes } from '@/features/attendance/attendance.routing';
import { authRoutes } from '@/features/auth/auth.routing';
import { calendarRoutes } from '@/features/calendar/calendar.routing';
import { clientsRoutes } from '@/features/clients/clients.routing';
import { customizationRoutes } from '@/features/customization/Customization.routing';
import { dashboardRoutes } from '@/features/dashboard/dashboard.routing';
import { departmentRoutes } from '@/features/department/department.routing';
import { designationRoutes } from '@/features/designation/designation.routing';
import { employeeRoutes } from '@/features/employees/employee.routing';
import NoInternetConnection from '@/features/errors/no-internet-connection';
import { expensesRoutes } from '@/features/expenses/expenses.routing';
import { jobsRoutes } from '@/features/jobs/jobs.routing';
import { leaveBalanceLogsRoutes } from '@/features/leave-balance-logs/leave-balance-logs.routing';
import { leaveBalenceRoutes } from '@/features/leave-balance/leave-balance.routing';
import { leaveNoticeRuleRoutes } from '@/features/leave-notice-rule/leave-notice-rule.routing';
import { leaveTypesRoutes } from '@/features/leave-types/leave-types.routing';
import { leavesRoutes } from '@/features/leaves/leaves.routing';
import { myRatingRoutes } from '@/features/my-rating/my-rating.routing';
import { noticeBoardRoutes } from '@/features/notice-board/notice-board.routing';
import { organizationRoutes } from '@/features/organizations/organization.routing';
import { permissionRoutes } from '@/features/permission/permission.routing';
import { plansRoutes } from '@/features/plans/plans.routing';
import { policiesRoutes } from '@/features/policies/policies.routing';
import { projectTaskRoutes } from '@/features/project-task/timelines.routing';
import { projectsRoutes } from '@/features/projects/projects.routing';
import { ratingRoutes } from '@/features/rating-factors/rating.routing';
import { ratingManagementRoutes } from '@/features/rating-management/rating-management.routing';
import { referenceCodeRoutes } from '@/features/reference-code/reference-code.routing';
import { salaryStructureRoutes } from '@/features/salary-structure/salary-structure.routing';
import { salaryRoutes } from '@/features/salary/salary.routing';
import { settingsRoutes } from '@/features/Settings/setting.routing';
import { SetCustomTheme } from '@/features/shared/custom-theme';
import PermissionsVerification from '@/features/shared/permission';
import { templatesRoutes } from '@/features/templates/templates-routing';
import { valuesRoutes } from '@/features/values/values.routing';
import { workShiftRoutes } from '@/features/work-shift/work-shift.routing';
import useNetwork from '@/hooks/useNetwork';
import RouteGuard from '@/routes/guard';
import { useAuthStore } from '@/stores';
import { UserModel } from '@/types/auth';
import { lazyLoad } from '@/utils/loadable';
import { ReactElement, ReactNode } from 'react';
import { Route, BrowserRouter as Router, Routes } from 'react-router-dom';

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
          : redirectRoute['OTHER']
            ? Paths.DASHBOARD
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

  return (
    <Router>
      <SetCustomTheme organization={user?.organization?.id || ''} />
      <PermissionsVerification />
      <Routes>
        {renderRoutes(authRoutes, user!, isAuthenticated)}
        {renderRoutes(dashboardRoutes, user!, isAuthenticated)}
        {renderRoutes(employeeRoutes, user!, isAuthenticated)}
        {renderRoutes(attendanceRoutes, user!, isAuthenticated)}
        {renderRoutes(calendarRoutes, user!, isAuthenticated)}
        {renderRoutes(leavesRoutes, user!, isAuthenticated)}
        {renderRoutes(policiesRoutes, user!, isAuthenticated)}
        {renderRoutes(salaryRoutes, user!, isAuthenticated)}
        {renderRoutes(myRatingRoutes, user!, isAuthenticated)}
        {renderRoutes(noticeBoardRoutes, user!, isAuthenticated)}
        {renderRoutes(organizationRoutes, user!, isAuthenticated)}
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
        {renderRoutes(jobsRoutes, user!, isAuthenticated)}
        {renderRoutes(applicationsRoutes, user!, isAuthenticated)}
        {renderRoutes(settingsRoutes, user!, isAuthenticated)}
        {renderRoutes(assetsRoutes, user!, isAuthenticated)}
        {renderRoutes(referenceCodeRoutes, user!, isAuthenticated)}
        {renderRoutes(expensesRoutes, user!, isAuthenticated)}
        {renderRoutes(templatesRoutes, user!, isAuthenticated)}
        {renderRoutes(projectTaskRoutes, user!, isAuthenticated)}
        {renderRoutes(leaveBalanceLogsRoutes, user!, isAuthenticated)}


        <Route path="*" element={<PageNotFound />} />
      </Routes>
      {!isOnline && <NoInternetConnection />}
    </Router>
  );
};

export default App;

