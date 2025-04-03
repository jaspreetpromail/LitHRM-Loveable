import FilterSelect from '@/components/common/filter-select';
import SEO from '@/components/common/seo';
import { useActionStore } from '@/features/leaves/components/toggle-store';
import Header, { HeaderPageTitle } from '@/features/shared/header';
import { create, get, search } from '@/http/generic-api';
import { useAuthStore, useDialogStore, useLeaveStore } from '@/stores';
import { IEmployee } from '@/types/employee';
import { ILeave } from '@/types/leaves';
import { dateUtil } from '@/utils/date';
import { Fragment, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import CheckInOut from '../components/check-in-out';
import NotificationsList from '../components/notifications-list';

interface IRequestStatus {
  leaveId: string;
}

const AdminDashboard = () => {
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
  const { action, setAction } = useActionStore();
  const { onDialogChange } = useDialogStore();
  const [loading, setLoading] = useState<boolean>(false);
  const [profile, setProfile] = useState<IEmployee | null>(null);
  const user = useAuthStore((store) => store.user);

  const fetch = async () => {
    const response = await search<ILeave>('leaves', { serverPaging: false });
    if (response) setEntities(response);
  };

  const approveRejectrequest = async (path: string, leaveId: string) => {
    await create<IRequestStatus, ILeave>('leaves', { leaveId }, path);
    fetch();
  };

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const id = user?.id;
      const response = await get<IEmployee>('users', { id });
      if (response) {
        setProfile(response);
      }
    } catch (error) {
      toast.error('Unable to get Employee');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchProfile();
    }
  }, [user]);

  useEffect(() => {
    fetch();
  }, [pageNo, pageSize, filters]);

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
        <SEO title="Dashboard | Bteam" description="Dashboard page for Bteam" name="Bteam" type="webapp" />
        <div className="hidden sm:flex items-center gap-2 border-r-2 pr-4 justify-center">
          <div className="flex justify-end mr-3">
            <div className="flex items-center gap-2">
              <div>
                <h3 className="text-[#52575D] text-xs text-end">Last In </h3>
                <p className="text-primary text-xs">Today | 10:15 AM</p>
              </div>
              <div>
                <img onClick={checkInOut} src="/images/logout.svg" className="h-6 w-6" />
              </div>
            </div>
          </div>
          <img onClick={notificationsList} src="/images/ic_notify.svg" className="h-4 w-4 mr-2" />
        </div>
      </Header>

      <div className="h-2"></div>
      <div className="lg:flex h-[calc(100dvh-142px)] bg-white overflow-y-scroll no-scrollbar">
        <div className="flex-[1.3]">
          <div className=" flex justify-between items-center bg-gradient-to-b from-primary-light to-primary text-white px-5 rounded-3xl mb-6">
            <div>
              <div className="flex gap-2 pb-4">
                <img className="w-4 h-4" src="/images/sidebar-inactive/whiteCalendar.svg" />
                <h3 className="text-xs">
                  {dateUtil(profile?.createdAt).format('dd-MM-yyyy hh:mm a') || 'N/A'} 
                  </h3>
              </div>
              <h4 className="pb-2 text-xs">Hello, {profile?.fullName}</h4>
              <p className="text-sm font-bold">Manage all task related activities</p>
            </div>
            <div>
              <img src="/images/2206 (1) copy.png" className="h-28 w-40" />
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
          </div>
        </div>
      </div>
      <CheckInOut dialogKey="checkInOut" />
      <NotificationsList dialogKey="notificationsList" />
    </Fragment>
  );
};
export default AdminDashboard;
