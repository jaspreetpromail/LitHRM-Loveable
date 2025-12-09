import DebouncedSearchInput from '@/components/common/debounced-input';
import FilterSelect from '@/components/common/filter-select';
import Loader from '@/components/common/loaders/loader';
import MultiSelectCheckbox from '@/components/common/multi-select-checkbox';
import SEO from '@/components/common/seo';
import { Typography } from '@/components/common/typography';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import Header, { HeaderPageTitle } from '@/features/shared/header';
import Pagination from '@/features/shared/pagination';
import useMultiSelect from '@/hooks/useMultiSelect';
import { removeBulk, search } from '@/http/generic-api';
import { useDialogStore, useLeaveBalanceStore, useLeaveTypeStore, useSidebarStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { ILeaveBalance, ILeaveType } from '@/types/leave-management';
import cn from '@/utils/cn';
import { dateUtil } from '@/utils/date';
import { Edit, Trash } from 'lucide-react';
import { Fragment, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import AddEditLeaveBalanceForm from './component/add-edit-leavebalance-form';
import DeleteLeaveBalance from './component/delete-leave-balance';
import LeaveBalanceDetail from './component/leave-balance-detail';
import AppAvatar from '@/components/common/app-avatar';
import EntitiesNotFound from '../shared/entities-not-found';

const AdminLeaveBalance = () => {
  const { expanded } = useSidebarStore();
  const [requestLoading, setRequestLoading] = useState<boolean>(false);
  const { onDialogChange, dialogs } = useDialogStore();
  const { entities: leaveType, setEntities: setLeaveType } = useLeaveTypeStore();
  const { hasPermission } = useUserPermissionsStore();
  const [isLoading, setLoading] = useState<boolean>(false);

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
    if (!multiSelect.selectedCount) {
      toast.error('No leaveBalance selected');
      return;
    }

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
      toast.error('Failed to delete leaveBalance');
      console.error(error);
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
      console.log('error', error);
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
      console.log('error', error);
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
      {multiSelect.selectedCount === 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 justify-items-center  gap-4 rounded-t-md px-4 py-3 bg-[#E3E5E7]">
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
      {!requestLoading ? (
        <Fragment>
          <div
            className={cn(
              'bg-white shadow-lg h-[calc(100dvh-289px)] sm:h-[calc(100dvh-233px)] md:h-[calc(100dvh-233px)] lg:h-[calc(100dvh-183px)] overflow-y-scroll overflow-x-scroll duration-500 transition-all no-scrollbar',
              expanded ? 'w-[calc(100dvw-304px)]' : 'w-[calc(100dvw-129px)]',
            )}
          >
            <table className="md:w-full text-left w-max">
              <thead className="text-[#a9abac] text-xs">
                <tr className="h-12 border-b">
                  {hasPermission('leaveBalances', 'bulkDelete') && (
                    <th className="pl-5 font-thin">
                      <MultiSelectCheckbox
                        checked={multiSelect.isAllSelected}
                        onCheckedChange={multiSelect.toggleAll}
                      />
                    </th>
                  )}
                  <th className="pl-5 font-thin">Name</th>
                  <th className="p-2 font-thin">Employee Type</th>
                  <th className="p-2 font-thin">Leave Type</th>
                  <th className="p-2 text-center font-thin">Total Leave</th>
                  <th className="p-2 text-center font-thin">Remaning Leave</th>
                  <th className="p-2 font-thin">Valid From</th>
                  <th className="p-2 font-thin">Valid To</th>
                  {hasAnyActionPermission && (
                    <th align="right" className="pr-5 font-thin">
                      Actions
                    </th>
                  )}
                </tr>
              </thead>
              <tbody>
                {items?.map((item) => (
                  <tr onClick={() => leaveBalanceDetail(item)} key={item.id} className="hover:bg-[#F2F2F2]">
                    {hasPermission('leaveBalances', 'bulkDelete') && (
                      <td className="pl-5 p-2">
                        <MultiSelectCheckbox
                          checked={multiSelect.isSelected(item)}
                          onCheckedChange={() => multiSelect.toggleItem(item)}
                        />
                      </td>
                    )}
                    <td className="pl-5 p-2">
                      <div className="flex gap-3 items-center">
                        {/* <Avatar className="border border-primary">
                          <AvatarImage className="object-cover object-top" src={item?.employee?.imgUrl} />
                          <AvatarFallback>
                            <img className="p-2" src="/images/sidebar-inactive/Employees.svg" />
                          </AvatarFallback>
                        </Avatar> */}
                        <AppAvatar src={item?.employee?.imgUrl} name={item?.employee?.fullName} />
                        <div className="flex flex-col">
                          <Typography variant="small" className=" font-bold">
                            {item?.employee?.employeeId || 'N/A'}
                          </Typography>
                          <Typography variant="table">{item?.employee?.fullName || 'N/A'}</Typography>
                        </div>
                      </div>
                    </td>

                    <td className="p-2">
                      <Typography variant="table">{item?.employee?.employeeType || 'N/a'}</Typography>
                    </td>
                    <td className="p-2 w-28">
                      <Typography variant="table">{item?.leaveType?.name || 'N/a'}</Typography>
                    </td>
                    <td className="p-2 text-center">
                      <Typography variant="table">{item?.total}</Typography>
                    </td>
                    <td className="p-2 text-center">
                      <Typography variant="table">{item?.remaining}</Typography>
                    </td>

                    <td className="p-2">
                      <div className="flex gap-2">
                        <img className="w-4 h-4" src="/images/sidebar-inactive/Calendar.svg" />
                        <Typography variant="table" className="w-max">
                          {dateUtil(dateUtil(item.validFrom).utcDate(item.validFrom)).format('dd-MM-yyyy') || 'N/a'}
                        </Typography>
                      </div>
                    </td>

                    <td className="p-2 w-max">
                      <div className="flex gap-2">
                        <img className="w-4 h-4" src="/images/sidebar-inactive/Calendar.svg" />
                        <Typography variant="table" className="w-max">
                          <Typography variant="table" className="w-max">
                            <Typography variant="table" className="w-max">
                              {dateUtil(item.validTo).format('dd-MM-yyyy') || 'N/a'}
                            </Typography>
                          </Typography>
                        </Typography>
                      </div>
                    </td>

                    {hasAnyActionPermission && (
                      <td align="center" className="p-2 text-end">
                        <div className="flex gap-2 justify-end pr-3">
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
                      </td>
                    )}
                  </tr>
                ))}
                {items.length === 0 && (
                  <tr>
                    <td align="center" colSpan={9}>
                      <EntitiesNotFound name="Leave Balance" />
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
