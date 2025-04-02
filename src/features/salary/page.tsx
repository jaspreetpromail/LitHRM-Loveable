import { Fragment } from 'react/jsx-runtime';
import Header, { HeaderPageTitle } from '../shared/header';
import DebouncedSearchInput from '@/components/common/debounced-input';
import FilterSelect from '@/components/common/filter-select';
import { Button } from '@/components/ui/button';
import { useEmployeeStore, useLoadingStore, useSidebarStore } from '@/stores';
import { DESIGNATION } from '@/constants/select-options';
import Loader from '@/components/common/loaders/loader';
import cn from '@/utils/cn';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Typography } from '@/components/common/typography';
import SEO from '@/components/common/seo';

const Salary = () => {
  const { filters, setFilters } = useEmployeeStore();
  const { requestLoading: isLoading } = useLoadingStore();
  const { expanded } = useSidebarStore();

  const onSearch = (value: string) => {
    setFilters({ search: value });
  };

  const onSelectChange = (value: string) => {
    if (value === 'All') {
      setFilters({});
      return;
    }
    setFilters({ search: value });
  };

  const userData = [
    {
      id: '1',
      employeeId: '6600311',
      fullName: 'Johnson Swiss',
      month: 'JANUARY',
      phone: '+91-9876543210',
      email: 'johnson.swiss1234@gmail.com',
      date: '29 Jan 2021',
      status: 'Draft',
    },
    {
      id: '2',
      employeeId: '6600312',
      fullName: 'Lavern Simonis',
      month: 'JANUARY',
      phone: '+91-9876543210',
      email: 'johnson.swiss1234@gmail.com',
      date: '29 Jan 2021',
      status: 'Unpaid',
    },
    {
      id: '3',
      employeeId: '6600313',
      fullName: 'Laury Waters',
      month: 'JANUARY',
      phone: '+91-9876543210',
      email: 'johnson.swiss1234@gmail.com',
      date: '29 Jan 2021',
      status: 'Paid',
    },
  ];

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Salary</HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>
      <SEO title="Salary | Bteam" description="Salary page for Bteam" name="Bteam" type="webapp" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 justify-items-center  gap-4 rounded-t-md px-4 py-3 bg-[#E3E5E7]">
        <DebouncedSearchInput className="w-full" onSearch={onSearch} value={filters?.search} placeholder="Search..." />
        <FilterSelect className="w-full" placeholder="Filter" options={DESIGNATION} onChange={onSelectChange} />
        <div className="flex justify-end w-full col-span-1 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-2 items-center ">
          <Button variant="primary" className="w-max gap-2">
            <img src='public/images/Frame.svg' className='h-4 w-4' />
            Export Salary
          </Button>
        </div>
      </div>

      {!isLoading ? (
        <Fragment>
          <div
            className={cn(
              'bg-white shadow-lg h-[calc(100dvh-289px)] sm:h-[calc(100dvh-233px)] md:h-[calc(100dvh-233px)] lg:h-[calc(100dvh-182px)] overflow-y-scroll overflow-x-scroll duration-500 transition-all no-scrollbar',
              expanded ? 'w-[calc(100dvw-304px)]' : 'w-[calc(100dvw-129px)]',
            )}
          >
            <table className="md:w-full w-max text-left">
              <thead className="text-[#a9abac] text-xs">
                <tr className="h-12 border-b">
                  <th className="pl-6 font-thin">Employee</th>
                  <th className="pl-2 font-thin">Month</th>
                  <th className="pl-2 font-thin">Contact Details</th>
                  <th className="pl-2 font-thin">Last Paid</th>
                  <th className="pl-2 font-thin">Status</th>
                  <th className="pl-2 font-thin"></th>
                </tr>
              </thead>
              <tbody>
                {userData.map((user) => (
                  <tr key={user.id} className="hover:bg-[#F2F2F2]">
                    <td className="p-2 px-4">
                      <div className="flex gap-3 items-center">
                        <Avatar className="border border-theme-border">
                          {/* <AvatarImage className="object-cover object-top" src={user?.imgUrl} /> */}
                          <AvatarFallback>
                            <img className="p-2" src="/images/sidebar-inactive/Employees.svg" />
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col">
                          <span className="text-xs font-bold w-max">{user.employeeId}</span>
                          <span className="text-xs text-[#4a4949] w-max">{user?.fullName || 'N/A'}</span>
                        </div>
                      </div>
                    </td>

                    <td className="p-2">
                      <span className="text-[#4a4949] text-xs">{user.month}</span>
                    </td>

                    <td className="p-2">
                      <div className="flex flex-col">
                        <span className="text-[#4a4949] text-xs w-max">{user?.phone || 'N/A'}</span>
                        <span className="text-[#4a4949] text-xs w-max">{user?.email || 'N/A'}</span>
                      </div>
                    </td>

                    <td className="p-2 flex items-center gap-2 pt-5">
                      <img className="w-4 h-4" src="/images/sidebar-inactive/Calendar.svg" />
                      <span className="text-[#4a4949] text-xs">{user.date}</span>
                    </td>
                    <td>
                      <div className="p-2">
                        <button 
                        type="submit" 
                        className={cn(
                          'rounded-xl text-xs w-16 py-1 text-center',
                          user.status === 'Draft' && 'bg-[#e3e4e4] text-[#52575D]', 
                          user.status === 'Unpaid' && 'bg-[#fedee1] text-[#F35162]',
                          user.status === 'Paid' && 'bg-[#f7e6d4] text-[#F3901D]'
                        )}                        >
                          {user.status}
                        </button>
                      </div>
                    </td>

                    <td className="p-2" align="center">
                      <DropdownMenu>
                        <DropdownMenuTrigger className="focus:outline-none">
                          <img src="/images/options.svg" className="w-4 h-5 pt-1" alt="" />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="mr-4 bg-white shadow-lg rounded-md">
                          <DropdownMenuItem >
                            <Typography variant="small">Mark Paid</Typography>
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Typography variant="small">Clear Log</Typography>
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Fragment>
      ) : (
        <Loader />
      )}
    </Fragment>
  );
};

export default Salary;
