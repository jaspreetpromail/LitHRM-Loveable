import AppAvatar from '@/components/common/app-avatar';
import DebouncedSearchInput from '@/components/common/debounced-input';
import FilterSelect from '@/components/common/filter-select';
import Loader from '@/components/common/loaders/loader';
import MultiSelectCheckbox from '@/components/common/multi-select-checkbox';
import SEO from '@/components/common/seo';
import { Table, TableBody, TableData, TableHead, TableHeader, TableRow } from '@/components/common/table';
import { Typography } from '@/components/common/typography';
import { Button } from '@/components/ui/button';
import Header, { HeaderPageTitle } from '@/features/shared/header';
import Pagination from '@/features/shared/pagination';
import useMultiSelect from '@/hooks/useMultiSelect';
import { removeBulk, search } from '@/http/generic-api';
import { useDialogStore, useLeaveBalanceStore, useLeaveTypeStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { ILeaveBalance } from '@/types/leave-balance';
import { ILeaveType } from '@/types/leave-management';
import cn from '@/utils/cn';
import { dateUtil } from '@/utils/date';
import { Edit, Trash } from 'lucide-react';
import { Fragment, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import Container from '../layouts/container';
import EntitiesNotFound from '../shared/entities-not-found';
import AddEditLeaveBalanceForm from './component/add-edit-leavebalance-form';
import DeleteLeaveBalance from './component/delete-leave-balance';
import LeaveBalanceDetail from './component/leave-balance-detail';
import YearsPickerCustom from '@/components/common/year-picker-custom/years';

const AdminLeaveBalance = () => {
  const [requestLoading, setRequestLoading] = useState<boolean>(false);
  const { onDialogChange, dialogs } = useDialogStore();
  const { entities: leaveType, setEntities: setLeaveType } = useLeaveTypeStore();
  const { hasPermission } = useUserPermissionsStore();
  const [loading, setLoading] = useState<boolean>(false);

  const {
    entities: items,
    pageNo,
    pageSize,
    filters,
    setFilters,
    setEntities,
    totalRecords,
    setPageNumber,
    setPageSize,
    isNextDisabled,
    isPrevDisabled,
  } = useLeaveBalanceStore();

  const multiSelect = useMultiSelect(items);

  const deleteSelectedItems = async () => {
    if (!multiSelect.selectedCount) return;

    const Ids = multiSelect.getSelectedKeys() as string[];

    try {
      if (!hasPermission('leaveBalances', 'bulkDelete')) {
        return;
      }
      setLoading(true);
      const response = await removeBulk('leaveBalances/bulk/delete', { ids: Ids });

      if (response) {
        toast.success('Selected leaveBalance deleted successfully');
        multiSelect.clearSelection();
        fetch();
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  const leaveTypeOptions = [
    ...(leaveType?.map((item) => ({ value: item?.id, label: item?.name })) || []),
    { value: 'all', label: 'All' },
  ];

  const leaveBalanceAdd = () => {
    onDialogChange('addEditBalance', true);
  };

  const leaveBalanceEdit = (leaveBalanceItem: ILeaveBalance) => {
    onDialogChange('addEditBalance', true, leaveBalanceItem);
  };

  const leaveBalanceDelete = (id: string) => {
    onDialogChange('deleteBalance', true, id);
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
  const onYearChange = (value?: number) => {
    handleFilterChange('year', value);
  };

  const fetchLeaveType = async () => {
    try {
      if (!hasPermission('leaveTypes', 'search')) {
        return;
      }
      setRequestLoading(true);
      const response = await search<ILeaveType>('leaveTypes', {
        serverPaging: false,
      });
      if (response) {
        setLeaveType(response);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setRequestLoading(false);
    }
  };

  const fetch = async () => {
    if (!hasPermission('leaveBalances', 'search')) {
      return;
    }
    try {
      setRequestLoading(true);
      const response = await search<ILeaveBalance>('leaveBalances', {
        pageNo,
        pageSize,
        query: { ...filters },
      });
      if (response) {
        setEntities(response);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setRequestLoading(false);
    }
  };

  const leaveBalanceDetail = (item: ILeaveBalance) => {
    onDialogChange('leave_balance-detail', true, item);
  };

  useEffect(() => {
    fetchLeaveType();
  }, []);

  useEffect(() => {
    fetch();
  }, [pageNo, pageSize, filters]);

  useEffect(() => {
    return () => {
      setFilters({});
    };
  }, []);

  const hasAnyActionPermission = hasPermission('leaveBalances', 'update') || hasPermission('leaveBalances', 'delete');

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Leave Balance</HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>
      <SEO title="Leave Balance | Bteam" description="Leave Balance page for Bteam" name="Bteam" type="webapp" />
      <Container pagination={true}>
        {multiSelect.selectedCount === 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-5 justify-items-center  gap-4 rounded-t-md px-4 py-3 bg-[#E3E5E7]">
            <DebouncedSearchInput
              className="w-full"
              onSearch={(value) => handleFilterChange('employeeName', value)}
              value={filters?.employeeName}
              placeholder="Search..."
            />
            <FilterSelect
              className="w-full"
              placeholder="Filter"
              options={leaveTypeOptions}
              onChange={(value) => handleFilterChange('leaveTypeId', value)}
            />
            <YearsPickerCustom
              className="w-full justify-between"
              initialState={filters?.year ?? new Date().getFullYear()}
              resetTrigger={() => onYearChange(undefined)}
              callback={(data) => onYearChange(data)}
            />
            <div className="flex justify-end w-full col-span-1 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-2 items-center ">
              {hasPermission('leaveBalances', 'create') && (
                <Button variant="primary" className="w-max gap-2" onClick={leaveBalanceAdd}>
                  +Add Leave Balance
                </Button>
              )}
            </div>
          </div>
        )}
        {multiSelect.selectedCount > 0 && hasPermission('leaveBalances', 'bulkDelete') && (
          <div className="grid grid-cols-1 justify-items-end rounded-t-md h-16 px-4 py-3 bg-[#E3E5E7]">
            <Button variant="destructive" className="w-max text-sm" onClick={deleteSelectedItems}>
              Delete Selected Leave Balance ({multiSelect.selectedCount})
            </Button>
          </div>
        )}


        <div className="no-scrollbar h-full w-full overflow-auto rounded-b-xl">
          <Table className={cn('w-full hxl:w-full', loading && 'w-full', items?.length <= 0 && 'w-full')}>
            <TableHead>
              <TableRow className="text-xs border-b h-12">
                {hasPermission('leaveBalances', 'bulkDelete') && (
                  <TableHeader className="pl-8 min-w-20 sticky left-0 bg-white">
                    <MultiSelectCheckbox
                      checked={multiSelect.isAllSelected}
                      onCheckedChange={multiSelect.toggleAll}
                    />
                  </TableHeader>
                )}
                <TableHeader
                  className={cn('min-w-40', !hasPermission('leaveBalances', 'bulkDelete') && 'pl-8')}
                >Name</TableHeader>
                <TableHeader className="min-w-32">Year</TableHeader>
                <TableHeader className="min-w-32">Leave Type</TableHeader>
                <TableHeader className="min-w-20">Opening Balance</TableHeader>
                <TableHeader className="min-w-20">Current Balance</TableHeader>
                <TableHeader className="min-w-20">Previous Year</TableHeader>
                <TableHeader className="min-w-20">Carry Forward</TableHeader>
                <TableHeader className="min-w-20">Encashment</TableHeader>
                {hasAnyActionPermission && (
                  <TableHeader className="min-w-32 text-end pr-8 sticky right-0 bg-white">
                    Actions
                  </TableHeader>
                )}

              </TableRow>
            </TableHead>

            <TableBody>
              {loading ? (
                <TableRow>
                  <TableData colSpan={9}>
                    <div className="h-96 flex justify-center items-center">
                      <Loader />
                    </div>
                  </TableData>
                </TableRow>
              ) : (
                items?.map((item) => {
                  return (
                    <TableRow key={item.id} onClick={() => leaveBalanceDetail(item)} className="hover:bg-[#F2F2F2] group">
                      {hasPermission('leaveBalances', 'bulkDelete') && (
                        <TableData className="pl-8 text-[#4A4949] text-xs capitalize sticky left-0 bg-white group-hover:bg-[#F2F2F2]">
                          <MultiSelectCheckbox
                            checked={multiSelect.isSelected(item)}
                            onCheckedChange={() => multiSelect.toggleItem(item)}
                          />
                        </TableData>
                      )}
                      <TableData
                        className={cn('text-[#4A4949] text-xs', !hasPermission('leaveBalances', 'bulkDelete') && 'pl-8')}
                      >
                        <div className="flex gap-3 items-center">
                          <AppAvatar src={item?.employee?.imgUrl} name={item?.employee?.fullName} />
                          <div className="flex flex-col">
                            <Typography variant="small" className=" font-bold">
                              {item?.employee?.employeeId || 'N/A'}
                            </Typography>
                            <Typography variant="table">{item?.employee?.fullName || 'N/A'}</Typography>
                          </div>
                        </div>
                      </TableData>
                      <TableData className="text-[#4A4949] text-xs">
                        {item?.year || 'N/a'}
                      </TableData>
                      <TableData className="text-[#4A4949] text-xs">
                        {item?.leaveType?.name || 'N/a'}
                      </TableData>
                      <TableData className="text-[#4A4949] text-xs">
                        {item?.openingBalance}
                      </TableData>
                      <TableData className="text-[#4A4949] text-xs">
                        {item?.currentBalance}
                      </TableData>
                      <TableData className="text-[#4A4949] text-xs">
                        {item?.balanceFromPreviousYear}
                      </TableData>
                      <TableData className="text-[#4A4949] text-xs">
                        {item?.carryForwarded}
                      </TableData>
                      <TableData className="text-[#4A4949] text-xs">
                        {item?.encashment}
                      </TableData>
                      {/* <TableData className="text-[#4A4949] text-xs">
                        <div className='flex gap-2'>
                        <img className="w-4 h-4" src="/images/sidebar-inactive/Calendar.svg" />
                        <Typography variant="table" className="w-max">
                          {item.validTo ? dateUtil(item.validFrom).format('dd-MM-yyyy') : 'N/a'}

                        </Typography>
                        </div>
                      </TableData>
                      <TableData className="text-[#4A4949] text-xs">
                        <div className="flex gap-2">
                          <img className="w-4 h-4" src="/images/sidebar-inactive/Calendar.svg" />
                          <Typography variant="table" className="w-max">
                            {item.validTo ? dateUtil(item.validTo).format('dd-MM-yyyy') : 'N/a'}
                          </Typography>
                        </div>
                      </TableData>  */}
                      {hasAnyActionPermission && (
                        <TableData className="p-2 sticky right-0 bg-white group-hover:bg-[#F2F2F2]">
                          <div className="flex gap-2 justify-end pr-5">
                            {hasPermission('leaveBalances', 'update') && (
                              <Button
                                size={'sm'}
                                variant={'outline'}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  leaveBalanceEdit(item);
                                }}
                                className="border-primary"
                              >
                                <Edit size={16} />
                              </Button>
                            )}
                            {hasPermission('leaveBalances', 'delete') && (
                              <Button
                                size={'sm'}
                                variant={'outline'}
                                className="border-red-500 text-red-500"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  leaveBalanceDelete(item?.id);
                                }}
                              >
                                <Trash size={16} />
                              </Button>
                            )}
                          </div>
                        </TableData>
                      )}
                    </TableRow>
                  );
                })
              )}

              {items.length === 0 && !loading && (
                <TableRow>
                  <TableData colSpan={9}>
                    <EntitiesNotFound name="Leave Balance" />
                  </TableData>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

      </Container>
      {!requestLoading && (
        <Pagination
          pageNo={pageNo}
          pageSize={pageSize}
          totalRecords={totalRecords}
          isNextDisabled={isNextDisabled}
          isPrevDisabled={isPrevDisabled}
          setPageNumber={setPageNumber}
          setPageSize={setPageSize}
        />
      )}

      {dialogs['deleteBalance'] && <DeleteLeaveBalance dialogKey="deleteBalance" refetch={fetch} />}
      {dialogs['addEditBalance'] && (
        <AddEditLeaveBalanceForm dialogKey="addEditBalance" disableEmployeeFetch={false} refetch={fetch} />
      )}
      {dialogs['leave_balance-detail'] && <LeaveBalanceDetail dialogKey="leave_balance-detail" />}
    </Fragment>
  );
};

export default AdminLeaveBalance;
