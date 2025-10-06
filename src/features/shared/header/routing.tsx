import EmployeeDashboard from '@/features/dashboard/pages/employee-dashboard';
import { Route, Routes } from 'react-router-dom';
import EmployeeProfile from './components/employee-profile';

const Routing = () => {
  return (
    <Routes>
      <Route path="/" element={<EmployeeDashboard />} />
      <Route path="/employee-profile" element={<EmployeeProfile />} />
    </Routes>
  );
};
export default Routing;
