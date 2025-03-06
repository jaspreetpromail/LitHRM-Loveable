import { useAuthStore } from '@/stores';
import EmployeeDashboard from './pages/employee-dashboard';
import AdminDashboard from './pages/admin-dashbaord';

const DashboardPage = () => {
  const user = useAuthStore((store) => store.user);

  const renderPages = () => {
    switch (user?.role?.code) {
      case 'SUPER_ADMIN':
        return <AdminDashboard />;
      case 'EMPLOYEE':
        return <EmployeeDashboard />;
      default:
        return <div>Unauthorized Access</div>;
    }
  };

  return <>{renderPages()}</>;
};

export default DashboardPage;
