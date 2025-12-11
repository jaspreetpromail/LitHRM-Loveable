// import Loader from '@/components/common/loaders/loader';
// import { Typography } from '@/components/common/typography';
// import { DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
// import { Separator } from '@/components/ui/separator';
// import Header, { HeaderPageTitle } from '@/features/shared/header';
// import { get } from '@/http/generic-api';
// import { useDialogStore, useSidebarStore } from '@/stores';
// import { useUserPermissionsStore } from '@/stores/user-permissions';
// import { IEmployee } from '@/types/employee';
// import cn from '@/utils/cn';
// import { dateUtil } from '@/utils/date';
// import { DropdownMenu, DropdownMenuContent } from '@radix-ui/react-dropdown-menu';
// import { useEffect, useState } from 'react';
// import toast from 'react-hot-toast';
// import { useNavigate, useParams } from 'react-router-dom';
// import { Fragment } from 'react/jsx-runtime';
// import DeleteActivateDeactivate from './components/activate-deactivate-user';
// import AssignRole from './components/assign-role';
// import EmployeeManagementTabs from './components/employee-management-tabs';
// import { useEmployeeStore } from './components/employee-store';
// import ChangePassword from './components/reset-password';
// import SalaryStructure from './components/salary-structure';

// const EmployeeDetails = () => {
//   const { id } = useParams();
//   const navigate = useNavigate();
//   const { expanded } = useSidebarStore();
//   const { onDialogChange, dialogs } = useDialogStore();
//   const { employee, setEmployee } = useEmployeeStore();
//   const [loading, setLoading] = useState<boolean>(false);
//   const { hasPermission } = useUserPermissionsStore();

//   const fetch = async () => {
//     try {
//       if (!hasPermission('profiles', 'get')) {
//         return;
//       }
//       setLoading(true);
//       const response = await get<IEmployee>('profiles', { id });
//       if (response) setEmployee(response);
//     } catch (error) {
//       toast.error('Unable get Employee');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const changePassword = (id: string) => {
//     onDialogChange('changePassword', true, { id });
//   };

//   const deleteActivateDeactivate = (user: { id: string; status: string }) => {
//     onDialogChange('deleteEmployee', true, user);
//   };

//   useEffect(() => {
//     fetch();
//   }, [id]);

//   const hasViewPermission = hasPermission('profiles', 'get');

//   return (
//     <Fragment>
//       <Header>
//         <HeaderPageTitle>Employee's</HeaderPageTitle>
//       </Header>
//       {loading ? (
//         <div className="h-96 flex justify-center items-center">
//           <Loader />
//         </div>
//       ) : (
//         <div
//           className={cn(
//             'bg-white mt-[2px] rounded-xl box-shadow h-[calc(100dvh-100px)] sm:h-[calc(100dvh-100px)] md:h-[calc(100dvh-100px)] lg:h-[calc(100dvh-100px)] overflow-y-scroll overflow-x-scroll duration-500 transition-all no-scrollbar',
//             expanded ? 'w-[calc(100dvw-304px)]' : 'w-[calc(100dvw-129px)]',
//           )}
//         >
//           <div className="flex justify-between gap-4 p-5">
//             <div className="flex md:flex-row flex-col gap-8">
//               <div className="border w-28 h-28 rounded-full">
//                 <img
//                   className="object-cover w-28 h-28 rounded-full object-top max-w-none"
//                   src={employee?.imgUrl ? employee?.imgUrl : '/images/sidebar-inactive/Employees.svg'}
//                 />
//               </div>
//               <div className="flex flex-col gap-3 w-full">
//                 <Typography variant="body-small" className="font-medium pl-5">
//                   {employee?.fullName || 'N/a'}
//                 </Typography>
//                 <div className="grid xl:grid-cols-3 md:grid-cols-2 grid-cols-1 gap-3">
//                   <div className="flex gap-2 items-center">
//                     <img src="/images/phone.svg" />
//                     <Typography variant="small">{employee?.user?.phone || 'N/a'}</Typography>
//                   </div>
//                   <div className="flex gap-2 items-center">
//                     <img src="/images/email.svg" />
//                     <Typography variant="small">{employee?.user?.email || 'N/a'}</Typography>
//                   </div>
//                   <div className="flex gap-2 items-center">
//                     <img src="/images/dob.svg" />
//                     <Typography variant="small">{dateUtil(employee?.dob).format('dd MMM yyyy') || 'N/a'}</Typography>
//                   </div>
//                   <div className="flex gap-2 items-center">
//                     <img src="/images/address.svg" />
//                     <Typography variant="small">{employee?.address || 'N/a'}</Typography>
//                   </div>
//                   <div className="flex gap-2 items-center">
//                     <img src="/images/blood group.svg" className="h-5 w-5" />
//                     <Typography variant="small">{employee?.bloodGroup || 'N/a'}</Typography>
//                   </div>
//                 </div>
//               </div>
//             </div>

