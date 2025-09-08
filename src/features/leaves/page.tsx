import AdminLeaves from './pages/admin-leaves';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import EmployeeLeaves from './pages/employee-leave-apply';
import { useAuthStore } from '@/stores';

const LeavePage = () => {
  const { hasPermission, isAdminView } = useUserPermissionsStore();
  const { user}=useAuthStore()

  const renderPages = () => {
    if (isAdminView && user?.role.code!=="EMPLOYEE") {
      return <AdminLeaves />;
    } else {
      return hasPermission('leaves', 'create') ? <EmployeeLeaves /> : <div>NO ACCESS</div>;
    }
  };



  return <>{renderPages()}</>;
};

export default LeavePage;
