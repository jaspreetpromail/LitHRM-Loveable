import Loader from '@/components/common/loaders/loader';
import { Typography } from '@/components/common/typography';
import { DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Separator } from '@/components/ui/separator';
import Header, { HeaderPageTitle } from '@/features/shared/header';
import { get } from '@/http/generic-api';
import { useDialogStore, useSidebarStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { IEmployee } from '@/types/employee';
import cn from '@/utils/cn';
import { dateUtil } from '@/utils/date';
import { DropdownMenu, DropdownMenuContent } from '@radix-ui/react-dropdown-menu';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate, useParams } from 'react-router-dom';
import { Fragment } from 'react/jsx-runtime';
import { useEmployeeStore } from './employee-store';
import SalaryStructure from './salary-structure';
import ChangePassword from './reset-password';
import AssignRole from './assign-role';
import DeleteActivateDeactivate from './activate-deactivate-user';
import AppAvatar from '@/components/common/app-avatar';



const Profile = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { expanded } = useSidebarStore();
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

    return (
        <Fragment>
            {loading ? (
                <div className="h-96 flex justify-center items-center">
                    <Loader />
                </div>
            ) : (
                <div>
                    <div className="flex justify-between gap-4 p-5 box-shadow rounded-xl mb-8">
                        <div className="flex md:flex-row flex-col gap-8">
                            <div className="w-24 h-24 rounded-full">
                                <AppAvatar className='w-24 h-24 text-4xl' src={employee?.imgUrl} name={employee?.user?.fullName} />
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

                    <div className="flex px-5 items-center mb-6">
                        <div className="flex items-center">
                            <div className="bg-primary h-2 w-2 rounded-full" />
                            <div className="bg-primary h-[1px] w-3" />
                        </div>
                        <Typography variant="body" className="font-medium">
                            Other Details
                        </Typography>
                    </div>

                    <div className="py-2 space-y-2 gap-x-4 px-10 ">
                        <div className='flex justify-center item-right space-y-2 lg:justify-between lg:gap-10 2xl:w-2/3'>
                            <Typography variant="body-small" className="text-[#8a8a8b] mb-2">
                                Employee Type
                            </Typography>
                            <Typography variant="small"> {employee?.employeeType || 'N/a'}</Typography>
                        </div>
                        <div className='flex justify-center item-right space-y-2 lg:justify-between lg:gap-10 2xl:w-2/3'>
                            <Typography variant="body-small" className="text-[#8a8a8b] mb-2">
                                Employee Code
                            </Typography>
                            <Typography variant="small"> {employee?.employeeId || 'N/A'}</Typography>
                        </div>
                        <div className='flex justify-center item-right space-y-2 lg:justify-between lg:gap-10 2xl:w-2/3'>
                            <Typography variant="body-small" className="text-[#8a8a8b] mb-2">
                                Designation
                            </Typography>
                            <Typography variant="small"> {employee?.designation?.name || 'N/a'}</Typography>
                        </div>
                        <div className='flex justify-center item-right space-y-2 lg:justify-between lg:gap-10 2xl:w-2/3'>
                            <Typography variant="body-small" className="text-[#8a8a8b] mb-2">
                                Department
                            </Typography>
                            <Typography variant="small"> {employee?.department?.name || 'N/a'}</Typography>
                        </div>
                        <div className='flex justify-center item-right space-y-2 lg:justify-between lg:gap-10 2xl:w-2/3'>
                            <Typography variant="body-small" className="text-[#8a8a8b] mb-2">
                                Date of Joining
                            </Typography>
                            <Typography variant="small">
                                {dateUtil(employee?.dateOfJoining).format('dd MMM yyyy') || 'N/a'}
                            </Typography>
                        </div>
                        <div className='flex justify-center item-right space-y-2 lg:justify-between lg:gap-10 2xl:w-2/3'>
                            <Typography variant="body-small" className="text-[#8a8a8b] mb-2">
                                ESI Number
                            </Typography>
                            <Typography variant="small"> {employee?.esiAccount || 'N/A'}</Typography>
                        </div>
                        <div className='flex justify-center item-right space-y-2 lg:justify-between lg:gap-10 2xl:w-2/3'>
                            <Typography variant="body-small" className="text-[#8a8a8b] mb-2">
                                PF No
                            </Typography>
                            <Typography variant="small"> {employee?.pfAccount || 'N/A'}</Typography>
                        </div>
                        <div className='flex justify-center item-right space-y-2 lg:justify-between lg:gap-10 2xl:w-2/3'>
                            <Typography variant="body-small" className="text-[#8a8a8b] mb-2">
                                Role
                            </Typography>
                            <Typography variant="small"> {employee?.user?.role?.name || 'N/A'}</Typography>
                        </div>
                    </div>

                    {/* <Separator className="my-4" /> */}
                    {/* <EmployeeManagementTabs id={id || ''} /> */}
                </div>
            )}
            {dialogs['salary-structure'] && <SalaryStructure refetch={fetch} dialogKey="salary-structure" />}
            {dialogs['changePassword'] && <ChangePassword dialogKey="changePassword" />}
            {dialogs['assign-role'] && <AssignRole refetch={fetch} dialogKey="assign-role" />}
            {dialogs['deleteEmployee'] && <DeleteActivateDeactivate dialogKey="deleteEmployee" fetch={fetch} />}
        </Fragment>
    );
};

export default Profile;