//             <div>
//               <DropdownMenu>
//                 <DropdownMenuTrigger className="focus:outline-none">
//                   <img src="/images/options.svg" className="w-6 h-6  mt-5" alt="" />
//                 </DropdownMenuTrigger>
//                 <DropdownMenuContent className="mr-2 bg-white shadow-lg p-1 rounded-md">
//                   {hasPermission('profiles', 'createAndUpdate') && (
//                     <DropdownMenuItem onClick={() => navigate('/employees/edit-employee/' + employee.id)}>
//                       <Typography variant="small">Edit Profile</Typography>
//                     </DropdownMenuItem>
//                   )}
//                   {hasPermission('users', 'activateUser') && (
//                     <DropdownMenuItem
//                       onClick={(e) => {
//                         e.stopPropagation();
//                         deleteActivateDeactivate(
//                           employee?.status === 'inactive'
//                             ? {
//                                 id: employee?.user?.id,
//                                 status: employee?.user?.status,
//                               }
//                             : {
//                                 id: employee?.user?.id,
//                                 status: employee?.status,
//                               },
//                         );
//                       }}
//                     >
//                       <Typography variant="small">
//                         {employee?.status === 'inactive' ? 'Activate User' : 'Deactivate User'}
//                       </Typography>
//                     </DropdownMenuItem>
//                   )}

//                   {hasPermission('users', 'resetPassword') && (
//                     <DropdownMenuItem onClick={() => changePassword(employee?.user?.id)}>
//                       <div className="text-xs">Reset Password</div>
//                     </DropdownMenuItem>
//                   )}
//                   {hasPermission('users', 'updateRole') && (
//                     <DropdownMenuItem
//                       onClick={() =>
//                         onDialogChange('assign-role', true, {
//                           id: employee?.user?.id,
//                           roleId: employee?.user?.role?.id,
//                           updateRole: true,
//                         })
//                       }
//                     >
//                       <div className="text-xs">Assign Role</div>
//                     </DropdownMenuItem>
//                   )}
//                 </DropdownMenuContent>
//               </DropdownMenu>
//             </div>
//           </div>

//           <div className="flex px-5 items-center">
//             <div className="flex items-center">
//               <div className="bg-primary h-2 w-2 rounded-full" />
//               <div className="bg-primary h-[1px] w-3" />
//             </div>
//             <Typography variant="body" className="font-medium">
//               Other Details
//             </Typography>
//           </div>

//           <div className="py-2 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-y-2 gap-x-4 px-10">
//             <div>
//               <Typography variant="body-small" className="text-[#8a8a8b] mb-2">
//                 Employee Type
//               </Typography>
//               <Typography variant="small"> {employee?.employeeType || 'N/a'}</Typography>
//             </div>
//             <div>
//               <Typography variant="body-small" className="text-[#8a8a8b] mb-2">
//                 Employee Code
//               </Typography>
//               <Typography variant="small"> {employee?.employeeId || 'N/A'}</Typography>
//             </div>
//             <div>
//               <Typography variant="body-small" className="text-[#8a8a8b] mb-2">
//                 Designation
//               </Typography>
//               <Typography variant="small"> {employee?.designation?.name || 'N/a'}</Typography>
//             </div>
//             <div>
//               <Typography variant="body-small" className="text-[#8a8a8b] mb-2">
//                 Department
//               </Typography>
//               <Typography variant="small"> {employee?.department?.name || 'N/a'}</Typography>
//             </div>
//             <div>
//               <Typography variant="body-small" className="text-[#8a8a8b] mb-2">
//                 Date of Joining
//               </Typography>
//               <Typography variant="small">
//                 {dateUtil(employee?.dateOfJoining).format('dd MMM yyyy') || 'N/a'}
//               </Typography>
//             </div>
//             <div>
//               <Typography variant="body-small" className="text-[#8a8a8b] mb-2">
//                 ESI Number
//               </Typography>
//               <Typography variant="small"> {employee?.esiAccount || 'N/A'}</Typography>
//             </div>
//             <div>
//               <Typography variant="body-small" className="text-[#8a8a8b] mb-2">
//                 PF No
//               </Typography>
//               <Typography variant="small"> {employee?.pfAccount || 'N/A'}</Typography>
//             </div>
//             <div>
//               <Typography variant="body-small" className="text-[#8a8a8b] mb-2">
//                 Role
//               </Typography>
//               <Typography variant="small"> {employee?.user?.role?.name || 'N/A'}</Typography>
//             </div>
//           </div>

