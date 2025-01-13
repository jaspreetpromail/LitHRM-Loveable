import Header, { HeaderPageTitle } from '@/features/shared/header';
import { useNavigate } from 'react-router-dom';
import { Fragment } from 'react/jsx-runtime';
import { employeeRoutes } from '../employee.routing';
import cn from '@/utils/cn';
import { useSidebarStore } from '@/stores';
import EmployeeDetailsTabs from './employee-details-tabs';
import { dateUtil } from '@/utils/date';
import { Avatar, AvatarFallback, AvatarImage } from '@radix-ui/react-avatar';
import { formatDuration } from 'date-fns';

const EmployeeDetails = () => {
  const { expanded } = useSidebarStore();

  const employee = {
    name: 'Johnson Smith',
    phone: '98897895856',
    email: 'johnson.swiss1234@gmail.com',
    dob: '20 May 1995',
    bloodGroup: 'B Positive',
    address: '439 Cummings Run New Gilberthaven fort West 04866',
    employeeType: 'Intern',
    employeeCode: 'BC22012',
    designation: 'UI/UX Designer',
    department: 'Designing',
    dateOfJoining: '12-02-2020',
    esiNumber: '10005468569',
    pfNumber: 'BC/abcd/123',
  };

  const tabs = [
    { label: 'Salary Details', content: <div>Content for Earnings</div> },
    { label: 'Leaves', content: <div>Content for Deducations</div> },
    { label: 'Documents', content: <div>Content for Deducations</div> },
  ];

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Employee's</HeaderPageTitle>
      </Header>
      <div
        className={cn(
          'bg-white p-10 shadow-lg h-[calc(100dvh-289px)] sm:h-[calc(100dvh-233px)] md:h-[calc(100dvh-233px)] lg:h-[calc(100dvh-100px)] overflow-y-scroll overflow-x-scroll duration-500 transition-all no-scrollbar',
          expanded ? 'w-[calc(100dvw-304px)]' : 'w-[calc(100dvw-129px)]',
        )}
      >
        <div className="flex gap-8 mb-10">
          <div className="h-28 w-28 border rounded-full">
            <img src="/images/sidebar-inactive/Employees.svg" className="w-28 h-28 rounded-full" />
          </div>
          <div>
            <h3 className="text-sm font-bold mb-3">{employee.name}</h3>
            <div className="flex gap-5">
              <div className="text-xs">
                <div className="flex gap-2 mb-4">
                  <img src="/images/phone.svg" />
                  <p className="pt-1">{employee.phone}</p>
                </div>
                <div className="flex gap-2">
                  <img src="/images/email.svg" />
                  <p>{employee.email}</p>
                </div>
              </div>
              <div className="text-xs">
                <div className='flex gap-2 mb-4'>
                  <img src="/images/dob.svg" />
                  <p>{employee.dob}</p>
                </div>
                <div className='flex gap-2'>
                    <img src="/images/address.svg" />
                <p className="truncate">{employee.address}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <img src="/images/blood group.svg" className='h-5 w-5' />
                <p className='text-xs'>{employee.bloodGroup}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="md:w-full">
          <h3 className="text-sm font-bold">Other Details</h3>
          <ul className="flex text-xs ">
            <li className="pt-5">
              <h5 className="text-[#8a8a8b]"> Employee Type</h5>
              {employee.employeeType}
            </li>
            <li className="p-5">
              <h5 className="text-[#8a8a8b]"> Employee Code</h5>
              {employee.employeeCode}
            </li>
            <li className="p-5">
              <h5 className="text-[#8a8a8b]">Designation</h5>
              {employee.designation}
            </li>
            <li className="p-5">
              <h5 className="text-[#8a8a8b]">Department</h5>
              {employee.department}
            </li>
            <li className="p-5">
              <h5 className="text-[#8a8a8b]"> Date of Joining</h5>
              {employee.dateOfJoining}
            </li>
            <li className="p-5">
              <h5 className="text-[#8a8a8b]"> ESI Number</h5>
              {employee.esiNumber}
            </li>
            <li className="p-5">
              <h5 className="text-[#8a8a8b]"> PF No</h5>
              {employee.pfNumber}
            </li>
          </ul>
        </div>

        <div className="max-w-m mt-5">
          <EmployeeDetailsTabs tabs={tabs} />
        </div>
      </div>
    </Fragment>
  );
};

export default EmployeeDetails;
