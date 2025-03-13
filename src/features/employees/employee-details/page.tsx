import { Typography } from '@/components/common/typography';
import { DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import Header, { HeaderPageTitle } from '@/features/shared/header';
import { get } from '@/http/generic-api';
import { useDialogStore, useSidebarStore } from '@/stores';
import { IEmployee } from '@/types/employee';
import cn from '@/utils/cn';
import { dateUtil } from '@/utils/date';
import { DropdownMenu, DropdownMenuContent } from '@radix-ui/react-dropdown-menu';
import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Fragment } from 'react/jsx-runtime';
import ChangePassword from './components/change-password';
import { useEmployeeStore } from './components/employee-store';
import EmployeeDetailsTabs from './employee-details-tabs';

const EmployeeDetails = () => {
  const { onDialogChange } = useDialogStore();
  const { employee, setEmployee } = useEmployeeStore();
  const { expanded } = useSidebarStore();
  const { id } = useParams();
  const navigate = useNavigate();

  const fetch = async () => {
    const response = await get<IEmployee>('profiles', { id });
    if (response) setEmployee(response);
  };

  const changePassword = (id: string) => {
    onDialogChange('changePassword', true, id);
  };

  useEffect(() => {
    fetch();
  }, [id]); 

  
console.log(employee)
  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Employee's</HeaderPageTitle>
      </Header>
      <div
        className={cn(
          'bg-white shadow-lg h-[calc(100dvh-289px)] sm:h-[calc(100dvh-233px)] md:h-[calc(100dvh-100px)] lg:h-[calc(100dvh-100px)] overflow-y-scroll overflow-x-scroll duration-500 transition-all no-scrollbar',
          expanded ? 'w-[calc(100dvw-304px)]' : 'w-[calc(100dvw-129px)]',
        )}
      >
        <div className="flex justify-between">
          <div className="flex gap-8 mb-10 px-10 pt-10">
            <div className="border w-28 h-28 rounded-full relative">
              <img
                className="object-cover w-28 h-28 rounded-full object-top"
                src={employee?.imgUrl ? employee?.imgUrl : '/images/sidebar-inactive/Employees.svg'}
              />
            </div>
            <div>
              <h3 className="text-sm font-bold mb-3">{employee?.fullName || 'N/a'}</h3>
              <div className="flex gap-5 text-[#707070]">
                <div className="text-xs">
                  <div className="flex gap-2 mb-4">
                    <img src="/images/phone.svg" />
                    <p className="pt-1">{employee?.user?.phone || 'N/a'}</p>
                  </div>
                  <div className="flex gap-2">
                    <img src="/images/email.svg" />
                    <p>{employee?.user?.email || 'N/a'}</p>
                  </div>
                </div>
                <div className="text-xs">
                  <div className="flex gap-2 mb-4">
                    <img src="/images/dob.svg" />
                    <p>{dateUtil(employee?.dob).format('dd MMM yyyy') || 'N/a'}</p>
                  </div>
                  <div className="flex gap-2">
                    <img src="/images/address.svg" />
                    <p className="truncate">{employee?.address || 'N/a'}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <img src="/images/blood group.svg" className="h-5 w-5" />
                  <p className="text-xs">{employee?.bloodGroup || 'N/a'}</p>
                </div>
              </div>
            </div>
          </div>

          <div>
            <DropdownMenu>
              <DropdownMenuTrigger className="focus:outline-none px-5">
                <img src="/images/options.svg" className="w-6 h-6 mt-5" alt="" />
              </DropdownMenuTrigger>
              <DropdownMenuContent className="mr-4 bg-white shadow-lg p-2 rounded-md">
                <DropdownMenuItem onClick={() => navigate('/employees/edit-employee/' + employee.id)}>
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
          </div>
        </div>

        <div className="flex px-5 gap-3">
          <div className="bg-orange-500 h-2 w-2 rounded-full mt-1"></div>
          <h3 className="text-sm font-bold">Other Details</h3>
        </div>

        <div className="py-2 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-y-2 gap-x-4 px-10">
          <div>
            <Typography variant="body-small" className="text-[#8a8a8b] mb-2">
              Employee Type
            </Typography>
            <Typography variant="small"> {employee?.employeeType || 'N/a'}</Typography>
          </div>
          <div>
            <Typography variant="body-small" className="text-[#8a8a8b] mb-2">
              Employee Code
            </Typography>
            <Typography variant="small"> {employee?.employeeId || 'N/A'}</Typography>
          </div>
          <div>
            <Typography variant="body-small" className="text-[#8a8a8b] mb-2">
              Designation
            </Typography>
            <Typography variant="small"> {employee?.designation?.name || 'N/a'}</Typography>
          </div>
          <div>
            <Typography variant="body-small" className="text-[#8a8a8b] mb-2">
              Department
            </Typography>
            <Typography variant="small"> {employee?.department?.name || 'N/a'}</Typography>
          </div>
          <div>
            <Typography variant="body-small" className="text-[#8a8a8b] mb-2">
              Date of Joining
            </Typography>
            <Typography variant="small"> {dateUtil(employee?.dateOfJoining).format('dd MMM yyyy') || 'N/a'}</Typography>
          </div>
          <div>
            <Typography variant="body-small" className="text-[#8a8a8b] mb-2">
              ESI Number
            </Typography>
            <Typography variant="small"> {employee?.esiAccount || 'N/A'}</Typography>
          </div>
          <div>
            <Typography variant="body-small" className="text-[#8a8a8b] mb-2">
              PF No
            </Typography>
            <Typography variant="small"> {employee?.pfAccount || 'N/A'}</Typography>
          </div>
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
