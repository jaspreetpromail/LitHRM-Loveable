import { Route, Routes } from 'react-router-dom';
import EmployeeProfile from '@/features/employees/employee-details/components/profile';
import Dashboard from '@/features/dashboard/pages/dashboard';

const Routing = () => {
  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/employee-profile" element={<EmployeeProfile />} />
    </Routes>
  );
};
export default Routing;
