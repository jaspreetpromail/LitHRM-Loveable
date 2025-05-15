import { useAuthStore } from '@/stores';
import AdminCalendar from './pages/admin-calendar';
import EmployeeCalendar from './pages/employee-calendar';

const CalendarPage = () => {
  const user = useAuthStore((store) => store.user);

  const renderPages = () => {
    switch (user?.role?.code) {
      case 'ORGANIZATION':
        return <AdminCalendar />;
      case 'EMPLOYEE':
        return <EmployeeCalendar />;
      default:
        return <div>Unauthorized Access</div>;
    }
  };

  return <>{renderPages()}</>;
};

export default CalendarPage;
