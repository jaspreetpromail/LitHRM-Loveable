import { useAuthStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import Dashboard from './pages/dashboard';

const DashboardPage = () => {
  const user = useAuthStore((store) => store.user);
  const { isAdminView } = useUserPermissionsStore();

  const renderPages = () => {
    if (isAdminView) return <Dashboard />;

    if (user?.role?.code === 'ORGANIZATION') return <Dashboard />;
    return <Dashboard />;
  };

  return <>{renderPages()}</>;
};
 
export default DashboardPage;
