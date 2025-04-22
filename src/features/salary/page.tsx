import DebouncedSearchInput from '@/components/common/debounced-input';
import FilterSelect from '@/components/common/filter-select';
import Loader from '@/components/common/loaders/loader';
import SEO from '@/components/common/seo';
import { Typography } from '@/components/common/typography';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Paths } from '@/constants';
import { DESIGNATION } from '@/constants/select-options';
import { search } from '@/http/generic-api';
import { useDialogStore, useLoadingStore, useSalaryStore, useSidebarStore } from '@/stores';
import { ISalary } from '@/types/salary';
import cn from '@/utils/cn';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Fragment } from 'react/jsx-runtime';
import Header, { HeaderPageTitle } from '../shared/header';
import AddEditSalary from './components/add-edit-salary';
import EntitiesNotFound from '../shared/entities-not-found';
import { dateUtil } from '@/utils/date';

const Salary = () => {
  const navigate = useNavigate();
  const { expanded } = useSidebarStore();
  const { onDialogChange } = useDialogStore();
  const [loading, setLoading] = useState<boolean>(false);
  const { filters, setFilters, setEntities, entities, pageNo, pageSize, reset } = useSalaryStore();

  const onSearch = (value: string) => {
    setFilters({ search: value });
  };

  const onSelectChange = (value: string) => {
    if (value === 'All') {
      setFilters({ ...filters, search: '' });
      return;
    }
    setFilters({ ...filters, search: value });
  };

  const fetch = async () => {
    try {
      setLoading(true);
      const response = await search<ISalary>('salaries', { pageNo, pageSize, query: { ...filters } });
      if (response) setEntities(response);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetch();
  }, [pageNo, pageSize, filters]);

  useEffect(() => {
    return () => {
      reset();
      setFilters({});
    };
  }, []);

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
          <Button variant="primary" className="w-max gap-2" onClick={() => onDialogChange('add-edit-salary', true)}>
            Add Salary
          </Button>
        </div>
      </div>

      {!loading ? (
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
                {entities.length > 0 ? (
                  entities?.map((salary: ISalary) => (
                    <tr
                      onClick={() => navigate(Paths.SALARY + '/' + salary?.id)}
                      key={salary.id}
                      className="hover:bg-[#F2F2F2]"
                    >
                      <td className="p-2 px-4">
                        <div className="flex gap-3 items-center">
                          <Avatar className="border border-theme-border">
                            <AvatarImage className="object-cover object-top" src={salary?.employee?.imgUrl} />
                            <AvatarFallback>
                              <img className="p-2" src="/images/sidebar-inactive/Employees.svg" />
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex flex-col">
                            <Typography variant="small" className="font-bold">
                              {salary?.employee?.employeeId}
                            </Typography>
                            <Typography variant="table">{salary?.employee?.fullName || 'N/A'}</Typography>
                          </div>
                        </div>
                      </td>

                      <td className="p-2">
                        <Typography variant="table">{dateUtil(salary?.fromDate).format('MMMM')}</Typography>
                      </td>

                      <td className="p-2 flex gap-2">
                        <div className="flex justify-center items-center">
                          <img className="w-4 h-4" src="/images/sidebar-inactive/Calendar.svg" />
                        </div>
                        <div className="grid grid-cols-1 space-y-1">
                          <Typography variant="table">{dateUtil(salary?.fromDate).format('dd-MM-yyyy')}</Typography>
                          <Typography variant="table">{dateUtil(salary?.toDate).format('dd-MM-yyyy')}</Typography>
                        </div>
                      </td>

                      <td className="p-2">
                        <Typography variant="table">{salary?.deductionAmount}</Typography>
                      </td>

                      <td className="p-2">
                        <Typography variant="table">{salary?.netAmount}</Typography>
                      </td>

                      <td>
                        <div className="p-2">
                          <button
                            type="submit"
                            className={cn(
                              'rounded-xl text-xs w-16 py-1 text-center',
                              salary.status === 'draft' && 'bg-[#e3e4e4] text-[#52575D]',
                              salary.status === 'unpaid' && 'bg-[#fedee1] text-[#F35162]',
                              salary.status === 'paid' && 'bg-[#f7e6d4] text-[#F3901D]',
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
                  ))
                ) : (
                  <tr>
                    <td colSpan={7}>
                      <EntitiesNotFound name="Salary List" />
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Fragment>
      ) : (
        <Loader />
      )}
      <AddEditSalary refetch={fetch} dialogKey="add-edit-salary" />
    </Fragment>
  );
};

export default Salary;
