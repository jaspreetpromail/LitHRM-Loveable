import AppAvatar from '@/components/common/app-avatar';
import Loader from '@/components/common/loaders/loader';
import SEO from '@/components/common/seo';
import { Table, TableBody, TableData, TableHead, TableHeader, TableRow } from '@/components/common/table';
import { Typography } from '@/components/common/typography';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import DeleteLeave from '@/features/leaves/components/delete-leave';
import LeaveAction from '@/features/leaves/components/leave-action';
import EntitiesNotFound from '@/features/shared/entities-not-found';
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

const Dashboard = () => {
  const user = useAuthStore((store) => store.user);
  const { entities: leaves, setEntities, reset } = useLeaveStore();
  const { entities, setEntities: setPendingEntities, reset: restPending } = useLeavePendigsStore();
  const { onDialogChange, dialogs } = useDialogStore();
  const [loadingLeaves, setLoadingLeaves] = useState<boolean>(false);
  const { hasPermission } = useUserPermissionsStore();

  const fetch = async () => {
    if (!hasPermission('leaves', 'dashboardSearch')) {
      return;
    }
    const response = await search<ILeave>('leaves/dashboard/search', {
      query: { status: 'approved', currentDate: new Date().toISOString() },
      serverPaging: false,
    });
    if (response) setEntities(response);
  };

  const fetchPending = async () => {
    try {
      if (!hasPermission('leaves', 'dashboardSearch')) {
        return;
      }
      setLoadingLeaves(true);
      const response = await search<ILeave>('leaves/dashboard/search', {
        query: { status: 'pending' },
        serverPaging: false,
      });
      if (response) setPendingEntities(response);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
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
    fetchPending();
    fetch();
  }, []);

  const checkInOut = () => {
    onDialogChange('checkInOut', true);
    fetch();
  };

  const notificationsList = () => {
    onDialogChange('notificationsList', true);
    fetch();
  };

  const deleteLeave = (id: string) => {
    onDialogChange('deleteLeave', true, id);
  };

  useEffect(() => {
    return () => {
      reset();
      restPending();
    };
  }, []);

  // const projects = [
  //   {
  //     id: 1,
  //     code: 'PRJ-001',
  //     name: 'Project Alpha',
  //     title: 'Project Alpha',
  //     status: 'Completed',
  //     startDate: '2023-01-15',
  //     endDate: '2023-03-30',
  //     createdAt: '2023-01-01',
  //     progress: 100,
  //     team: ['Alice', 'Bob', 'Charlie'],
  //     message: 'Mobile app development for client X',
  //     date: '15 Jan - 30 Mar, 2023',
  //   },
  //   {
  //     id: 2,
  //     code: 'PRJ-002',
  //     name: 'Project Beta',
  //     title: 'Project Beta',
  //     status: 'In Progress',
  //     startDate: '2023-02-01',
  //     endDate: '2023-05-15',
  //     createdAt: '2023-01-20',
  //     progress: 65,
  //     team: ['David', 'Eve', 'Frank'],
  //     message: 'Web portal redesign',
  //     date: '01 Feb - 15 May, 2023',
  //   },
  //   {
  //     id: 3,
  //     code: 'PRJ-003',
  //     name: 'Project Gamma',
  //     title: 'Project Gamma',
  //     status: 'Pending',
  //     startDate: '2023-03-10',
  //     endDate: '2023-06-20',
  //     createdAt: '2023-02-15',
  //     progress: 20,
  //     team: ['Grace', 'Heidi', 'Ivan'],
  //     message: 'Database migration project',
  //     date: '10 Mar - 20 Jun, 2023',
  //   },
  //   {
  //     id: 4,
  //     code: 'PRJ-004',
  //     name: 'Project Delta',
  //     title: 'Project Delta',
  //     status: 'On Hold',
  //     startDate: '2023-01-20',
  //     endDate: '2023-04-10',
  //     createdAt: '2023-01-05',
  //     progress: 45,
  //     team: ['Judy', 'Kevin', 'Liam'],
  //     message: 'Internal API integration',
  //     date: '20 Jan - 10 Apr, 2023',
  //   },
  //   {
  //     id: 5,
  //     code: 'PRJ-005',
  //     name: 'Project Epsilon',
  //     title: 'Project Epsilon',
  //     status: 'Completed',
  //     startDate: '2023-01-15',
  //     endDate: '2023-03-30',
  //     createdAt: '2023-01-10',
  //     progress: 100,
  //     team: ['Alice', 'Bob', 'Charlie'],
  //     message: 'Security audit and fixes',
  //     date: '15 Jan - 30 Mar, 2023',
  //   },
  //   {
  //     id: 6,
  //     code: 'PRJ-006',
  //     name: 'Project Zeta',
  //     title: 'Project Zeta',
  //     status: 'In Progress',
  //     startDate: '2023-02-01',
  //     endDate: '2023-05-15',
  //     createdAt: '2023-01-25',
  //     progress: 65,
  //     team: ['David', 'Eve', 'Frank'],
  //     message: 'Customer feedback system',
  //     date: '01 Feb - 15 May, 2023',
  //   },
  //   {
  //     id: 7,
  //     code: 'PRJ-007',
  //     name: 'Project Eta',
  //     title: 'Project Eta',
  //     status: 'Pending',
  //     startDate: '2023-03-10',
  //     endDate: '2023-06-20',
  //     createdAt: '2023-02-10',
  //     progress: 20,
  //     team: ['Grace', 'Heidi', 'Ivan'],
  //     message: 'Cloud infrastructure setup',
  //     date: '10 Mar - 20 Jun, 2023',
  //   },
  //   {
  //     id: 8,
  //     code: 'PRJ-008',
  //     name: 'Project Theta',
  //     title: 'Project Theta',
  //     status: 'On Hold',
  //     startDate: '2023-01-20',
  //     endDate: '2023-04-10',
  //     createdAt: '2023-01-15',
  //     progress: 45,
  //     team: ['Judy', 'Kevin', 'Liam'],
  //     message: 'Legacy system retirement',
  //     date: '20 Jan - 10 Apr, 2023',
  //   },
  // ];

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Dashboard</HeaderPageTitle>
        <SEO title="Dashboard | Bteam" description="Dashboard page for Bteam" name="Bteam" type="webapp" />
        <div className="hidden sm:flex items-center gap-2 border-r-2 pr-4 justify-center">
          <div className="flex justify-end mr-3">
            <div className="flex items-center gap-2">
              <div className="grid">
                <Typography variant="table">Last In</Typography>
                <Typography variant="table" className="text-primary">
                  {dateUtil(user?.updatedAt).format('hh:mm a')}
                </Typography>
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
                <Typography variant="table" className="text-white">
                  {dateUtil(new Date()).format('dd LLLL yyyy, hh:mm a')}
                </Typography>
              </div>
              <Typography variant="table" className="pb-2 text-white">
                Hello, {user?.fullName || 'Not Available'}
              </Typography>
              <Typography variant="body-small" className="font-bold">
                Manage all task related activities
              </Typography>
            </div>
            <div>
              <img src="/images/2206 (1) copy.png" className="h-28 w-40" />
            </div>
          </div>

          <div className="bg-white mb-4 rounded-lg p-4">
            <Typography variant="body" className="font-semibold mb-2">
              Upcoming Leaves
            </Typography>
            <div className={cn(
              "border rounded-xl overflow-auto no-scrollbar",
              !loadingLeaves && leaves?.length < 0 ? "h-40" : "h-44"
            )}>
              <Table className={cn('w-full hxl:w-full', loadingLeaves && 'w-full', leaves?.length <= 0 && 'w-full')}>
                <TableHead>
                  <TableRow className="text-xs border-b h-12">
                    <TableHeader className="pl-8 min-w-40">Detail</TableHeader>
                    <TableHeader className="min-w-20">Duration</TableHeader>
                    <TableHeader className="min-w-32">Status</TableHeader>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {loadingLeaves ? (
                    <TableRow>
                      <TableData colSpan={3}>
                        <div className="h-10 flex justify-center items-center">
                          <Loader />
                        </div>
                      </TableData>
                    </TableRow>
                  ) : leaves?.length > 0 ? (
                    leaves.map((leave: ILeave, index) => (
                      <TableRow key={leave.id || index} className="hover:bg-[#F2F2F2]">
                        <TableData className="pl-6 text-[#4A4949] text-xs capitalize flex gap-3 items-center">
                          <AppAvatar src={leave?.profile?.imgUrl} name={leave?.profile?.fullName} />
                          <div className="flex flex-col">
                            <Typography variant="table" className="font-bold">
                              {leave?.profile?.employeeId}
                            </Typography>
                            <Typography variant="table" className="text-[#5c5b5b]">
                              {leave?.profile?.fullName || '--'}
                            </Typography>
                          </div>
                        </TableData>
                        <TableData className="text-[#4A4949] text-xs">
                          <div className="flex gap-1">
                            <img className="w-4 h-4" src="/images/sidebar-inactive/Calendar.svg" />
                            <Typography variant="table" className="text-xs text-[#4a4949] w-max">
                              {dateUtil(leave?.fromDate).format('dd MMM')} - {dateUtil(leave?.toDate).format('dd MMM')} ({leave?.dates?.[0]?.dayType || '--'})
                            </Typography>
                          </div>
                        </TableData>
                        <TableData className="text-[#4A4949] text-xs">
                          <Typography
                            variant="table"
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
                          </Typography>
                        </TableData>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableData colSpan={3} className="h-full">
                        <div className="h-full flex items-center justify-center">
                          <EntitiesNotFound name="Leaves" />
                        </div>
                      </TableData>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </div>

          <div className="bg-white mb-4 rounded-lg p-4">
            <Typography variant="body" className="font-semibold mb-2">
              Requested Leaves
            </Typography>
            <div className={cn(
              "border rounded-xl overflow-auto no-scrollbar",
              !loadingLeaves && leaves?.length < 0 ? "h-40" : "h-44"
            )}>
              <Table className={cn('w-full hxl:w-full', loadingLeaves && 'w-full', leaves?.length <= 0 && 'w-full')}>
                <TableHead>
                  <TableRow className="text-xs border-b h-12">
                    <TableHeader className="pl-8 min-w-40">Detail</TableHeader>
                    <TableHeader className="min-w-20">Duration</TableHeader>
                    <TableHeader className="min-w-32">Status</TableHeader>
                  </TableRow>
                </TableHead> 

                <TableBody>
                  {loadingLeaves ? (
                    <TableRow>
                      <TableData colSpan={3}>
                        <div className="h-96 flex justify-center items-center">
                          <Loader />
                        </div>
                      </TableData>
                    </TableRow>
                  ) : entities?.length > 0 ? (
                    entities.map((leave: ILeave, index) => (
                      <TableRow key={leave.id || index} className="hover:bg-[#F2F2F2]">
                        <TableData className="pl-6 text-[#4A4949] text-xs capitalize flex gap-3 items-center">
                          <AppAvatar src={leave?.profile?.imgUrl} name={leave?.profile?.fullName} />
                          <div className="flex flex-col">
                            <Typography variant="table" className="font-bold">
                              {leave?.profile?.employeeId}
                            </Typography>
                            <Typography variant="table" className="text-[#5c5b5b]">
                              {leave?.profile?.fullName || '--'}
                            </Typography>
                          </div>
                        </TableData>
                        <TableData className="text-[#4A4949] text-xs">
                          <div className='flex gap-1'>
                            <img className="w-4 h-4" src="/images/sidebar-inactive/Calendar.svg" />
                            <Typography variant="table" className="text-xs text-[#4a4949] w-max">
                              {dateUtil(leave?.fromDate).format('dd MMM')} - {dateUtil(leave?.toDate).format('dd MMM')} ({leave?.dates?.[0]?.dayType || '--'})
                            </Typography>
                          </div>
                        </TableData>
                        <TableData className="text-[#4A4949] text-xs">
                          <div className="flex gap-3">
                            <Typography
                              variant="table"
                              className="text-xs px-2 text-white rounded-md flex gap-1 items-center capitalize w-max py-1 bg-primary"
                            >
                              <Info size={14} />
                              {leave?.status || '--'}
                            </Typography>
                            {user?.role?.code !== 'EMPLOYEE' && (
                              <DropdownMenu modal={false}>
                                <DropdownMenuTrigger className="focus:outline-none">
                                  <img src="/images/options.svg" className="w-5 h-5" alt="" />
                                </DropdownMenuTrigger>
                                <DropdownMenuContent className="mr-4 bg-white shadow-lg p-2 rounded-md">
                                  {hasPermission('leaves', 'rejectLeave') && (
                                    <DropdownMenuItem
                                      onClick={(e) => {
                                        onDialogChange('leaveAction', true, { path: 'reject', leaveId: leave?.id });
                                        e.stopPropagation();
                                      }}
                                    >
                                      <Typography variant="small">Reject</Typography>
                                    </DropdownMenuItem>
                                  )}
                                  {hasPermission('leaves', 'approveLeave') && (
                                    <DropdownMenuItem
                                      onClick={(e) => {
                                        onDialogChange('leaveAction', true, { path: 'approve', leaveId: leave?.id });
                                        e.stopPropagation();
                                      }}
                                    >
                                      <Typography variant="small">Approve</Typography>
                                    </DropdownMenuItem>
                                  )}
                                  {hasPermission('leaves', 'cancelLeave') && (
                                    <DropdownMenuItem
                                      onClick={(e) => {
                                        onDialogChange('leaveAction', true, { path: 'cancel', leaveId: leave?.id });
                                        e.stopPropagation();
                                      }}
                                    >
                                      <Typography variant="small">Cancel</Typography>
                                    </DropdownMenuItem>
                                  )}
                                  {hasPermission('leaves', 'delete') && (
                                    <DropdownMenuItem
                                      onClick={(e) => {
                                        deleteLeave(leave?.id);
                                        e.stopPropagation();
                                      }}
                                    >
                                      <Typography variant="small">Delete</Typography>
                                    </DropdownMenuItem>
                                  )}
                                </DropdownMenuContent>
                              </DropdownMenu>
                            )}
                          </div>
                        </TableData>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableData colSpan={3} className="h-full">
                        <div className="h-full flex items- justify-center">
                          <EntitiesNotFound name="Leaves" />
                        </div>
                      </TableData>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        </div>

        <div className="flex-1 sm:ml-1 lg:ml-6 ml-auto">
          <div className="flex flex-col md:flex-row gap-2 mb-4">
            <div className="flex-1 bg-[#FF7476] bg-cover bg-center text-[#FFFFFF] px-4 pt-4 mr-4 h-24 rounded-2xl">
              <div className="flex justify-between items-end mb-4">
                <h2 className="text-2xl font-bold">0</h2>
                <h4 className="text-xs">+0</h4>
              </div>
              <div>
                <p className="text-xs">Deadlines</p>
              </div>
            </div>

            <div className="flex-1 bg-gradient-to-b from-[#FFCE00] to-[#FEBE73] bg-cover bg-center text-[#FFFFFF] px-4 pt-4 mr-4 h-24 rounded-2xl">
              <div className="flex justify-between items-end mb-4">
                <h2 className="text-2xl font-bold">0</h2>
                <h4 className="text-xs">-0</h4>
              </div>
              <div>
                <p className="text-xs">At Risk</p>
              </div>
            </div>
            <div className=" flex-1 bg-gradient-to-b from-[#B3B8BD] to-[#676B70] bg-cover bg-center text-[#FFFFFF] px-4 pt-4 mr-4 h-24 rounded-2xl">
              <div className="flex justify-between items-end mb-4">
                <h2 className="text-2xl font-bold">0</h2>
                <h4 className="text-xs">+0</h4>
              </div>
              <div>
                <p className="text-xs">To Be Started</p>
              </div>
            </div>
          </div>

          {/* <div className="bg-white shadow-md shadow-[#0000001C] mb-6 rounded-lg ">
            <div className="flex justify-between items-center p-4 border-b">
            <Typography variant="body" className="font-semibold mb-2">
                Projects Timeline Overview
              </Typography>
            </div>
            <div className="h-[calc(100dvh-230px)] sm:h-[calc(100dvh-233px)] md:h-[calc(100dvh-294px)] lg:h-[calc(100dvh-270px)] overflow-y-scroll no-scrollbar">
              {projects?.map((project, index) => (
                <div key={index} className="p-4 flex border-b items-center justify-center">
                  <div className="flex h-14 min-w-[3rem] items-center justify-center text-center bg-gradient-to-b from-[#058BF7] to-[#1AADFD] shadow-lg shadow-[#0A93F83B] text-white rounded-lg px-1">
                    <Typography variant="small" className="">
                      {project.code || 'APP'}
                    </Typography>
                  </div>
                  <div className="flex-1 ml-4">
                    <div className="flex justify-between mb-2">
                            <Typography variant="table" className="font-bold">
                        {project.title}
                      </Typography>
                      <Typography
                        variant="small"
                        className={`text-[#1C1D1E] status-dot status-${project.status.toLowerCase().replace(' ', '-')}`}
                      >
                        {project.status}
                      </Typography>
                    </div>
                    <div className="mb-3 pr-12">
                      <Typography variant="small" className="text-[#7e7f80]">
                        {project.message}
                      </Typography>
                    </div>
                    <div className="flex items-center gap-2">
                      <img className="w-4 h-4" src="/images/sidebar-inactive/Calendar.svg" />
                      <Typography variant="small" className="text-[#222431]">
                        {project.date}
                      </Typography>
                    </div>
                  </div>
                </div>
              ))}
              <div className="fixed right-3 bottom-1"></div>
            </div>
          </div> */}
        </div>
      </div>
      {dialogs['checkInOut'] && <CheckInOut dialogKey="checkInOut" />}
      {dialogs['notificationsList'] && <NotificationsList dialogKey="notificationsList" />}
      {dialogs['deleteLeave'] && <DeleteLeave fetchAgain={fetchAgain} dialogKey="deleteLeave" />}
      {dialogs['leaveAction'] && <LeaveAction fetchAgain={fetchAgain} dialogKey="leaveAction" />}
    </Fragment>
  );
};
export default Dashboard;
