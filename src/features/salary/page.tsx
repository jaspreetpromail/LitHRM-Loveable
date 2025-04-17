import DebouncedSearchInput from '@/components/common/debounced-input';
import FilterSelect from '@/components/common/filter-select';
import Loader from '@/components/common/loaders/loader';
import SEO from '@/components/common/seo';
import { Typography } from '@/components/common/typography';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { DESIGNATION } from '@/constants/select-options';
import { useDialogStore, useEmployeeStore, useLoadingStore, useSidebarStore } from '@/stores';
import cn from '@/utils/cn';
import { Fragment } from 'react/jsx-runtime';
import Header, { HeaderPageTitle } from '../shared/header';
import { useNavigate } from 'react-router-dom';
import { Paths } from '@/constants';
import AddEditSalary from './components/add-edit-salary';

const Salary = () => {
  const { filters, setFilters } = useEmployeeStore();
  const { requestLoading: isLoading } = useLoadingStore();
  const { expanded } = useSidebarStore();
  const navigate = useNavigate();
  const { onDialogChange } = useDialogStore();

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

  const salaryData = [
    {
      id: '1',
      employeeId: '6600311',
      fullName: 'Johnson Swiss',
      month: 'JANUARY',
      fromdate: '01-jan-2025',
      toDate: '31-jan-2025',
      deductionAmount: '$200',
      netAmount: '$1800',
      status: 'Paid',
    },
    {
      id: '2',
      employeeId: '6600312',
      fullName: 'Lavern Simonis',
      month: 'JANUARY',
      fromdate: '01-jan-2025',
      toDate: '31-jan-2025',
      deductionAmount: '$100',
      netAmount: '$1900',
      status: 'Unpaid',
    },
    {
      id: '3',
      employeeId: '6600313',
      fullName: 'Laury Waters',
      month: 'JANUARY',
      fromdate: '01-jan-2025',
      toDate: '31-01-2025',
      deductionAmount: '$150',
      netAmount: '$1850',
      status: 'Draft',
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
          <Button variant="primary" className="w-max gap-2" onClick={()=> onDialogChange('add-edit-salary', true)}>
            Add Salary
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
                  <th className="pl-2 font-thin">Duration</th>
                  <th className="pl-2 font-thin">Deduction Amount</th>
                  <th className="pl-2 font-thin">Net Amount</th>
                  <th className="pl-2 font-thin">Status</th>
                  <th className="pl-2 font-thin">Action</th>
                </tr>
              </thead>
              <tbody>
                {salaryData.map((salary) => (
                  <tr
                    onClick={() => navigate(Paths.SALARY + '/' + salary?.id)}
                    key={salary.id}
                    className="hover:bg-[#F2F2F2]"
                  >
                    <td className="p-2 px-4">
                      <div className="flex gap-3 items-center">
                        <Avatar className="border border-theme-border">
                          {/* <AvatarImage className="object-cover object-top" src={user?.imgUrl} /> */}
                          <AvatarFallback>
                            <img className="p-2" src="/images/sidebar-inactive/Employees.svg" />
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col">
                          <Typography variant="small" className="font-bold">
                            {salary.employeeId}
                          </Typography>
                          <Typography variant="table">{salary?.fullName || 'N/A'}</Typography>
                        </div>
                      </div>
                    </td>

                    <td className="p-2">
                      <Typography variant="table">{salary.month}</Typography>
                    </td>

                    <td className="p-2 flex gap-2">
                      <div className="flex justify-center items-center">
                        <img className="w-4 h-4" src="/images/sidebar-inactive/Calendar.svg" />
                      </div>
                      <div className="grid grid-cols-1 space-y-1">
                        <Typography variant="table">{salary.fromdate}</Typography>
                        <Typography variant="table">{salary.toDate}</Typography>
                      </div>
                    </td>

                    <td className="p-2">
                      <Typography variant="table">{salary.deductionAmount}</Typography>
                    </td>

                    <td className="p-2">
                      <Typography variant="table">{salary.netAmount}</Typography>
                    </td>

                    <td>
                      <div className="p-2">
                        <button
                          type="submit"
                          className={cn(
                            'rounded-xl text-xs w-16 py-1 text-center',
                            salary.status === 'Draft' && 'bg-[#e3e4e4] text-[#52575D]',
                            salary.status === 'Unpaid' && 'bg-[#fedee1] text-[#F35162]',
                            salary.status === 'Paid' && 'bg-[#f7e6d4] text-[#F3901D]',
                          )}
                        >
                          {salary.status}
                        </button>
                      </div>
                    </td>

                    <td className="p-2" align="center">
                      <DropdownMenu>
                        <DropdownMenuTrigger className="focus:outline-none">
                          <img src="/images/options.svg" className="w-4 h-5 pt-1" alt="" />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="mr-6 bg-white shadow-lg rounded-lg">
                          <DropdownMenuItem>
                            <Typography variant="small">Download Slip</Typography>
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Typography variant="small">Delete</Typography>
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
      <AddEditSalary dialogKey='add-edit-salary'/>
    </Fragment>
  );
};

export default Salary;
