import AdminLeaves from './pages/admin-leaves';
import EmployeeLeaveApply from './pages/employee-leave-apply';
import { useUserPermissionsStore } from '@/stores/user-permissions';

const LeavePage = () => {
  const { hasPermission, isAdminView } = useUserPermissionsStore();

console.log( hasPermission('leaves', 'create'))

const renderPages = () => {
    if (isAdminView) {
      return <AdminLeaves />;
    } else {
      return hasPermission('leaves', 'create') ? (
        <EmployeeLeaveApply />
      ) : (
        <div>NO ACCESS</div>
      );
    }
  };

//   switch (true) {
//     case hasPermission('leaves', 'create') && hasPermission('leaves', 'createLeaveByAdmin'):
//       return <AdminLeaves />;
//       case hasPermission('leaves', 'create'):
//       return <EmployeeLeaveApply />;
//     case hasPermission('leaves', 'createLeaveByAdmin'):
//       return <AdminLeaves />;
//     default:
//       return <div>NO ACCESS</div>;
//   }
// };


  return <>{renderPages()}</>;
};

export default LeavePage;
