import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Fragment } from 'react/jsx-runtime';
import { DropdownMenu, DropdownMenuContent } from '@radix-ui/react-dropdown-menu';
import cn from '@/utils/cn';
import { get } from '@/http/generic-api';
import { Employee } from '@/types/employee';
import EmployeeDetailsTabs from './employee-details-tabs';
import ChangePassword from './components/change-password';
import { useDialogStore, useSidebarStore } from '@/stores';
import { Typography } from '@/components/common/typography';
import Header, { HeaderPageTitle } from '@/features/shared/header';
import { DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useEmployeeStore } from './components/employee-store';

const EmployeeDetails = () => {
  const { onDialogChange } = useDialogStore();
  const { employee, setEmployee } = useEmployeeStore();
  const { expanded } = useSidebarStore();
  const { id } = useParams();

  const fetch = async () => {
    const response = await get<Employee>('profiles', { id });
    if (response) setEmployee(response);
  };

  const changePassword = (id: string) => {
    onDialogChange('changePassword', true, id);
  };

  useEffect(() => {
    fetch();
  }, [id]);

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Employee's</HeaderPageTitle>
      </Header>
      <div
        className={cn(
          'bg-white shadow-lg h-[calc(100dvh-289px)] sm:h-[calc(100dvh-233px)] md:h-[calc(100dvh-233px)] lg:h-[calc(100dvh-100px)] overflow-y-scroll overflow-x-scroll duration-500 transition-all no-scrollbar',
          expanded ? 'w-[calc(100dvw-304px)]' : 'w-[calc(100dvw-129px)]',
        )}
      >
        <div className="flex justify-between">
          <div className="flex gap-8 mb-10 px-10 pt-10">
            <div className="h-28 w-28 border rounded-full">
              <img src={employee?.imgUrl} className="w-28 h-28 rounded-full object-cover" />
            </div>
            <div>
              <h3 className="text-sm font-bold mb-3">{employee?.fullName}</h3>
              <div className="flex gap-5 text-[#707070]">
                <div className="text-xs">
                  <div className="flex gap-2 mb-4">
                    <img src="/images/phone.svg" />
                    <p className="pt-1">{employee?.user?.phone}</p>
                  </div>
                  <div className="flex gap-2">
                    <img src="/images/email.svg" />
                    <p>{employee?.user?.email}</p>
                  </div>
                </div>
                <div className="text-xs">
                  <div className="flex gap-2 mb-4">
                    <img src="/images/dob.svg" />
                    <p>{employee?.dob}</p>
                  </div>
                  <div className="flex gap-2">
                    <img src="/images/address.svg" />
                    <p className="truncate">{employee?.address}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <img src="/images/blood group.svg" className="h-5 w-5" />
                  <p className="text-xs">{employee?.bloodGroup}</p>
                </div>
              </div>
            </div>
          </div>

          <div>
            <>
              <DropdownMenu>
                <DropdownMenuTrigger className="focus:outline-none px-5">
                  <img src="/images/options.svg" className="w-6 h-6 mt-5" alt="" />
                </DropdownMenuTrigger>
                <DropdownMenuContent className="mr-4 bg-white shadow-lg p-2 rounded-md">
                  <DropdownMenuItem>
                    <Typography variant="small">Edit Profile</Typography>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => changePassword(employee?.id)}>
                    <div className="text-xs">Change Password</div>
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <Typography variant="small">Deactivate User</Typography>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          </div>
        </div>

        <div className="flex px-5 gap-3">
          <div className="bg-orange-500 h-2 w-2 rounded-full mt-1"></div>
          <h3 className="text-sm font-bold">Other Details</h3>
        </div>

        <div className="md:w-full px-10">
          <ul className="flex text-xs ">
            <li className="pt-5">
              <h5 className="text-[#8a8a8b] mb-2"> Employee Type</h5>
              {employee?.employeeType || 'N/a'}
            </li>
            <li className="p-5">
              <h5 className="text-[#8a8a8b] mb-2"> Employee Code</h5>
              {employee?.employeeId || 'N/A'}
            </li>
            <li className="p-5">
              <h5 className="text-[#8a8a8b] mb-2">Designation</h5>
              {employee?.designation || 'N/a'}
            </li>
            <li className="p-5">
              <h5 className="text-[#8a8a8b] mb-2">Department</h5>
              {employee?.department || 'N/a'}
            </li>
            <li className="p-5">
              <h5 className="text-[#8a8a8b] mb-2"> Date of Joining</h5>
              {employee?.dateOfJoining || 'N/a'}
            </li>
            <li className="p-5">
              <h5 className="text-[#8a8a8b] mb-2"> ESI Number</h5>
              {employee?.taxInformation?.esiNumber || 'N/A'}
            </li>
            <li className="p-5">
              <h5 className="text-[#8a8a8b] mb-2"> PF No</h5>
              {employee?.taxInformation?.pfNo || 'N/A'}
            </li>
          </ul>
        </div>

        <div className="max-w-m mt-5 px-5">
          <EmployeeDetailsTabs />
        </div>
      </div>
      <ChangePassword dialogKey="changePassword" />
    </Fragment>
  );
};

export default EmployeeDetails;
//
