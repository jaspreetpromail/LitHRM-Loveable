import { useAuthStore } from '@/stores';
import AdminLeaveBalance from './pages/admin-leave-balance';

const LeaveBalance = () => {
  const user = useAuthStore((store) => store.user);

  const renderPages = () => {
    switch (user?.role?.code) {
      case 'ORGANIZATION':
        return <AdminLeaveBalance 
        // accessType={"organization"} 
        />;
      case 'EMPLOYEE':
        return <AdminLeaveBalance />;
      default:
        return <div>Unauthorized Access</div>;
    }
  }; 

  return <>{renderPages()}</>;
};

export default LeaveBalance;