//           <Separator className="my-4" />
//           <EmployeeManagementTabs id={id || ''} />
//         </div>
//       )}
//       {dialogs['salary-structure'] && <SalaryStructure refetch={fetch} dialogKey="salary-structure" />}
//       {dialogs['changePassword'] && <ChangePassword dialogKey="changePassword" />}
//       {dialogs['assign-role'] && <AssignRole refetch={fetch} dialogKey="assign-role" />}
//       {dialogs['deleteEmployee'] && <DeleteActivateDeactivate dialogKey="deleteEmployee" fetch={fetch} />}
//     </Fragment>
//   );
// };

// export default EmployeeDetails;

import SEO from '@/components/common/seo';
import { Typography } from '@/components/common/typography';
import Header, { HeaderPageTitle } from '@/features/shared/header';
import { useSidebarStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import cn from '@/utils/cn';
import { Fragment, useState } from 'react';
import { useParams } from 'react-router-dom';
import Assets from './components/assests-list';
import DocumentList from './document-list';
import Incentives from './components/incentives';
import Profile from './components/profile';

const EmployeeDetails = () => {
  const { id } = useParams<{ id: string }>();
  const { expanded } = useSidebarStore();
  const { hasPermission } = useUserPermissionsStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('Profile');

  if (!id) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Typography variant="body">Employee ID not found</Typography>
      </div>
    );
  }

  const sidebarItems = [
    {
      label: 'Profile',
      darkIcon: '/images/profile-dark-icon.svg',
      lightIcon: '/images/profile-light-icon.svg',
      permission: { resource: 'profiles', action: 'getMyProfile' },
    },
    {
      label: 'Assets',
      darkIcon: '/images/assets-icon.svg',
      lightIcon: '/images/asset-icon.svg',
      permission: null,
    },
    {
      label: 'Documents',
      darkIcon: '/images/documents-icon.svg',
      lightIcon: '/images/document-icon.svg',
      permission: null,
    },
    {
      label: 'Incentives',
      darkIcon: '/images/incentives-icon.svg',
      lightIcon: '/images/incentive-icon.svg',
      permission: null,
    },
  ];

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Employee Profile</HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4" alt="Notifications" />
      </Header>

      <SEO title="Employee Profile | Bteam" description="Employee Profile page for Bteam" name="Bteam" type="webapp" />

      <div
        className={cn(
          'flex flex-col md:flex-row bg-white shadow-lg rounded-xl overflow-hidden transition-all duration-500 no-scrollbar',
          'h-[calc(100dvh-110px)] sm:h-[calc(100dvh-233px)] md:h-[calc(100dvh-110px)] lg:h-[calc(100dvh-110px)] xl:h-[calc(100dvh-120px)]',
          expanded ? 'w-[calc(100dvw-304px)]' : 'w-[calc(100dvw-129px)]',
        )}
      >
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-primary bg-opacity-50 z-40 md:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Sidebar */}
        <div
          className={cn(
            'bg-white box-shadow transition-transform duration-300 z-50',
            'md:relative md:translate-x-0 md:w-64 md:flex-shrink-0',
            'fixed left-0 top-0 h-full w-64',
            sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0',
          )}
        >
          <div className="p-4 md:p-6 space-y-4 h-full overflow-y-auto no-scrollbar">
            <div className="space-y-2">
              {sidebarItems
                .filter((item) =>
                  item.permission ? hasPermission(item.permission.resource, item.permission.action) : true,
                )
                .map((item, index) => (
                  <button
                    key={index}
                    className={cn(
                      'w-full flex items-center gap-2 px-3 py-2 rounded-md font-medium text-sm transition-colors',
                      activeTab === item.label ? 'bg-primary text-white' : 'hover:bg-gray-100 text-gray-700',
                    )}
                    onClick={() => {
                      setActiveTab(item.label);
                      setSidebarOpen(false);
                    }}
                  >
                    <img
                      src={activeTab === item.label ? item.lightIcon : item.darkIcon}
                      className="h-5 w-5 flex-shrink-0"
                      alt=""
                    />
                    <Typography variant="body" className="truncate">
                      {item.label}
                    </Typography>
                  </button>
                ))}
            </div>
          </div>
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto">
          <div className="p-4 sm:p-6 lg:p-8 space-y-4 sm:space-y-6">
            {activeTab === 'Profile' && <Profile />}
            {activeTab === 'Assets' && <Assets id={id} />}
            {activeTab === 'Documents' && <DocumentList id={id} />}
            {activeTab === 'Incentives' && <Incentives id={id} />}
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default EmployeeDetails;
