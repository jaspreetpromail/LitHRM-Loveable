import DebouncedSearchInput from '@/components/common/debounced-input';
import FilterSelect from '@/components/common/filter-select';
import Loader from '@/components/common/loaders/loader';
import MultiSelectCheckbox from '@/components/common/multi-select-checkbox';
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
import { SALARY_STATUS } from '@/constants/select-options';
import useMultiSelect from '@/hooks/useMultiSelect';
import { exportFile, get, removeBulk, search } from '@/http/generic-api';
import { useDialogStore, useSalaryStore, useSidebarStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { ISalary } from '@/types/salary';
import cn from '@/utils/cn';
import { dateUtil } from '@/utils/date';
import { Edit } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { Fragment } from 'react/jsx-runtime';
import EntitiesNotFound from '../shared/entities-not-found';
import Header, { HeaderPageTitle } from '../shared/header';
import AddEditSalary from './components/add-edit-salary';
import DeleteSalary from './components/delete';
import SalaryDetail from './components/salary-detail';
import Pagination from '../shared/pagination';
import BulkDeleteSalary from './components/bulk-delete';
import BulkUpdateSalary from './components/bulk-edit';
import AppAvatar from '@/components/common/app-avatar';

const SALARY_STATUS_NEW = [...SALARY_STATUS, { label: 'All', value: 'all' }];

const Salary = () => {
  const navigate = useNavigate();
  const { expanded } = useSidebarStore();
  const { onDialogChange, dialogs } = useDialogStore();
  const [isLoading, setLoading] = useState<boolean>(false);
  const {
    filters,
    setFilters,
    setEntities,
    entities,
    pageNo,
    pageSize,
    reset,
    totalRecords,
    setPageNumber,
    setPageSize,
    isNextDisabled,
    isPrevDisabled,
  } = useSalaryStore();
  const { hasPermission } = useUserPermissionsStore();
  const multiSelect = useMultiSelect(entities);

  const deleteSelectedItems = async () => {
    if (!multiSelect.selectedCount) {
      toast.error('No salary selected');
      return;
    }
    const Ids = multiSelect.getSelectedKeys() as string[];

    onDialogChange('delete-salaries', true, { Ids });
  };

  const updateSelectedItems =()=>{
     if (!multiSelect.selectedCount) {
      toast.error('No salary selected');
      return;
    }
    const Ids = multiSelect.getSelectedKeys() as string[];

    onDialogChange('update-salaries', true, { Ids });
  }

  const handleFilterChange = (key: keyof typeof filters, value: any) => {
    if (filters[key] !== value) {
      if (value === 'all') {
        setFilters({ ...filters, [key]: '' });
      } else {
        setFilters({ ...filters, [key]: value });
      }
    }
  };

  const fetch = async () => {
    try {
      if (!hasPermission('salaries', 'search')) {
        return;
      }
      setLoading(true);
      const response = await search<ISalary>('salaries', { pageNo, pageSize, query: { ...filters } });
      if (response) setEntities(response);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const salaryDetail = (item: ISalary) => {
    onDialogChange('salary-detail', true, item);
  };

  const downloadSlip = async (salaryId: string) => {
    try {
      if (!hasPermission('salaries', 'get')) return;

      setLoading(true);
      await exportFile(`salaries/${salaryId}/downloadSlip`, undefined, `salary-slip-${salaryId}.pdf`);
    } catch (error) {
      console.error(error);
      toast.error('Failed to open salary slip');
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
  // const dateUtil = (d: string) => dayjs.utc(d);

  const hasAnyActionPermission = hasPermission('salaries', 'update') || hasPermission('salaries', 'delete');

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Salary</HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>
      <SEO title="Salary | Bteam" description="Salary page for Bteam" name="Bteam" type="webapp" />
      {multiSelect.selectedCount === 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 justify-items-center  gap-4 rounded-t-md px-4 py-3 bg-[#E3E5E7]">
          <DebouncedSearchInput
            className="w-full"
            onSearch={(value) => handleFilterChange('employeeName', value)}
            value={filters?.search}
            placeholder="Search..."
          />
          <FilterSelect
            className="w-full"
            placeholder="Filter"
            options={SALARY_STATUS_NEW}
            onChange={(value) => handleFilterChange('status', value)}
          />
          <div className="flex justify-end w-full col-span-1 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-2 items-center ">
            {hasPermission('salaries', 'create') && (
              <Button variant="primary" className="w-max gap-2" onClick={() => onDialogChange('add-edit-salary', true)}>
                Add Salary
              </Button>
            )}
          </div>
        </div>
      )}
      {multiSelect.selectedCount > 0 && (
        <div className="flex gap-5 items-center justify-end rounded-t-md h-16 px-4 py-3 bg-[#E3E5E7]">
          {hasPermission('salaries', 'updateStatus') && (
            <Button variant="primary" className="w-max text-sm" onClick={updateSelectedItems}>
              Update Status ({multiSelect.selectedCount})
            </Button>
          )}
          {hasPermission('salaries', 'bulkDelete') && (
            <Button variant="destructive" className="w-max text-sm" onClick={deleteSelectedItems}>
              Delete Selected Salary ({multiSelect.selectedCount})
            </Button>
          )}
        </div>
      )}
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
                  {hasPermission('salaries', 'bulkDelete') && (
                    <th className="pl-5 font-thin">
                      <MultiSelectCheckbox
                        checked={multiSelect.isAllSelected}
                        onCheckedChange={multiSelect.toggleAll}
                      />
                    </th>
                  )}
                  <th className="pl-6 font-thin">Employee</th>
                  <th className="p-2 font-thin">Duration</th>
                  <th className="p-2 font-thin">Deduction Amount</th>
                  <th className="p-2 font-thin">Net Amount</th>
                  <th className="p-2 font-thin">Status</th>
                  {hasAnyActionPermission && <th className="pr-7 font-thin text-end">Actions</th>}
                </tr>
              </thead>
              <tbody>
                {entities.length > 0 ? (
                  entities?.map((salary: ISalary) => (
                    <tr onClick={() => salaryDetail(salary)} key={salary.id} className="hover:bg-[#F2F2F2]">
                      {hasPermission('salaries', 'bulkDelete') && (
                        <td className="pl-5 p-2">
                          <MultiSelectCheckbox
                            checked={multiSelect.isSelected(salary)}
                            onCheckedChange={() => multiSelect.toggleItem(salary)}
                          />
                        </td>
                      )}
                      <td className="p-2 px-4">
                        <div className="flex gap-3 items-center">
                          {/* <Avatar className="border border-primary">
                            <AvatarImage className="object-cover object-top" src={salary?.employee?.imgUrl} />
                            <AvatarFallback>
                              <img className="p-2" src="/images/sidebar-inactive/Employees.svg" />
                            </AvatarFallback>
                          </Avatar> */}
                          <AppAvatar src={salary?.employee?.imgUrl} name={salary?.employee?.fullName} />
                          <div className="flex flex-col">
                            <Typography variant="small" className="font-bold">
                              {salary?.employee?.employeeId}
                            </Typography>
                            <Typography variant="table">{salary?.employee?.fullName || 'N/A'}</Typography>
                          </div>
                        </div>
                      </td>

                      <td className="p-2 flex flex-col gap-1">
                        <div className="flex gap-2 justify-start items-center">
                          <img className="w-4 h-4" src="/images/sidebar-inactive/Calendar.svg" />
                          <div className="flex gap-1">
                            <Typography variant="table" className="font-semibold">
                              {dateUtil(salary?.fromDate).format('MMM yyyy')}
                            </Typography>
                          </div>
                        </div>
                        <div className="flex gap-1">
                          <Typography variant="table">{dateUtil(salary?.fromDate).format('dd MMM -')}</Typography>
                          <Typography variant="table">
                            {salary?.toDate
                              ? new Date(salary.toDate).getUTCDate().toString().padStart(2, '0') +
                                ' ' +
                                new Date(salary.toDate).toLocaleString('en-US', {
                                  month: 'short',
                                  timeZone: 'UTC',
                                })
                              : ''}
                          </Typography>
                        </div>
                      </td>

                      <td className="p-2">
                        <Typography variant="table">{salary?.deductionAmount}</Typography>
                      </td>

                      <td className="p-2">
                        <Typography variant="table">{salary?.netAmount}</Typography>
                      </td>

                      <td>
                        <div
                          className={cn(
                            'capitalize w-max px-3 py-1 rounded-xl text-xs',
                            salary.status === 'draft' && 'bg-[#e3e4e4] text-[#52575D]',
                            salary.status === 'reviewed' && 'bg-[#fdcfd4] text-[#F35162]',
                            salary.status === 'paid' && 'bg-green-200 text-green-500',
                          )}
                        >
                          {salary?.status}
                        </div>
                      </td>

                      {hasAnyActionPermission && (
                        <td className="p-2 text-end" align="center">
                          {hasPermission('salaries', 'update') && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={(e) => {
                                e.stopPropagation();
                                navigate(`${Paths.SALARY}/${salary?.id}`);
                              }}
                              className="border-primary"
                            >
                              <Edit size={16} />
                            </Button>
                          )}

                          <DropdownMenu>
                            <DropdownMenuTrigger className="focus:outline-none px-4">
                              <img src="/images/options.svg" className="w-4 h-5" alt="action" />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="mr-6 bg-white shadow-lg rounded-lg">
                              <DropdownMenuItem
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (salary?.id) {
                                    downloadSlip(salary.id);
                                  } else {
                                    toast.error('Invalid salary ID');
                                  }
                                }}
                              >
                                <Typography variant="small">Downlode Slip</Typography>
                              </DropdownMenuItem>

                              {hasPermission('salaries', 'delete') && (
                                <DropdownMenuItem
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onDialogChange('delete-salary', true, { id: salary?.id });
                                  }}
                                >
                                  <Typography variant="small">Delete</Typography>
                                </DropdownMenuItem>
                              )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </td>
                      )}
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={hasAnyActionPermission ? 7 : 6}>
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
      <Pagination
        pageNo={pageNo}
        pageSize={pageSize}
        totalRecords={totalRecords}
        isNextDisabled={isNextDisabled}
        isPrevDisabled={isPrevDisabled}
        setPageNumber={setPageNumber}
        setPageSize={setPageSize}
      />
      {dialogs['salary-detail'] && <SalaryDetail dialogKey="salary-detail" />}
      {dialogs['add-edit-salary'] && <AddEditSalary refetch={fetch} dialogKey="add-edit-salary" />}
      {dialogs['delete-salary'] && <DeleteSalary fetchAgain={fetch} dialogKey="delete-salary" />}
      {dialogs['delete-salaries'] && <BulkDeleteSalary clear={multiSelect.clearSelection} fetchAgain={fetch} dialogKey="delete-salaries" />}
        {dialogs['update-salaries'] && <BulkUpdateSalary clear={multiSelect.clearSelection} refetch={fetch} dialogKey="update-salaries" />}
    </Fragment>
  );
};

export default Salary;
