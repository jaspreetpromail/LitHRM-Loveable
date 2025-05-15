import { useAuthStore } from '@/stores';
import AdminNoticeBoard from './pages/admin-notice-board';
import EmployeeNoticeBoard from './pages/employee-notice-board';


const NoticeBoardPage = () => {
  const user = useAuthStore((store) => store.user);

  const renderPages = () => {
    switch (user?.role?.code) {
      case 'ORGANIZATION':
        return <AdminNoticeBoard />;
      case 'EMPLOYEE':
        return <EmployeeNoticeBoard />;
      default:
        return <div>Unauthorized Access</div>;
    }
  };

  return <>{renderPages()}</>;
};

export default NoticeBoardPage;
