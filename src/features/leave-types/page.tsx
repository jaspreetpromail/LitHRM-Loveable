import DebouncedSearchInput from '@/components/common/debounced-input';
import Loader from '@/components/common/loaders/loader';
import MultiSelectCheckbox from '@/components/common/multi-select-checkbox';
import SEO from '@/components/common/seo';
import { Typography } from '@/components/common/typography';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import useMultiSelect from '@/hooks/useMultiSelect';
import { removeBulk, search } from '@/http/generic-api';
import { useDialogStore, useManageLeaveTypeStore, useSidebarStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { ILeaveType } from '@/types/leave-management';
import cn from '@/utils/cn';
import { Edit, Trash } from 'lucide-react';
import { Fragment, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import EntitiesNotFound from '../shared/entities-not-found';
import Header, { HeaderPageTitle } from '../shared/header';
import Pagination from '../shared/pagination';
import AddEditLeaveTypesForm from './components/add-edit-leavetypes.form';
import DeleteLeaveType from './components/delete-leave-type';

const LeaveTypes = () => {
  const { expanded } = useSidebarStore();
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
  const [isLoading, setLoading] = useState<boolean>(false);
  const multiSelect = useMultiSelect(items);

  // const deleteSelectedItems = () => {
  //   if (!multiSelect.selectedCount) {
  //     toast.error('No leave types selected');
  //     return;
  //   }

  //   const Ids = multiSelect.getSelectedData().map((item) => item.id);
  //   multiSelect.clearSelection();
  // };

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
      toast.error('Failed to delete leaveTypes');
      console.error(error);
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
      console.log('error', error);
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
      {!requestLoading ? (
        <Fragment>
          <div
            className={cn(
              'bg-white shadow-lg h-[calc(100dvh-200px)] sm:h-[calc(100dvh-233px)] md:h-[calc(100dvh-190px)] lg:h-[calc(100dvh-182px)] overflow-y-scroll overflow-x-scroll duration-500 transition-all no-scrollbar',
              expanded ? 'w-[calc(100dvw-304px)]' : 'w-[calc(100dvw-129px)]',
            )}
          >
            <table className="md:w-full w-max text-left">
              <thead className="text-[#a9abac] text-xs">
                <tr className="h-12 border-b">
                  {hasPermission('leaveTypes', 'bulkDelete') && (
                    <th className="p-2 pl-5">
                      <MultiSelectCheckbox
                        checked={multiSelect.isAllSelected}
                        onCheckedChange={multiSelect.toggleAll}
                      />
                    </th>
                  )}
                  <th className="pl-5 font-thin">Name</th>
                  <th className="px-2 text-start font-thin">Options</th>
                  <th className="px-2 font-thin text-center">Salry Deduction</th>
                  <th className="px-2 font-thin text-center">Leave Allowance</th>
                  <th className="px-2 font-thin text-center">Without Pay</th>
                  <th className="px-2 text-center font-thin">Work Frome Home</th>
                  <th className="px-2 text-center font-thin">Short Leave</th>
                  <th className="px-2 text-center font-thin">No Leave Date</th>
                  <th className="px-2 text-center font-thin">Allowed On Past Date</th>
                  {hasAnyActionPermission && (
                    <th align="right" className="pr-5 font-thin">
                      Actions
                    </th>
                  )}
                </tr>
              </thead>
              <tbody>
                {items?.map((item) => (
                  <tr key={item.id} className="hover:bg-[#F2F2F2]">
                    {hasPermission('leaveTypes', 'bulkDelete') && (
                      <td className="p-2 pl-5 text-center">
                        <MultiSelectCheckbox
                          checked={multiSelect.isSelected(item)}
                          onCheckedChange={() => multiSelect.toggleItem(item)}
                        />
                      </td>
                    )}
                    <td className="pl-5 p-2">
                      <Typography variant="table">{item?.name || 'N/a'}</Typography>
                    </td>
                    <td className="p-2 flex gap-2 justify-start items-center flex-wrap">
                      {item?.options?.map((item: string, i: number) => <Badge key={i}>{item}</Badge>)}
                    </td>

                    <td className="p-2 text-center">
                      <Typography variant="table">{item?.salaryDeductionMultiplier}</Typography>
                    </td>
                    <td className="p-2 text-center">
                      <Typography variant="table">{item?.multiplyingFactorForLeaveAllowance}</Typography>
                    </td>
                    <td className="p-2 text-center">
                      <Typography variant="table">{item?.isWithoutPay ? 'YES' : 'NO'}</Typography>
                    </td>
                    <td className="p-2 text-center">
                      <Typography variant="table">{item?.isWFH ? 'YES' : 'NO'}</Typography>
                    </td>

                    <td className="p-2 text-center">
                      <Typography variant="table">{item?.isShort ? 'YES' : 'NO'}</Typography>
                    </td>
                    <td className="p-2 text-center">
                      <Typography variant="table">{item?.isAllowedOnNoLeaveDate ? 'YES' : 'NO'}</Typography>
                    </td>
                    <td className="p-2 text-center">
                      <Typography variant="table">{item?.isAllowedOnPastDate ? 'YES' : 'NO'}</Typography>
                    </td>

                    {hasAnyActionPermission && (
                      <td className="p-2">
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
                      </td>
                    )}
                  </tr>
                ))}
                {items.length === 0 && (
                  <tr>
                    <td colSpan={hasAnyActionPermission ? 9 : 8}>
                      <EntitiesNotFound name="Leave Types" />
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

      {dialogs['deleteLeave'] && <DeleteLeaveType dialogKey="deleteLeave" refetch={fetch} />}
      {dialogs['addEditLeave'] && <AddEditLeaveTypesForm dialogKey="addEditLeave" refetch={fetch} />}
    </Fragment>
  );
};

export default LeaveTypes;
