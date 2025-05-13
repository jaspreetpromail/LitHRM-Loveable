import { useAuthStore } from '@/stores';
import AdminAttendance from './pages/admin-attendance';
import EmployeeAttendance from './pages/employee-attendance';

const AttendancePage = () => {
  const user = useAuthStore((store) => store.user);

  const renderPages = () => {
    switch (user?.role?.code) {
      case 'ORGANIZATION':
        return <AdminAttendance />;
      case 'EMPLOYEE':
        return <EmployeeAttendance />;
      default:
        return <div>Unauthorized Access</div>;
    }
  };

  return <>{renderPages()}</>;
};

export default AttendancePage;
