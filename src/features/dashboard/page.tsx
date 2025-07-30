import { useAuthStore } from '@/stores';
import EmployeeDashboard from './pages/employee-dashboard';
import AdminDashboard from './pages/admin-dashboard';

const DashboardPage = () => {
  const user = useAuthStore((store) => store.user);

  const renderPages = () => {
    // switch (user?.role?.code) {
    //   case 'ORGANIZATION':
    //     return <AdminDashboard />;
    //   case 'EMPLOYEE':
    //     return <EmployeeDashboard />;
    //   default:
    //   return <div>NO ACCESS</div>;
    // }

    if (user?.role?.code === 'ORGANIZATION') {
      return <AdminDashboard />;
    } else {
      return <EmployeeDashboard />;
    }
  };

  return <>{renderPages()}</>;
};

export default DashboardPage;
