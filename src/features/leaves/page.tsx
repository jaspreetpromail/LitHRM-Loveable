import { useAuthStore } from '@/stores';
import AdminLeaves from './pages/admin-leaves';
import EmployeeLeaveApply from './pages/employee-leave-apply';
import { useUserPermissionsStore } from '@/stores/user-permissions';

const LeavePage = () => {
  const { hasPermission } = useUserPermissionsStore();

console.log( hasPermission('leaves', 'create'))

const renderPages = () => {
  switch (true) {
    case hasPermission('leaves', 'create') && hasPermission('leaves', 'createLeaveByAdmin'):
      return <AdminLeaves />;
      case hasPermission('leaves', 'create'):
      return <EmployeeLeaveApply />;
    case hasPermission('leaves', 'createLeaveByAdmin'):
      return <AdminLeaves />;
    default:
      return <div>NO ACCESS</div>;
  }
};


  return <>{renderPages()}</>;
};

export default LeavePage;
