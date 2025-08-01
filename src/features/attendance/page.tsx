import { useAuthStore } from '@/stores';
import AdminAttendance from './pages/admin-attendance';
import EmployeeAttendance from './pages/employee-attendance';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import CommonAttendance from './pages/common-attendance';

const AttendancePage = () => {
  const user = useAuthStore((store) => store.user);
  const { hasPermission } = useUserPermissionsStore();

  // const renderPages = () => {

  //   if (user?.role?.code === 'ORGANIZATION') {
  //     return <AdminAttendance />;
  //   } else {
  //     return <EmployeeAttendance />;
  //   }
  // };

  const renderPages = () => {
    switch (true) {
      case user?.role?.code === 'ORGANIZATION':
        return <AdminAttendance />;
      // case hasPermission('attendances', 'search') && hasPermission('attendances', 'employeeAttendance') && hasPermission('attendances', 'importAttendance'):
      //   return <CommonAttendance />;
      case hasPermission('attendances', 'employeeAttendance'):
        return <EmployeeAttendance />;
      default:
        return <div>NO ACCESS</div>;
    }
  };

  return <>{renderPages()}</>;
};

export default AttendancePage;
