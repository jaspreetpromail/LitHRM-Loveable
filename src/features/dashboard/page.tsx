import { Fragment, useEffect } from 'react';
import { search } from '@/http/generic-api';
import { useLeaveStore, useLoadingStore } from '@/stores';
import Spinner from '@/components/common/loaders/spinner';
import { dateUtil } from '@/utils/date';
import { ILeave } from '@/types/leaves';
import { Calendar } from 'lucide-react';
import Header, { HeaderPageTitle } from '../shared/header';
import FilterSelect from '@/components/common/filter-select';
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
      id: 1,
      title: 'Bumble Bee',
      status: 'OnTrack',
      message: 'Bumblebee Global Visa & Passport Services will help travelers who need renew passports.',
      date: '07 Oct, 2020',
    },
    {
      id: 1,
      title: 'OnTrack',
      status: 'TobeStarted',
      message: 'Love clubbing together with friends, family to buy a group gift for a special someone.',
      date: '05 Oct, 2020',
    },
  ];

  const { entities: leaves, pageNo, pageSize, filters, setEntities, setFilters } = useLeaveStore();

  const { requestLoading: isLoading } = useLoadingStore();

  const fetch = async () => {
    const response = await search<ILeave>('leaves', { serverPaging: false });
    if (response) setEntities(response);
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

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Dashboard</HeaderPageTitle>
        <div className="hidden sm:flex items-center gap-2 border-r-2 pr-4 justify-center">
          <div className="flex justify-end">
            <div className="flex items-center gap-2">
              <div>
                <h3 className="text-[#52575D] text-xs text-end">Last In </h3>
                <p className="text-primary text-xs">Today | 10:15 AM</p>
              </div>
              <div>
                <img src="/images/logout.svg" className="h-6 w-6" alt="" />
              </div>
            </div>
          </div>

          <img src="/images/ic_notify.svg" className="h-4 w-4" alt="" />
        </div>
      </Header>
      <div className="h-2"></div>
      <div className="lg:flex h-[calc(100dvh-142px)] bg-white overflow-y-scroll no-scrollbar">
        <div className="flex-[1.3]">
          <div className="bg-gradient-to-b py-7 from-primary-light to-primary text-white p-6 rounded-3xl mb-10">
            <div className="flex gap-2 pb-4">
              <Calendar />
              <h3 className="text-sm">07 Oct, 2020 10:30 AM</h3>
            </div>
            <h4 className="pb-2 text-sm">Hello, Johnson Marshall</h4>
            <p className="text-lg font-bold">Manage all task related activities</p>
          </div>
          <div className="bg-white shadow-md shadow-[#0000001C] mb-10 rounded-lg h-80 overflow-y-scroll">
            <div className="flex justify-between items-center p-6 border-b">
              <div>
                <h3 className="text-[#1C1D1E] text-lg font-bold">Upcoming Leaves</h3>
              </div>
              <FilterSelect className="w-60" placeholder="Filter" options={options} onChange={onSelectChange} />
            </div>
            <div className="p-6">
              <table className="w-[100%]">
                <tbody>
                  {leaves?.map((leave: ILeave) => (
                    <tr key={leave?.id}>
                      <td className="py-2 pl-2 w-14">
                        <img src="/images/blank-profile.webp" alt="" className="h-10 w-10 rounded-full" />
                      </td>
                      <td>
                        <span className="text-sm text-[#131313] font-bold">{leave.id.slice(0, 6)}</span>
                        <br />
                        <span className="text-xs text-[#131313]">{leave?.createdBy?.fullName}</span>
                      </td>
                      <td>
                        <div className="flex">
                          <Calendar />
                          <span className="text-sm">{dateUtil(leave.fromDate).format('dd-MM')}</span>
                        </div>
                      </td>
                      <td className="text-sm text-[#080A0A] font-bold">{leave.subject}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className="bg-white shadow-md shadow-[#0000001C] mb-10 rounded-lg">
            <div className="flex justify-between item-center p-6 border-b">
              <h3 className="text-[#1C1D1E] text-lg font-bold">Leave Requests</h3>
            </div>
            <div className="p-6">
              <table className="w-[100%]">
                <tbody>
                  {leaves?.map((request) => (
                    <tr key={request?.id}>
                      <td className="pl-2 py-2 w-14">
                        <img src="/images/blank-profile.webp" alt="" className="h-10 w-10 rounded-full" />
                      </td>
                      <td>
                        <span className="text-sm text-[#131313] font-bold">{request?.createdBy?.employeeId}</span>
                        <br />
                        <span className="text-xs text-[#131313]">{request?.createdBy?.fullName}</span>
                      </td>
                      <td className="flex">
                        <div className="pt-3 pr-2">
                          <Calendar />
                        </div>
                        <div>
                          <span className="text-sm text-[#131313]">{request?.fromDate}</span>
                          <br />
                          <span className="text-xs text-[#131313]">{request?.reason}</span>
                        </div>
                      </td>
                      <td>
                        <button type="submit" className="text-[#F9283E] font-bold text-sm px-4">
                          Disapprove
                        </button>
                        <button type="submit" className="bg-[#4CAF50] text-white font-bold px-4 py-1 rounded text-sm">
                          Approve
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
        <div className="right flex-1 ml-6">
          <div className="flex mb-10">
            <div className="bg-[#FF7476] bg-cover bg-center text-[#FFFFFF] p-5 mr-6 rounded-3xl flex-1">
              <div className="flex justify-between items-end mb-4">
                <h2 className="text-4xl">27</h2>
                <h4 className="text-sm">+3</h4>
              </div>
              <div>
                <p className="text-sm">Deadlines</p>
              </div>
            </div>
            <div className="bg-gradient-to-b from-[#FFCE00] to-[#FEBE73] to-[#FFCE00] bg-cover bg-center text-[#FFFFFF] p-5 mr-6 rounded-3xl flex-1">
              <div className="flex justify-between items-end mb-4">
                <h2 className="text-4xl">5</h2>
                <h4 className="text-sm">-3</h4>
              </div>
              <div>
                <p className="text-sm">At Risk</p>
              </div>
            </div>
            <div className="bg-gradient-to-b from-[#B3B8BD] to-[#676B70] bg-cover bg-center text-[#FFFFFF] rounded-3xl p-5 flex-1">
              <div className="flex justify-between items-end mb-4">
                <h2 className="text-4xl">2</h2>
                <h4 className="text-sm">+1</h4>
              </div>
              <div>
                <p className="text-sm">To Be Started</p>
              </div>
            </div>
          </div>
          <div className="p-6 w-[100%] bg-white shadow-md shadow-[#0000001C] rounded-lg">
            <div className="flex justify-between items-center pb-6 border-b-2 mb-10 relative">
              <h2 className="font-bold">Projects Timeline Overview</h2>
              <button>
                <img src="/images/ic_filter_black.svg" alt="" />
              </button>
            </div>
            <div>
              {projects.map((project) => (
                <div key={project.title} className="mb-6 flex border-b">
                  <div className="flex h-16 w-14 text-center bg-gradient-to-b from-[#058BF7] to-[#1AADFD] shadow-lg shadow-[#0A93F83B] text-white rounded-lg">
                    <img src="/images/ic_apple.svg" alt="" />
                    <h4 className="text-xs pb-2">IOS APP</h4>
                  </div>
                  <div className="flex-1 mb-6 ml-4">
                    <div className="flex justify-between mb-2">
                      <h2 className="text-base text-[#1C1D1E] font-bold">{project.title}</h2>
                      <h3 className={`text-xs text-[#1C1D1E] status-dot status-${project.status}`}>{project.status}</h3>
                    </div>
                    <div className="mb-5 pr-14">
                      <p className="text-xs text-[#1C1D1E]">{project.message}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <Calendar />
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
    </Fragment>
  );
};
export default Dashboard;
