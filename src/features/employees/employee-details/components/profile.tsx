import AppAvatar from '@/components/common/app-avatar';
import Loader from '@/components/common/loaders/loader';
import { Typography } from '@/components/common/typography';
import { DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { get } from '@/http/generic-api';
import { useDialogStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { IEmployee } from '@/types/employee';
import { dateUtil } from '@/utils/date';
import { DropdownMenu, DropdownMenuContent } from '@radix-ui/react-dropdown-menu';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate, useParams } from 'react-router-dom';
import { Fragment } from 'react/jsx-runtime';
import DeleteActivateDeactivate from './activate-deactivate-user';
import AssignRole from './assign-role';
import EditOfficialDetails from './edit-official-details';
import EditPersonalInformation from './edit-personal-information';
import EditTaxInformation from './edit-tax-information';
import EmployeeOfficialDetail from './employee-official-detail';
import { useEmployeeStore } from './employee-store';
import PersonalInformationDetail from './personal-information-detail';
import ChangePassword from './reset-password';
import SalaryDetail from './salary-detail';
import SalaryStructure from './salary-structure';
import TaxInformationDetail from './tax-information-detail';
import EditSalaryDetail from './edit-salary-detail';

const Profile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { onDialogChange, dialogs } = useDialogStore();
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
      toast.error(error instanceof Error ? error.message : String(error));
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

  return (
    <Fragment>
      {loading ? (
        <div className="h-96 flex justify-center items-center">
          <Loader />
        </div>
      ) : (
        <div>
          <div className="flex justify-between gap-4 p-5 box-shadow rounded-xl mb-8">
            <div className="flex md:flex-row flex-col gap-5">
              <div className="w-20 h-20 rounded-full">
                <AppAvatar className="w-20 h-20 text-4xl" src={employee?.imgUrl} name={employee?.user?.fullName} />
              </div>
              <div className="flex flex-col mt-2 gap-2">
                <Typography variant="body-small" className="font-medium">
                  {employee?.fullName || '--'}
                </Typography>
                <Typography variant="small">{employee?.designation?.name || '--'}</Typography>
                <Typography variant="small" className="text-gray-500">{employee?.address || '--'}</Typography>
              </div>
              {/* <div className="grid xl:grid-cols-3 md:grid-cols-2 grid-cols-1 gap-3">
                  <div className="flex gap-2 items-center">
                    <img src="/images/phone.svg" />
                    <Typography variant="small">{employee?.user?.phone || '--'}</Typography>
                  </div>
                  <div className="flex gap-2 items-center">
                    <img src="/images/email.svg" />
                    <Typography variant="small">{employee?.user?.email || '--'}</Typography>
                  </div>
                  <div className="flex gap-2 items-center">
                    <img src="/images/dob.svg" />
                    <Typography variant="small">{dateUtil(employee?.dob).format('dd MMM yyyy') || '--'}</Typography>
                  </div>
                  <div className="flex gap-2 items-center">
                    <img src="/images/address.svg" />
                    <Typography variant="small">{employee?.address || '--'}</Typography>
                  </div>
                  <div className="flex gap-2 items-center">
                    <img src="/images/blood group.svg" className="h-5 w-5" />
                    <Typography variant="small">{employee?.bloodGroup || '--'}</Typography>
                  </div>
                </div> */}
            </div>

            <div className='border border-primary rounded-full flex items-center justify-center h-max px-4'>
              <DropdownMenu modal={false}>
                <DropdownMenuTrigger className="focus:outline-none flex items-center justify-center py-1">
                  <span className="primary-icon" style={{ maskImage: 'url(/images/options.svg)', WebkitMaskImage: 'url(/images/options.svg)' }} />
                </DropdownMenuTrigger>
                <DropdownMenuContent className="mr-2 bg-white shadow-lg p-1 rounded-md">
                  {hasPermission('profiles', 'createAndUpdate') && (
                    <DropdownMenuItem onClick={() => navigate('/employees/edit-employee/' + employee.id)}>
                      <Typography variant="small">Edit Profile</Typography>
                    </DropdownMenuItem>
                  )}
                  {hasPermission('users', 'activateUser') && (
                    <DropdownMenuItem
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteActivateDeactivate(
                          employee?.status === 'inactive'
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
                        {employee?.status === 'inactive' ? 'Activate User' : 'Deactivate User'}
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

          <PersonalInformationDetail />
          <EmployeeOfficialDetail />
          <TaxInformationDetail />
          <SalaryDetail />


        </div>
      )}
      {dialogs['salary-structure'] && <SalaryStructure refetch={fetch} dialogKey="salary-structure" />}
      {dialogs['changePassword'] && <ChangePassword dialogKey="changePassword" />}
      {dialogs['assign-role'] && <AssignRole refetch={fetch} dialogKey="assign-role" />}
      {dialogs['deleteEmployee'] && <DeleteActivateDeactivate dialogKey="deleteEmployee" fetch={fetch} />}
      {dialogs['edit-personal-information'] && <EditPersonalInformation refetch={fetch} dialogKey="edit-personal-information" />}
      {dialogs['edit-official-details'] && <EditOfficialDetails refetch={fetch} dialogKey="edit-official-details" />}
      {dialogs['edit-tax-information'] && <EditTaxInformation refetch={fetch} dialogKey="edit-tax-information" />}
      {dialogs['edit-salary-detail'] && <EditSalaryDetail refetch={fetch} dialogKey="edit-salary-detail" />}
    </Fragment>
  );
};

export default Profile;
