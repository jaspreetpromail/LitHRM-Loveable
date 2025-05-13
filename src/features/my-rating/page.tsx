import { useAuthStore } from '@/stores';
import AdminMyRating from './pages/admin-my-rating';
import EmployeeMyRating from './pages/employee-my-rating';


const MyRatingPage = () => {
  const user = useAuthStore((store) => store.user);

  const renderPages = () => {
    switch (user?.role?.code) {
      case 'ORGANIZATION':
        return <AdminMyRating />;
      case 'EMPLOYEE':
        return <EmployeeMyRating />;
      default:
        return <div>Unauthorized Access</div>;
    }
  };

  return <>{renderPages()}</>;
};

export default MyRatingPage;
