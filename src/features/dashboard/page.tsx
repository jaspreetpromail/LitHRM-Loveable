import { Fragment, useEffect } from 'react';
import { create, search } from '@/http/generic-api';
import { useDialogStore, useLeaveStore, useLoadingStore } from '@/stores';
import { dateUtil } from '@/utils/date';
import { ILeave } from '@/types/leaves';
import Header, { HeaderPageTitle } from '../shared/header';
import FilterSelect from '@/components/common/filter-select';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,   
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Typography } from '@/components/common/typography';
import { useActionStore } from '../leaves/components/toggle-store';
import CheckInOut from './components/check-in-out';
import NotificationsList from './components/notifications-list';

interface IRequestStatus {
  leaveId: string;
}

const Dashboard = () => {
  const projects = [
    {
      id: 1,
      title: 'Politic Me',
      status: 'AtRisk',
      message: 'Bumblebee Global Visa & Passport Services will help travelers who need renew passports.',
      date: '07 Oct, 2020',
    },
    {
      id: 2,
      title: 'Bumble Bee',
      status: 'OnTrack',
      message: 'Bumblebee Global Visa & Passport Services will help travelers who need renew passports.',
      date: '07 Oct, 2020',
    },
    {
      id: 3,
      title: 'OnTrack',
      status: 'TobeStarted',
      message: 'Love clubbing together with friends, family to buy a group gift for a special someone.',
      date: '05 Oct, 2020',
    },
    {
      id: 4,
      title: 'OnTrack',
      status: 'TobeStarted',
      message: 'Love clubbing together with friends, family to buy a group gift for a special someone.',
      date: '05 Oct, 2020',
    },
  ];

  const { entities: leaves, pageNo, pageSize, filters, setEntities, setFilters } = useLeaveStore();
  const { requestLoading: isLoading } = useLoadingStore();
  const { action, setAction } = useActionStore();
  const { onDialogChange } = useDialogStore();

  const fetch = async () => {
    const response = await search<ILeave>('leaves', { serverPaging: false });
    if (response) setEntities(response);
  };

  const approveRejectrequest = async (path: string, leaveId: string) => {
    await create<IRequestStatus, ILeave>('leaves', { leaveId }, path);
    fetch();
  };

  useEffect(() => {
    fetch();
  }, [pageNo, pageSize, filters]);

  // if (isLoading) {
  //   return <Spinner />;
  // }

  const options = [
    { label: 'UI/UX Department', value: 'UI/UX Department' },
    { label: 'Web Development', value: 'web dev' },
    { label: 'Backend', value: 'Backend' },
    { label: 'Android', value: 'Android' },
    { label: 'IOS', value: 'IOS' },
  ];

  const onSelectChange = (value: string) => {
    setFilters({ search: value });
  };

  const checkInOut = () => {
    onDialogChange('checkInOut', true);
    fetch();
  };

  const notificationsList = () => {
    onDialogChange('notificationsList', true);
    fetch();
  };

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Dashboard</HeaderPageTitle>
        <div className="hidden sm:flex items-center gap-2 border-r-2 pr-4 justify-center">
          <div className="flex justify-end mr-3">
            <div className="flex items-center gap-2">
              <div>
                <h3 className="text-[#52575D] text-xs text-end">Last In </h3>
                <p className="text-primary text-xs">Today | 10:15 AM</p>
              </div>
              <div>
                <img 
                onClick={checkInOut} 
                src="/images/logout.svg" 
                className="h-6 w-6" 
               />
              </div>
            </div>
          </div>
          <img
          onClick={notificationsList}
          src="/images/ic_notify.svg" 
          className="h-4 w-4 mr-2" 
          />
        </div>
      </Header>

      <div className="h-2"></div>
      <div className="lg:flex h-[calc(100dvh-142px)] bg-white overflow-y-scroll no-scrollbar">
        <div className="flex-[1.3]">
          <div className=" flex justify-between items-center bg-gradient-to-b from-primary-light to-primary text-white px-5 rounded-3xl mb-6">
            <div>
              <div className="flex gap-2 pb-4">
                <img className="w-4 h-4" src="/images/sidebar-inactive/whiteCalendar.svg" />
                <h3 className="text-xs">07 Oct, 2020 10:30 AM</h3>
              </div>
              <h4 className="pb-2 text-xs">Hello, Johnson Marshall</h4>
              <p className="text-sm font-bold">Manage all task related activities</p>
            </div>
            <div>
              <img src="/images/2206 (1) copy.png" className="h-28 w-40" />
            </div>
          </div>

          <div className="bg-white shadow-md shadow-[#0000001C] mb-6 rounded-lg ">
            <div className="flex justify-between items-center pl-5 p-1 border-b">
              <h3 className="text-[#1C1D1E] text-sm font-bold">Upcoming Leaves</h3>
              <FilterSelect className="w-24 pr-5" placeholder="Filter" options={options} onChange={onSelectChange} />
            </div>
            <div className="h-[calc(100dvh-440px)] overflow-y-scroll no-scrollbar">
              <table className="w-[100%]">
                <tbody>
                  {leaves?.map((leave: ILeave) => (
                    <tr key={leave?.id}>
                      <td className="p-2 px-4">
                        <div className="flex gap-3 items-center ">
                          <Avatar className="border border-primary">
                            <AvatarImage className="object-cover object-top" src={leave?.createdBy?.imgUrl} />
                            <AvatarFallback>
                              <img className="p-2" src="/images/sidebar-inactive/Employees.svg" />
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex flex-col">
                            <span className="text-xs font-bold w-max">{leave?.createdBy?.employeeId}</span>
                            <span className="text-xs text-[#5c5b5b] w-max">{leave?.createdBy?.fullName || 'N/A'}</span>
                          </div>
                        </div>
                      </td>

                      <td className="p-2">
                        <div className="flex gap-2">
                          <img className="w-4 h-4" src="/images/sidebar-inactive/Calendar.svg" />
                          <span className="text-xs text-[#4a4949] w-max">
                            {dateUtil(leave?.fromDate).format('dd MMM')} - {dateUtil(leave?.toDate).format('dd MMM')}
                          </span>
                        </div>
                      </td>

                      <td className="p-2">
                        <span className="text-xs text-ellipsis text-[#4a4949]">{leave.subject}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-white shadow-md shadow-[#0000001C] rounded-lg mb-7">
            <div className="flex justify-between item-center pl-5 p-4 border-b">
              <h3 className="text-[#1C1D1E] text-sm font-bold">Leave Requests</h3>
            </div>
            <div className="h-[calc(100dvh-490px)] overflow-y-scroll no-scrollbar">
              <table className="w-[100%]">
                <tbody>
                  {leaves?.map((request) => (
                    <tr key={request?.id}>
                      <td className="p-2 px-4">
                        <div className="flex gap-3 items-center">
                          <Avatar className="border border-primary">
                            <AvatarImage className="object-cover object-top" src={request?.createdBy?.imgUrl} />
                            <AvatarFallback>
                              <img className="p-2" src="/images/sidebar-inactive/Employees.svg" />
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex flex-col">
                            <span className="text-xs font-bold w-max">{request?.createdBy?.employeeId}</span>
                            <span className="text-xs text-[#5c5b5b] w-max">
                              {request?.createdBy?.fullName || 'N/A'}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="p-2">
                        <div className="flex items-center gap-3">
                          <img className="w-4 h-4" src="/images/sidebar-inactive/Calendar.svg" />
                          <div className="flex flex-col">
                            <span className="text-xs text-[#4a4949] w-max">
                              {dateUtil(request?.fromDate).format('dd MMM')} -{' '}
                              {dateUtil(request?.toDate).format('dd MMM')}
                            </span>
                            <span className="text-xs text-basic">{request?.reason}</span>
                          </div>
                        </div>
                      </td>

                      {action === 'pending' && (
                        <td className="p-2" align="center">
                          <DropdownMenu>
                            <DropdownMenuTrigger className="focus:outline-none">
                              <img src="/images/options.svg" className="w-5 h-5 pt-1" alt="" />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className="mr-4 bg-white shadow-lg p-2 rounded-md">
                              <DropdownMenuItem onClick={() => approveRejectrequest('disapprove', request?.id)}>
                                <Typography variant="small">Disapprove</Typography>
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => approveRejectrequest('approve', request?.id)}>
                                <Typography variant="small">Approve</Typography>
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => approveRejectrequest('cancel', request?.id)}>
                                <Typography variant="small">Cancelled</Typography>
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => approveRejectrequest('delete', request?.id)}>
                                <Typography variant="small">Delete</Typography>
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="flex-1 sm:ml-1 lg:ml-6 ml-auto">
          <div className="flex mb-6">
            <div className="flex-1 bg-[#FF7476] bg-cover bg-center text-[#FFFFFF] px-4 pt-4 mr-4 h-24 rounded-2xl">
              <div className="flex justify-between items-end mb-4">
                <h2 className="text-2xl font-bold">27</h2>
                <h4 className="text-xs">+3</h4>
              </div>
              <div>
                <p className="text-xs">Deadlines</p>
              </div>
            </div>

            <div className="flex-1 bg-gradient-to-b from-[#FFCE00] to-[#FEBE73] bg-cover bg-center text-[#FFFFFF] px-4 pt-4 mr-4 h-24 rounded-2xl">
              <div className="flex justify-between items-end mb-4">
                <h2 className="text-2xl font-bold">5</h2>
                <h4 className="text-xs">-3</h4>
              </div>
              <div>
                <p className="text-xs">At Risk</p>
              </div>
            </div>
            <div className=" flex-1 bg-gradient-to-b from-[#B3B8BD] to-[#676B70] bg-cover bg-center text-[#FFFFFF] px-4 pt-4 mr-4 h-24 rounded-2xl">
              <div className="flex justify-between items-end mb-4">
                <h2 className="text-2xl font-bold">2</h2>
                <h4 className="text-xs">+1</h4>
              </div>
              <div>
                <p className="text-xs">To Be Started</p>
              </div>
            </div>
          </div>
          <div className="bg-white shadow-md shadow-[#0000001C] mb-6 rounded-lg ">
            <div className="flex justify-between items-center pl-5 p-1 border-b">
              <h2 className="text-[#1C1D1E] text-sm font-bold">Projects Timeline Overview</h2>
              <FilterSelect className="w-24 pr-5" placeholder="Filter" options={options} onChange={onSelectChange} />
            </div>
            <div className="h-[calc(100dvh-270px)] overflow-y-scroll no-scrollbar">
              {projects.map((project) => (
                <div key={project.title} className="p-3 px-4 flex border-b">
                  <div className="flex h-10 w-10 text-center bg-gradient-to-b from-[#058BF7] to-[#1AADFD] shadow-lg shadow-[#0A93F83B] text-white rounded-lg">
                    <img src="/images/ic_apple.svg" alt="" />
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
              <div className="fixed right-3 bottom-1">
                <img src="/images/ic_add.svg" alt="" />
              </div>
            </div>
          </div>
        </div>
      </div>
      <CheckInOut dialogKey="checkInOut" />
      <NotificationsList dialogKey='notificationsList'/>
    </Fragment>
  );
};
export default Dashboard;
