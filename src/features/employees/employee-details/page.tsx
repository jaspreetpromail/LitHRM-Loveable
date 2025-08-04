import Loader from '@/components/common/loaders/loader';
import { Typography } from '@/components/common/typography';
import { DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Separator } from '@/components/ui/separator';
import Header, { HeaderPageTitle } from '@/features/shared/header';
import { get } from '@/http/generic-api';
import { useDialogStore, useSidebarStore } from '@/stores';
import { IEmployee } from '@/types/employee';
import cn from '@/utils/cn';
import { dateUtil } from '@/utils/date';
import { DropdownMenu, DropdownMenuContent } from '@radix-ui/react-dropdown-menu';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate, useParams } from 'react-router-dom';
import { Fragment } from 'react/jsx-runtime';
import EmployeeManagementTabs from './components/employee-management-tabs';
import { useEmployeeStore } from './components/employee-store';
import ChangePassword from './components/reset-password';
import SalaryStructure from './components/salary-structure';
import AssignRole from './components/assign-role';
import DeleteEmployee from './components/activate-deactivate-user';
import DeleteActivateDeactivate from './components/activate-deactivate-user';
import { useUserPermissionsStore } from '@/stores/user-permissions';

const EmployeeDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { expanded } = useSidebarStore();
  const { onDialogChange } = useDialogStore();
  const { employee, setEmployee } = useEmployeeStore();
  const [loading, setLoading] = useState<boolean>(false);
  const { hasPermission } = useUserPermissionsStore();

  const fetch = async () => {
    try {
      if (!hasPermission('profiles', 'get')) {
        return;
      }
      setLoading(true);
      const response = await get<IEmployee>('profiles', { id });
      if (response) setEmployee(response);
    } catch (error) {
      toast.error('Unable get Employee');
    } finally {
      setLoading(false);
    }
  };

  const changePassword = (id: string) => {
    onDialogChange('changePassword', true, { id });
  };

  const deleteActivateDeactivate = (user: { id: string; status: string }) => {
    onDialogChange('deleteEmployee', true, user);
  };

  useEffect(() => {
    fetch();
  }, [id]);

  const hasViewPermission = hasPermission('profiles', 'get');

  //   if (!hasViewPermission) {
  //   return (
  //     <div className="flex items-center justify-center h-[calc(100dvh-80px)]">
  //       <Typography variant="body">You do not have permission to view this page.</Typography>
  //     </div>
  //   );
  // }

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Employee's</HeaderPageTitle>
      </Header>
      {loading ? (
        <div className="h-96 flex justify-center items-center">
          <Loader />
        </div>
      ) : (
        <div
          className={cn(
            'bg-white mt-[2px] rounded-xl box-shadow h-[calc(100dvh-100px)] sm:h-[calc(100dvh-100px)] md:h-[calc(100dvh-100px)] lg:h-[calc(100dvh-100px)] overflow-y-scroll overflow-x-scroll duration-500 transition-all no-scrollbar',
            expanded ? 'w-[calc(100dvw-304px)]' : 'w-[calc(100dvw-129px)]',
          )}
        >
          <div className="flex justify-between gap-4 p-5">
            <div className="flex md:flex-row flex-col gap-8">
              <div className="border w-28 h-28 rounded-full">
                <img
                  className="object-cover w-28 h-28 rounded-full object-top max-w-none"
                  src={employee?.imgUrl ? employee?.imgUrl : '/images/sidebar-inactive/Employees.svg'}
                />
              </div>
              <div className="flex flex-col gap-3 w-full">
                <Typography variant="body-small" className="font-medium pl-5">
                  {employee?.fullName || 'N/a'}
                </Typography>
                <div className="grid xl:grid-cols-3 md:grid-cols-2 grid-cols-1 gap-3">
                  <div className="flex gap-2 items-center">
                    <img src="/images/phone.svg" />
                    <Typography variant="small">{employee?.user?.phone || 'N/a'}</Typography>
                  </div>
                  <div className="flex gap-2 items-center">
                    <img src="/images/email.svg" />
                    <Typography variant="small">{employee?.user?.email || 'N/a'}</Typography>
                  </div>

                  <div className="flex gap-2 items-center">
                    <img src="/images/dob.svg" />
                    <Typography variant="small">{dateUtil(employee?.dob).format('dd MMM yyyy') || 'N/a'}</Typography>
                  </div>
                  <div className="flex gap-2 items-center">
                    <img src="/images/address.svg" />
                    <Typography variant="small">{employee?.address || 'N/a'}</Typography>
                  </div>

                  <div className="flex gap-2 items-center">
                    <img src="/images/blood group.svg" className="h-5 w-5" />
                    <Typography variant="small">{employee?.bloodGroup || 'N/a'}</Typography>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <DropdownMenu>
                <DropdownMenuTrigger className="focus:outline-none">
                  <img src="/images/options.svg" className="w-6 h-6  mt-5" alt="" />
                </DropdownMenuTrigger>
                <DropdownMenuContent className="mr-2 bg-white shadow-lg p-1 rounded-md">
                  {hasPermission('profiles', 'createAndUpdate') && (
                    <DropdownMenuItem onClick={() => navigate('/employees/edit-employee/' + employee.id)}>
                      <Typography variant="small">Edit Profile</Typography>
                    </DropdownMenuItem>
                  )}
                  {(hasPermission('users', 'activateUser')) && (
                    <DropdownMenuItem
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteActivateDeactivate(
                          employee?.status === 'deleted'
                            ? {
                                id: employee?.user?.id,
                                status: employee?.user?.status,
                              }
                            : {
                                id: employee?.user?.id,
                                status: employee?.status,
                              },
                        );
                      }}
                    >
                      <Typography variant="small">
                        {employee?.status === 'deleted' ? 'Activate User' : 'Deactivate User'}
                      </Typography>
                    </DropdownMenuItem>
                  )}

                  {hasPermission('users', 'resetPassword') && (
                    <DropdownMenuItem onClick={() => changePassword(employee?.user?.id)}>
                      <div className="text-xs">Reset Password</div>
                    </DropdownMenuItem>
                  )}
                  {hasPermission('users', 'updateRole') && (
                    <DropdownMenuItem
                      onClick={() =>
                        onDialogChange('assign-role', true, {
                          id: employee?.user?.id,
                          roleId: employee?.user?.role?.id,
                          updateRole: true,
                        })
                      }
                    >
                      <div className="text-xs">Assign Role</div>
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          <div className="flex px-5 items-center">
            <div className="flex items-center">
              <div className="bg-primary h-2 w-2 rounded-full" />
              <div className="bg-primary h-[1px] w-3" />
            </div>
            <Typography variant="body" className="font-medium">
              Other Details
            </Typography>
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
              <Typography variant="small">
                {dateUtil(employee?.dateOfJoining).format('dd MMM yyyy') || 'N/a'}
              </Typography>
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
            <div>
              <Typography variant="body-small" className="text-[#8a8a8b] mb-2">
                Role
              </Typography>
              <Typography variant="small"> {employee?.user?.role?.name || 'N/A'}</Typography>
            </div>
          </div>

          <Separator className="my-4" />
          <EmployeeManagementTabs id={id || ''} />
        </div>
      )}
      <SalaryStructure refetch={fetch} dialogKey="salary-structure" />
      <ChangePassword dialogKey="changePassword" />
      <AssignRole refetch={fetch} dialogKey="assign-role" />
      <DeleteActivateDeactivate dialogKey="deleteEmployee" fetch={fetch} />
    </Fragment>
  );
};

export default EmployeeDetails;
