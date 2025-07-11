import { useAuthStore } from '@/stores';
import AdminPolicies from './pages/admin-policies';

const PoliciesPage = () => { 
  const user = useAuthStore((store) => store.user);

  const renderPages = () => {
    switch (user?.role?.code) {
      case 'ORGANIZATION':
        return <AdminPolicies />;
      case 'EMPLOYEE':
        return <AdminPolicies />;
      default:
        return <div>Unauthorized Access</div>;
    }
  };

  return <>{renderPages()}</>;
};

export default PoliciesPage;
