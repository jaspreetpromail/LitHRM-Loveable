import AppAvatar from '@/components/common/app-avatar';
import DebouncedSearchInput from '@/components/common/debounced-input';
import FilterSelect from '@/components/common/filter-select';
import Loader from '@/components/common/loaders/loader';
import MultiSelectCheckbox from '@/components/common/multi-select-checkbox';
import SEO from '@/components/common/seo';
import { Table, TableBody, TableData, TableHead, TableHeader, TableRow } from '@/components/common/table';
import { Typography } from '@/components/common/typography';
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
import { exportFile, search } from '@/http/generic-api';
import { useDialogStore, useSalaryStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { ISalary } from '@/types/salary';
import cn from '@/utils/cn';
import { dateUtil } from '@/utils/date';
import { Edit } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { Fragment } from 'react/jsx-runtime';
import Container from '../layouts/container';
import EntitiesNotFound from '../shared/entities-not-found';
import Header, { HeaderPageTitle } from '../shared/header';
import Pagination from '../shared/pagination';
import AddEditSalary from './components/add-edit-salary';
import BulkDeleteSalary from './components/bulk-delete';
import BulkUpdateSalary from './components/bulk-edit';
import DeleteSalary from './components/delete';
import SalaryDetail from './components/salary-detail';

const SALARY_STATUS_NEW = [...SALARY_STATUS, { label: 'All', value: 'all' }];

const Salary = () => {
  const navigate = useNavigate();
  const { onDialogChange, dialogs } = useDialogStore();
  const [loading, setLoading] = useState<boolean>(false);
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

  const updateSelectedItems = () => {
    if (!multiSelect.selectedCount) {
      toast.error('No salary selected');
      return;
    }
    const Ids = multiSelect.getSelectedKeys() as string[];

    onDialogChange('update-salaries', true, { Ids });
  };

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
      toast.error(error instanceof Error ? error.message : String(error));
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
      toast.error(error instanceof Error ? error.message : String(error));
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

  const hasAnyActionPermission = hasPermission('salaries', 'update') || hasPermission('salaries', 'delete');

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Salary</HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>
      <SEO title="Salary | Bteam" description="Salary page for Bteam" name="Bteam" type="webapp" />
      <Container pagination={true}>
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
                <Button
                  variant="primary"
                  className="w-max gap-2"
                  onClick={() => onDialogChange('add-edit-salary', true)}
                >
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

        <div className="no-scrollbar h-full w-full overflow-auto rounded-b-xl">
          <Table className={cn('w-full hxl:w-full', loading && 'w-full', entities?.length <= 0 && 'w-full')}>
            <TableHead>
              <TableRow className="text-xs border-b h-12">
                {hasPermission('salaries', 'bulkDelete') && (
                  <TableHeader className="pl-8 min-w-20 sticky left-0 bg-white">
                    <MultiSelectCheckbox
                      checked={multiSelect.isAllSelected}
                      onCheckedChange={multiSelect.toggleAll}
                    />
                  </TableHeader>
                )}
                <TableHeader 
                className={cn('min-w-20', !hasPermission('salaries', 'bulkDelete') && 'pl-8')}
                >Employee</TableHeader>
                <TableHeader className="min-w-32">Duration</TableHeader>
                <TableHeader className="min-w-32">Deduction Amount</TableHeader>
                <TableHeader className="min-w-32">Net Amount</TableHeader>
                <TableHeader className="min-w-32">Status</TableHeader>
                {hasAnyActionPermission && <TableHeader className="min-w-32 text-end pr-8 sticky right-0 bg-white">Actions</TableHeader>}

              </TableRow>
            </TableHead>

            <TableBody>
              {loading ? (
                <TableRow>
                  <TableData colSpan={7}>
                    <div className="h-96 flex justify-center items-center">
                      <Loader />
                    </div>
                  </TableData>
                </TableRow>
              ) : (
                entities?.map((salary: ISalary) => {
                  return (
                    <TableRow key={salary.id} onClick={() => salaryDetail(salary)} className="hover:bg-[#F2F2F2] group">
                      {hasPermission('salaries', 'bulkDelete') && (
                        <TableData className="pl-8 text-[#4A4949] text-xs sticky left-0 bg-white group-hover:bg-[#f2f2f2]">
                          <MultiSelectCheckbox
                            checked={multiSelect.isSelected(salary)}
                            onCheckedChange={() => multiSelect.toggleItem(salary)}
                          />
                        </TableData>
                      )}
                      <TableData 
                      className={cn('text-[#4A4949] text-xs', !hasPermission('salaries', 'bulkDelete') && 'pl-8')}
                      >
                        <div className="flex gap-3 items-center">
                          <AppAvatar src={salary?.employee?.imgUrl} name={salary?.employee?.fullName} />
                          <div className="flex flex-col">
                            <Typography variant="small" className="font-bold">
                              {salary?.employee?.employeeId}
                            </Typography>
                            <Typography variant="table">{salary?.employee?.fullName || 'N/A'}</Typography>
                          </div>
                        </div>
                      </TableData>
                      <TableData className="text-[#4A4949] text-xs">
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
                      </TableData>

                      <TableData className="text-[#4A4949] text-xs">
                        {salary?.deductionAmount}

                      </TableData>
                      <TableData className="text-[#4A4949] text-xs">
                        {salary?.netAmount}
                      </TableData>
                      <TableData className="text-[#4A4949] text-xs">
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
                      </TableData>

                      {hasAnyActionPermission && (
                        <TableData className="text-[#4A4949] text-xs text-end pr-3 sticky right-0 bg-white group-hover:bg-[#f2f2f2]">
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
                        </TableData>
                      )}
                    </TableRow>
                  );
                })
              )}

              {entities.length === 0 && !loading && (
                <TableRow>
                  <TableData colSpan={7}>
                    <EntitiesNotFound name="Salary" />
                  </TableData>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

      </Container>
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
      {dialogs['delete-salaries'] && (
        <BulkDeleteSalary clear={multiSelect.clearSelection} fetchAgain={fetch} dialogKey="delete-salaries" />
      )}
      {dialogs['update-salaries'] && (
        <BulkUpdateSalary clear={multiSelect.clearSelection} refetch={fetch} dialogKey="update-salaries" />
      )}
    </Fragment>
  );
};

export default Salary;
