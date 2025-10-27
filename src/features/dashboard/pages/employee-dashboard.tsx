import SEO from '@/components/common/seo';
import { Typography } from '@/components/common/typography';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import DeleteLeave from '@/features/leaves/components/delete-leave';
import LeaveAction from '@/features/leaves/components/leave-action';
import { useActionStore } from '@/features/leaves/components/toggle-store';
import Header, { HeaderPageTitle } from '@/features/shared/header';
import { search } from '@/http/generic-api';
import { useAuthStore, useDialogStore, useLeavePendigsStore, useLeaveStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { ILeave } from '@/types/leaves';
import cn from '@/utils/cn';
import { dateUtil } from '@/utils/date';
import { Check, Info, X } from 'lucide-react';
import { Fragment, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import CheckInOut from '../components/check-in-out';
import NotificationsList from '../components/notifications-list';
import AppAvatar from '@/components/common/app-avatar';

interface IRequestStatus {
  leaveId: string;
}

const EmployeeDashboard = () => {
  // const projects = [
  //   {
  //     id: 1,
  //     title: 'Politic Me',
  //     status: 'AtRisk',
  //     message: 'Bumblebee Global Visa & Passport Services will help travelers who need renew passports.',
  //     date: '07 Oct, 2020',
  //   },
  //   {
  //     id: 2,
  //     title: 'Bumble Bee',
  //     status: 'OnTrack',
  //     message: 'Bumblebee Global Visa & Passport Services will help travelers who need renew passports.',
  //     date: '07 Oct, 2020',
  //   },
  //   {
  //     id: 3,
  //     title: 'OnTrack',
  //     status: 'TobeStarted',
  //     message: 'Love clubbing together with friends, family to buy a group gift for a special someone.',
  //     date: '05 Oct, 2020',
  //   },
  //   {
  //     id: 4,
  //     title: 'OnTrack',
  //     status: 'TobeStarted',
  //     message: 'Love clubbing together with friends, family to buy a group gift for a special someone.',
  //     date: '05 Oct, 2020',
  //   },
  // ];

  const { entities: leaves, setEntities, reset } = useLeaveStore();
  const { entities, setEntities: setPendingEntities, reset: resetPending } = useLeavePendigsStore();
  const { action, setAction } = useActionStore();
  const { onDialogChange, dialogs } = useDialogStore();
  const [loadingLeaves, setLoadingLeaves] = useState<boolean>(false);
  const { hasPermission } = useUserPermissionsStore();
  const user = useAuthStore((store) => store.user);

  const fetch = async () => {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const response = await search<ILeave>('leaves/dashboard/search', {
        query: { statusType: today.toISOString() },
        serverPaging: false,
      });
      if (response) setEntities(response);
    } catch (error) {
      console.log(error);
    }
  };

  const fetchPending = async () => {
    try {
      setLoadingLeaves(true);
      const response = await search<ILeave>('leaves/dashboard/search', {
        query: { status: 'pending', serverPaging: false },
      });
      if (response) setPendingEntities(response);
    } catch (error) {
      toast.error('Error getting Leaves');
    } finally {
      setLoadingLeaves(false);
    }
  };

  const fetchAgain = () => {
    if (hasPermission('leaves', 'dashboardSearch')) {
      fetch();
      fetchPending();
    }
  };

  useEffect(() => {
    console.log(hasPermission('leaves', 'dashboardSearch'));
    if (hasPermission('leaves', 'dashboardSearch')) {
      fetchAgain();
    }
  }, []);

  const checkInOut = () => {
    onDialogChange('checkInOut', true);
  };

  const notificationsList = () => {
    onDialogChange('notificationsList', true);
  };

  useEffect(() => {
    return () => {
      reset();
      resetPending();
    };
  }, []);

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Dashboard</HeaderPageTitle>
        <SEO title="Dashboard | Bteam" description="Dashboard page for Bteam" name="Bteam" type="webapp" />
        <div className="hidden sm:flex items-center gap-2 border-r-2 pr-4 justify-center">
          <div className="flex justify-end mr-3">
            <div className="flex items-center gap-2">
              <div>
                <h3 className="text-[#52575D] text-xs text-end">Last In </h3>
                <p className="text-primary text-xs">{dateUtil(user?.updatedAt).format('hh:mm a')}</p>
              </div>
              <div>
                <img onClick={checkInOut} src="/images/logout.svg" className="h-6 w-6" />
              </div>
            </div>
          </div>
          <img onClick={notificationsList} src="/images/ic_notify.svg" className="h-4 w-4 mr-2" />
        </div>
      </Header>
      <div className="lg:flex  bg-white overflow-y-scroll no-scrollbar">
        <div className="flex-[1.3]">
          <div className="flex flex-col md:flex-row p-2 justify-between items-center bg-gradient-to-b from-primary-light to-primary text-white px-5 rounded-3xl mb-4">
            <div>
              <div className="flex gap-2 pb-4">
                <img className="w-4 h-4" src="/images/sidebar-inactive/whiteCalendar.svg" />
                <h3 className="text-xs">{dateUtil(new Date()).format('dd LLLL yyyy, hh:mm a')}</h3>
              </div>
              <h4 className="pb-2 text-xs">Hello, {user?.fullName || 'Not Available'}</h4>
              <p className="text-sm font-bold">Manage all task related activities</p>
            </div>
            <div>
              <img src="/images/2206 (1) copy.png" className="h-28 w-40" />
            </div>
          </div>

          {leaves?.length > 0 && (
            <div className="bg-white mb-4 rounded-lg ">
              <Typography variant="body" className="font-semibold mb-2">
                Today's Leaves
              </Typography>
              <div className="border overflow-auto no-scrollbar rounded-xl">
                <table className="md:w-full w-max  ">
                  <thead className="text-[#a9abac] text-xs">
                    <tr className="h-10 border-b">
                      <th align="left" className="p-2 pl-4 font-thin w-2/6">
                        Detail
                      </th>
                      <th align="center" className="p-2 font-thin w-2/6">
                        Duration
                      </th>
                      <th align="center" className="p-2 font-thin w-2/6">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {leaves.map((leave: ILeave, index) => (
                      <tr key={index}>
                        <td align="left" className="p-2 pl-4 w-2/6">
                          <div className="flex gap-3 items-center ">
                            <AppAvatar src={leave?.profile?.imgUrl} name={leave?.profile?.fullName} />
                            <div className="flex flex-col">
                              <span className="text-xs font-bold w-max">{leave?.profile?.employeeId}</span>
                              <span className="text-xs text-[#5c5b5b] w-max">{leave?.profile?.fullName || 'N/A'}</span>
                            </div>
                          </div>
                        </td>

                        <td align="center" className="p-2 w-2/6">
                          <div className="flex gap-2 justify-center">
                            <img className="w-4 h-4" src="/images/sidebar-inactive/Calendar.svg" />
                            <span className="text-xs text-[#4a4949] w-max">
                              {dateUtil(leave?.fromDate).format('dd MMM')} - {dateUtil(leave?.toDate).format('dd MMM')}
                            </span>
                          </div>
                        </td>

                        <td className="p-2 pr-4 w-2/6" align="center">
                          <span
                            className={cn(
                              'text-xs px-2 text-white rounded-md flex gap-1 items-center capitalize w-max py-1',
                              leave?.status === 'approved'
                                ? 'bg-green-600'
                                : leave.status === 'cancelled'
                                  ? 'bg-primary'
                                  : 'bg-gray-500',
                            )}
                          >
                            {leave?.status === 'approved' ? (
                              <Check size={14} />
                            ) : leave.status === 'cancelled' ? (
                              <Info size={14} />
                            ) : (
                              <X size={14} />
                            )}
                            {leave?.status || 'N/A'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {entities?.length > 0 && (
            <div className="bg-white mb-4 rounded-lg">
              <Typography variant="body" className="font-semibold mb-2">
                Requested Leaves
              </Typography>
              <div className="border overflow-auto no-scrollbar rounded-xl">
                <table className="md:w-full w-max">
                  <thead className="text-[#a9abac] text-xs">
                    <tr className="h-10 border-b">
                      <th align="left" className="p-2 pl-4 font-thin w-2/6">
                        Detail
                      </th>
                      <th align="center" className="p-2 font-thin w-2/6">
                        Duration
                      </th>
                      <th align="center" className="p-2 pl-3 font-thin w-2/6">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {entities.map((leave: ILeave, index) => (
                      <tr key={index}>
                        <td align="left" className="p-2 pl-4 w-2/6">
                          <div className="flex gap-3 items-center ">
                            {/* <Avatar className="border border-primary">
                              <AvatarImage className="object-cover object-top" src={leave?.profile?.imgUrl} />
                              <AvatarFallback>
                                <img className="p-2" src="/images/sidebar-inactive/Employees.svg" />
                              </AvatarFallback>
                            </Avatar> */}
                            <AppAvatar src={leave?.profile?.imgUrl} name={leave?.profile?.fullName} />
                            <div className="flex flex-col">
                              <span className="text-xs font-bold w-max">{leave?.profile?.employeeId}</span>
                              <span className="text-xs text-[#5c5b5b] w-max">{leave?.profile?.fullName || 'N/A'}</span>
                            </div>
                          </div>
                        </td>

                        <td align="center" className="p-2 w-2/6">
                          <div className="flex gap-2 justify-center">
                            <img className="w-4 h-4" src="/images/sidebar-inactive/Calendar.svg" />
                            <span className="text-xs text-[#4a4949] w-max">
                              {dateUtil(leave?.fromDate).format('dd MMM')} - {dateUtil(leave?.toDate).format('dd MMM')}
                            </span>
                          </div>
                        </td>

                        <td className="p-2 w-2/6" align="center">
                          <div className="flex justify-center items-center gap-3">
                            <span
                              className={cn(
                                'text-xs px-2 text-white rounded-md flex gap-1 items-center capitalize w-max py-1 bg-primary',
                              )}
                            >
                              <Info size={14} />

                              {leave?.status || 'N/A'}
                            </span>
                            {/* <DropdownMenu>
                              <DropdownMenuTrigger className="focus:outline-none">
                                <img src="/images/options.svg" className="w-5 h-5" alt="" />
                              </DropdownMenuTrigger>
                              <DropdownMenuContent className="mr-4 bg-white shadow-lg p-2 rounded-md">
                                {hasPermission('leaves', 'rejectLeave') && (
                                  <DropdownMenuItem
                                    onClick={(e) => {  <DropdownMenu>
                              <DropdownMenuTrigger className="focus:outline-none">
                                <img src="/images/options.svg" className="w-5 h-5" alt="" />
                              </DropdownMenuTrigger>
                              <DropdownMenuContent className="mr-4 bg-white shadow-lg p-2 rounded-md">
                                {hasPermission('leaves', 'rejectLeave') && (
                                  <DropdownMenuItem
                                    onClick={(e) => {
                                      onDialogChange('leaveAction', true, { path: 'reject', leaveId: leave?.id }),
                                        e.stopPropagation();
                                    }}
                                  >
                                    <Typography variant="small">Reject</Typography>
                                  </DropdownMenuItem>
                                )}
                                {hasPermission('leaves', 'approveLeave') && (
                                  <DropdownMenuItem
                                    onClick={(e) => {
                                      onDialogChange('leaveAction', true, { path: 'approve', leaveId: leave?.id }),
                                        e.stopPropagation();
                                    }}
                                  >
                                    <Typography variant="small">Approve</Typography>
                                  </DropdownMenuItem>
                                )}
                                {hasPermission('leaves', 'cancelLeave') && (
                                  <DropdownMenuItem
                                    onClick={(e) => {
                                      onDialogChange('leaveAction', true, {
                                        path: 'cancel',
                                        leaveId: leave?.id,
                                      }),
                                        e.stopPropagation();
                                    }}
                                  >
                                    <Typography variant="small">Cancel</Typography>
                                  </DropdownMenuItem>
                                )}
                               
                              </DropdownMenuContent>
                            </DropdownMenu>
                                      onDialogChange('leaveAction', true, { path: 'reject', leaveId: leave?.id }),
                                        e.stopPropagation();
                                    }}
                                  >
                                    <Typography variant="small">Reject</Typography>
                                  </DropdownMenuItem>
                                )}
                                {hasPermission('leaves', 'approveLeave') && (
                                  <DropdownMenuItem
                                    onClick={(e) => {
                                      onDialogChange('leaveAction', true, { path: 'approve', leaveId: leave?.id }),
                                        e.stopPropagation();
                                    }}
                                  >
                                    <Typography variant="small">Approve</Typography>
                                  </DropdownMenuItem>
                                )}
                                {hasPermission('leaves', 'cancelLeave') && (
                                  <DropdownMenuItem
                                    onClick={(e) => {
                                      onDialogChange('leaveAction', true, {
                                        path: 'cancel',
                                        leaveId: leave?.id,
                                      }),
                                        e.stopPropagation();
                                    }}
                                  >
                                    <Typography variant="small">Cancel</Typography>
                                  </DropdownMenuItem>
                                )}
                              
                              </DropdownMenuContent>
                            </DropdownMenu> */}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        <div className="flex-1 sm:ml-1 lg:ml-6 ml-auto">
          <div className="flex flex-col md:flex-row gap-2 mb-4">
            <div className="flex-1 bg-[#FF7476] bg-cover bg-center text-[#FFFFFF] px-4 pt-4 mr-4 h-24 rounded-2xl">
              <div className="flex justify-between items-end mb-4">
                <h2 className="text-2xl font-bold">0</h2>
                <h4 className="text-xs">0</h4>
              </div>
              <div>
                <p className="text-xs">Deadlines</p>
              </div>
            </div>

            <div className="flex-1 bg-gradient-to-b from-[#FFCE00] to-[#FEBE73] bg-cover bg-center text-[#FFFFFF] px-4 pt-4 mr-4 h-24 rounded-2xl">
              <div className="flex justify-between items-end mb-4">
                <h2 className="text-2xl font-bold">0</h2>
                <h4 className="text-xs">0</h4>
              </div>
              <div>
                <p className="text-xs">At Risk</p>
              </div>
            </div>
            <div className=" flex-1 bg-gradient-to-b from-[#B3B8BD] to-[#676B70] bg-cover bg-center text-[#FFFFFF] px-4 pt-4 mr-4 h-24 rounded-2xl">
              <div className="flex justify-between items-end mb-4">
                <h2 className="text-2xl font-bold">0</h2>
                <h4 className="text-xs">0</h4>
              </div>
              <div>
                <p className="text-xs">To Be Started</p>
              </div>
            </div>
          </div>

          {/* <div className="bg-white shadow-md shadow-[#0000001C] mb-6 rounded-lg ">
            <div className="h-12 flex justify-between items-center pl-5 p-1 border-b">
              <h2 className="text-[#1C1D1E] text-sm font-bold">Projects Timeline Overview</h2>
            </div>
            <div className="h-[calc(100dvh-230px)] sm:h-[calc(100dvh-233px)] md:h-[calc(100dvh-294px)] lg:h-[calc(100dvh-270px)] overflow-y-scroll no-scrollbar">
              {projects?.map((project, index) => (
                <div key={index} className="p-3 px-4 flex border-b">
                  <div className="flex h-10 w-10 text-center bg-gradient-to-b from-[#058BF7] to-[#1AADFD] shadow-lg shadow-[#0A93F83B] text-white rounded-lg">
                    <h4 className="text-xs pb-2">IOS APP</h4>
                  </div>
                  <div className="flex-1 ml-4">
                    <div className="flex justify-between mb-2">
                      <h2 className="text-sm text-[#1C1D1E] font-bold">{project.title}</h2>
                      <h3 className={`text-xs text-[#1C1D1E] status-dot status-${project.status}`}>{project.status}</h3>
                    </div>
                    <div className="mb-3 pr-12">
                      <p className="text-xs text-[#7e7f80]">{project.message}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <img className="w-4 h-4" src="/images/sidebar-inactive/Calendar.svg" />
                      <p className="text-xs text-[#222431]">{project.date}</p>
                    </div>
                  </div>
                </div>
              ))}
              <div className="fixed right-3 bottom-1"></div>
            </div>
          </div> */}
        </div>
      </div>
      {dialogs["checkInOut"]&& <CheckInOut dialogKey="checkInOut" />}
      {/* {dialogs["notificationsList"]&& <NotificationsList dialogKey="notificationsList" />}
      {dialogs["deleteLeave"]&& <DeleteLeave fetchAgain={fetchAgain} dialogKey="deleteLeave" />}
      {dialogs["leaveAction"]&& <LeaveAction fetchAgain={fetchAgain} dialogKey="leaveAction" />} */}
    </Fragment>
  );
};
export default EmployeeDashboard;
