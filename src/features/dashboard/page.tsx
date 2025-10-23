import { useAuthStore } from '@/stores';
import EmployeeDashboard from './pages/employee-dashboard';
import AdminDashboard from './pages/admin-dashboard';
import { useUserPermissionsStore } from '@/stores/user-permissions';

const DashboardPage = () => {
  const user = useAuthStore((store) => store.user);
  const { isAdminView } = useUserPermissionsStore();

  const renderPages = () => {
    // Prefer the explicit view toggle first
    if (isAdminView) return <AdminDashboard />;

    // Fallback to role-based rendering when not in admin view
    if (user?.role?.code === 'ORGANIZATION') return <AdminDashboard />;
    return <EmployeeDashboard />;
  };

  return <>{renderPages()}</>;
};
 
export default DashboardPage;
