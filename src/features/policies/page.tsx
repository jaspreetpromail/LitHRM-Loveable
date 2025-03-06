import { useAuthStore } from '@/stores';
import AdminPolicies from './pages/admin-policies';
import EmployeePolicies from './pages/employee-policies';


const PoliciesPage = () => {
  const user = useAuthStore((store) => store.user);

  const renderPages = () => {
    switch (user?.role?.code) {
      case 'SUPER_ADMIN':
        return <AdminPolicies />;
      case 'EMPLOYEE':
        return <EmployeePolicies />;
      default:
        return <div>Unauthorized Access</div>;
    }
  };

  return <>{renderPages()}</>;
};

export default PoliciesPage;
