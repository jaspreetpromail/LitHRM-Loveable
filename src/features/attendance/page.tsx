import { useAuthStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import AdminAttendance from './pages/admin-attendance';
import EmployeeAttendance from './pages/employee-attendance';

const AttendancePage = () => { 
  const user = useAuthStore((store) => store.user);
  const { hasPermission, isAdminView } = useUserPermissionsStore();

  const renderPages = () => {
    if (isAdminView && user?.role.code!=="EMPLOYEE") {
      return <AdminAttendance />;
    } else {
      return hasPermission('attendances', 'employeeAttendance') ? (
        <EmployeeAttendance />
      ) : (
        <div>NO ACCESS</div>
      );
    }
  };

  return <>{renderPages()}</>;
};

export default AttendancePage;
