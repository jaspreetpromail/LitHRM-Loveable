import { Fragment } from 'react';
import Header, { HeaderPageTitle } from '@/features/employees/employee-details/employee-card';

interface EmployeeDetails {
  name: string;
  phone: string;
  email: string;
  dob: string;
  bloodGroup: string;
  address: string;
}

const EmployeeDetails = () => {
  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Employee's</HeaderPageTitle>
      </Header>
      <div className="">
        <div className="h-28 w-28 border rounded-full bg-slate-600">
          <img src="/images/sidebar-inactive/Employees.svg" className="w-28 h-28 rounded-full" />
        </div>
        <div>
          <h2>{employee.name}</h2>
        </div>
      </div>
    </Fragment>
  );
};

export default EmployeeDetails;
