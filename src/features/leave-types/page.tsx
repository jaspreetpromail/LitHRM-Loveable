import DebouncedSearchInput from '@/components/common/debounced-input';
import Loader from '@/components/common/loaders/loader';
import MultiSelectCheckbox from '@/components/common/multi-select-checkbox';
import SEO from '@/components/common/seo';
import { Table, TableBody, TableData, TableHead, TableHeader, TableRow } from '@/components/common/table';
import { Typography } from '@/components/common/typography';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import useMultiSelect from '@/hooks/useMultiSelect';
import { removeBulk, search } from '@/http/generic-api';
import { useDialogStore, useManageLeaveTypeStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { ILeaveType } from '@/types/leave-management';
import cn from '@/utils/cn';
import { Edit, Trash } from 'lucide-react';
import { Fragment, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import Container from '../layouts/container';
import EntitiesNotFound from '../shared/entities-not-found';
import Header, { HeaderPageTitle } from '../shared/header';
import Pagination from '../shared/pagination';
import AddEditLeaveTypesForm from './components/add-edit-leavetypes.form';
import DeleteLeaveType from './components/delete-leave-type';

const LeaveTypes = () => {
  const [requestLoading, setRequestLoading] = useState<boolean>(false);
  const { onDialogChange, dialogs } = useDialogStore();
  const { hasPermission } = useUserPermissionsStore();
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
  } = useManageLeaveTypeStore();
  const [loading, setLoading] = useState<boolean>(false);
  const multiSelect = useMultiSelect(items);

  const deleteSelectedItems = async () => {
    if (!multiSelect.selectedCount) {
      toast.error('No leaveTypes selected');
      return;
    }

    const Ids = multiSelect.getSelectedKeys() as string[];

    try {
      if (!hasPermission('leaveTypes', 'bulkDelete')) {
        return;
      }
      setLoading(true);
      const response = await removeBulk('leaveTypes/bulk/delete', { ids: Ids });

      if (response) {
        toast.success('Selected leaveTypes deleted successfully');
        multiSelect.clearSelection();
        fetch();
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key: keyof typeof filters, value: any) => {
    if (filters[key] !== value) {
      setFilters({ ...filters, [key]: value });
    }
  };

  const addLeaveType = () => {
    onDialogChange('addEditLeave', true);
  };

  const leaveTypesEdit = (leavetypeItem: ILeaveType) => {
    onDialogChange('addEditLeave', true, leavetypeItem);
  };

  const deleteLeaveType = (id: string) => {
    onDialogChange('deleteLeave', true, id);
  };

  const fetch = async () => {
    try {
      if (!hasPermission('leaveTypes', 'search')) {
        return;
      }
      setRequestLoading(true);
      const response = await search<ILeaveType>('leaveTypes', {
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

  useEffect(() => {
    fetch();
  }, [pageNo, pageSize, filters]);

  useEffect(() => {
    return () => {
      setFilters({});
    };
  }, []);

  const hasAnyActionPermission = hasPermission('leaveTypes', 'update') || hasPermission('leaveTypes', 'delete');

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Leave Types</HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>
      <SEO title="Leave Types | Bteam" description="Leave Types page for Bteam" name="Bteam" type="webapp" />
      <Container pagination={true}>
        {multiSelect.selectedCount === 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-4 2xl:grid-cols-4 justify-items-center gap-4 rounded-t-md px-4 py-3 bg-[#E3E5E7]">
            <DebouncedSearchInput
              className="w-full"
              onSearch={(value) => handleFilterChange('name', value)}
              value={filters?.search}
              placeholder="Search..."
            />

            <div className="flex  justify-end w-full col-span-1 sm:col-span-1 lg:col-span-3 items-end">
              {hasPermission('leaveTypes', 'create') && (
                <Button variant="primary" className="w-max" onClick={() => addLeaveType()}>
                  + Add Leave Type
                </Button>
              )}
            </div>
          </div>
        )}
        {multiSelect.selectedCount > 0 && hasPermission('leaveTypes', 'bulkDelete') && (
          <div className="grid grid-cols-1 justify-items-end gap-4 rounded-t-md px-4 py-3 bg-[#E3E5E7]">
            <Button variant="destructive" className="w-max text-sm" onClick={deleteSelectedItems}>
              Delete Selected Leave Types ({multiSelect.selectedCount})
            </Button>
          </div>
        )}

        <div className="no-scrollbar h-full w-full overflow-auto rounded-b-xl">
          <Table className={cn('w-max hxl:w-full', loading && 'w-full', items?.length <= 0 && 'w-full')}>
            <TableHead>
              <TableRow className="text-xs border-b h-12">
                {hasPermission('leaveTypes', 'bulkDelete') && (
                  <TableHeader className="pl-8 min-w-20 sticky left-0 bg-white">
                    <MultiSelectCheckbox checked={multiSelect.isAllSelected} onCheckedChange={multiSelect.toggleAll} />
                  </TableHeader>
                )}
                <TableHeader 
                className={cn('min-w-20', !hasPermission('leaveTypes', 'bulkDelete') && 'pl-8')}
                >Name</TableHeader>
                <TableHeader className="min-w-20">Options</TableHeader>
                <TableHeader className="min-w-20">Salry Deduction</TableHeader>
                <TableHeader className="min-w-20">Leave Allowance</TableHeader>
                <TableHeader className="min-w-20">Without Pay</TableHeader>
                <TableHeader className="min-w-20">Work Frome Home</TableHeader>
                <TableHeader className="min-w-20">Short Leave</TableHeader>
                <TableHeader className="min-w-20">No Leave Date</TableHeader>
                <TableHeader className="min-w-20">Allowed On Past Date</TableHeader>
                <TableHeader className="min-w-20">Once per Month</TableHeader>
                {hasAnyActionPermission && <TableHeader className="min-w-20 text-end pr-8 sticky right-0 bg-white">Actions</TableHeader>}
              </TableRow>
            </TableHead>

            <TableBody>
              {loading ? (
                <TableRow>
                  <TableData colSpan={11}>
                    <div className="h-96 flex justify-center items-center">
                      <Loader />
                    </div>
                  </TableData>
                </TableRow>
              ) : (
                items?.map((item) => {
                  return (
                    <TableRow key={item.id} className="hover:bg-[#F2F2F2] group">
                      {hasPermission('leaveTypes', 'bulkDelete') && (
                        <TableData className="pl-8 text-[#4A4949] text-xs capitalize sticky left-0 bg-white group-hover:bg-[#F2F2F2]">
                          <MultiSelectCheckbox
                            checked={multiSelect.isSelected(item)}
                            onCheckedChange={() => multiSelect.toggleItem(item)}
                          />
                        </TableData>
                      )}
                      <TableData 
                      className={cn('text-[#4A4949] text-xs', !hasPermission('leaveTypes', 'bulkDelete') && 'pl-8')}
                      >
                       {item?.name || 'N/a'}
                      </TableData>
                      <TableData className="text-[#4A4949] text-xs flex gap-2">
                        {item?.options?.map((item: string, i: number) => <Badge key={i}>{item}</Badge>)}
                      </TableData>
                      <TableData className="text-[#4A4949] text-xs">{item?.salaryDeductionMultiplier}</TableData>
                      <TableData className="text-[#4A4949] text-xs">
                        {item?.multiplyingFactorForLeaveAllowance}
                      </TableData>
                      <TableData className="text-[#4A4949] text-xs">{item?.isWithoutPay ? 'YES' : 'NO'}</TableData>
                      <TableData className="text-[#4A4949] text-xs">{item?.isWFH ? 'YES' : 'NO'}</TableData>
                      <TableData className="text-[#4A4949] text-xs">{item?.isShort ? 'YES' : 'NO'}</TableData>
                      <TableData className="text-[#4A4949] text-xs">
                        {item?.isAllowedOnNoLeaveDate ? 'YES' : 'NO'}
                      </TableData>
                      <TableData className="text-[#4A4949] text-xs">
                        {item?.isAllowedOnPastDate ? 'YES' : 'NO'}
                      </TableData>
                      <TableData className="text-[#4A4949] text-xs">
                        {item?.isOncePerMonth ? 'YES' : 'NO'}
                      </TableData>
                      {hasAnyActionPermission && (
                        <TableData className="pr-8 p-2 sticky right-0 bg-white group-hover:bg-[#F2F2F2]">
                          <div className="flex gap-2 justify-end pr-3">
                            {hasPermission('leaveTypes', 'update') && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={(e) => { 
                                  e.stopPropagation();
                                  leaveTypesEdit(item);
                                }}
                                className="border-primary"
                              >
                                <Edit size={16} />
                              </Button>
                            )}
                            {hasPermission('leaveTypes', 'delete') && (
                              <Button
                                size="sm"
                                variant="outline"
                                className="border-red-500 text-red-500"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  deleteLeaveType(item?.id);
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
                  <TableData colSpan={11}>
                    <EntitiesNotFound name="Leave Types" />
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

      {dialogs['deleteLeave'] && <DeleteLeaveType dialogKey="deleteLeave" refetch={fetch} />}
      {dialogs['addEditLeave'] && <AddEditLeaveTypesForm dialogKey="addEditLeave" refetch={fetch} />}
    </Fragment>
  );
};

export default LeaveTypes;
