import { useAuthStore } from '@/stores';
import AdminLeaves from './pages/admin-leaves';
import EmployeeLeaveApply from './pages/employee-leave-apply';


const LeavePage = () => {
  const user = useAuthStore((store) => store.user);

  const renderPages = () => {
    switch (user?.role?.code) {
      case 'ORGANIZATION':
        return <AdminLeaves />;
      case 'EMPLOYEE':
        return <EmployeeLeaveApply />; 
      default:
        return <div>Unauthorized Access</div>;
    }
  };

  return <>{renderPages()}</>;
};

export default LeavePage;
