import Loader from '@/components/common/loaders/loader';
import SEO from '@/components/common/seo';
import { Typography } from '@/components/common/typography';
import { Button } from '@/components/ui/button';
import useMultiSelect from '@/hooks/useMultiSelect';
import { removeBulk, search } from '@/http/generic-api';
import { useDialogStore, useSidebarStore, useWorkShiftStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { IWorkShift } from '@/types/work-shift';
import cn from '@/utils/cn';
import { Edit, Trash } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Fragment } from 'react/jsx-runtime';
import EntitiesNotFound from '../shared/entities-not-found';
import Header, { HeaderPageTitle } from '../shared/header';
import Pagination from '../shared/pagination';
import AddEditWorkShift from './components/add-edit-workShift';
import DeleteWorkShift from './components/delete-work-shift';
import MultiSelectCheckbox from '@/components/common/multi-select-checkbox';
import { Table, TableBody, TableData, TableHead, TableHeader, TableRow } from '@/components/common/table';

const WorkShift = () => {
  const { onDialogChange, dialogs } = useDialogStore();
  const { expanded } = useSidebarStore();
  const [loading, setLoading] = useState<boolean>(false);
  const { hasPermission } = useUserPermissionsStore();

  const {
    entities,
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
    reset
  } = useWorkShiftStore();
  const multiSelect = useMultiSelect(entities);

  const deleteSelectedItems = async () => {
    if (!multiSelect.selectedCount) {
      toast.error('No work shift selected');
      return;
    }
    const Ids = multiSelect.getSelectedKeys() as string[];

    try {
      if (!hasPermission('workWeekAndShifts', 'bulkDelete')) {
        return;
      }
      setLoading(true);
      const response = await removeBulk('workWeekAndShifts/bulk/delete', { ids: Ids });

      if (response) {
        toast.success('Selected work shift deleted successfully');
        multiSelect.clearSelection();
        fetch();
      }
    } catch (error) {
      toast.error('Failed to delete work shift');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const fetch = async () => {
    try {
      if (!hasPermission('workWeekAndShifts', 'search')) {
        return;
      }
      setLoading(true);
      const response = await search<IWorkShift>('workWeekAndShifts', {
        pageNo,
        pageSize,
        query: { ...filters },
      });
      if (response) {
        setEntities(response);
      }
    } catch (error) {
      console.error('Error', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetch();
  }, [pageNo, pageSize, filters]);

  useEffect(() => {
    return () => {
      setFilters({});
      reset();
    };
  }, []);

  const showActionColumn = hasPermission('workWeekAndShifts', 'update') || hasPermission('workWeekAndShifts', 'delete');

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Work Shift</HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>
      <SEO title="Work Shift | Bteam" description="Work Shift page for Bteam" name="Bteam" type="webapp" />
      {multiSelect.selectedCount === 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 justify-items-center h-16  gap-4 rounded-t-md px-4 py-3 bg-[#E3E5E7]">
          <div></div>
          <div className="flex justify-end w-full sm:col-span-2 md:col-span-1 lg:col-span-2 xl:col-span-3 items-center ">
            {hasPermission('workWeekAndShifts', 'create') && (
              <Button variant="primary" className="w-max" onClick={() => onDialogChange('add-edit-work-shift', true)}>
                + Add Work Shift
              </Button>
            )}
          </div>
        </div>
      )}

      {multiSelect.selectedCount > 0 && hasPermission('workWeekAndShifts', 'bulkDelete') && (
        <div className="grid grid-cols-1 justify-items-end rounded-t-md h-16 px-4 py-3 bg-[#E3E5E7]">
          <Button variant="destructive" className="w-max text-sm" onClick={deleteSelectedItems}>
            Delete Selected Work Shift ({multiSelect.selectedCount})
          </Button>
        </div>
      )}

      <div className="no-scrollbar h-full w-full overflow-auto rounded-b-xl">
        <Table className={cn('w-full hxl:w-full', loading && 'w-full', entities?.length <= 0 && 'w-full')}>
          <TableHead>
            <TableRow className="text-xs border-b h-12">
              {hasPermission('workWeekAndShifts', 'bulkDelete') && (
                <TableHeader className="pl-8 min-w-20">
                  <MultiSelectCheckbox checked={multiSelect.isAllSelected} onCheckedChange={multiSelect.toggleAll} />
                </TableHeader>
              )}
              <TableHeader className="min-w-20">Department</TableHeader>
              <TableHeader className="min-w-32">Start Time</TableHeader>
              <TableHeader className="min-w-32">End Time</TableHeader>
              <TableHeader className="min-w-20">Mon</TableHeader>
              <TableHeader className="min-w-20">Tues</TableHeader>
              <TableHeader className="min-w-20">Wed</TableHeader>
              <TableHeader className="min-w-20">Thus</TableHeader>
              <TableHeader className="min-w-20">Fri</TableHeader>
              <TableHeader className="min-w-20">Sat</TableHeader>
              <TableHeader className="min-w-20">Sun</TableHeader>
              <TableHeader className="min-w-20 text-end pr-8">Actions</TableHeader>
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
              entities?.map((item) => {
                return (
                  <TableRow key={item.id} className="hover:bg-[#F2F2F2]">
                    {hasPermission('workWeekAndShifts', 'bulkDelete') && (
                      <TableData className="pl-8 text-[#4A4949] text-xs capitalize">
                        <MultiSelectCheckbox
                          checked={multiSelect.isSelected(item)}
                          onCheckedChange={() => multiSelect.toggleItem(item)}
                        />
                      </TableData>
                    )}
                    <TableData className="text-[#4A4949] text-xs">
                      {item.isDefault ? 'All' : item.department?.name}
                    </TableData>
                    <TableData className="text-[#4A4949] text-xs">
                      {item.startTime}
                    </TableData>

                    <TableData className="text-[#4A4949] text-xs">
                      {item.endTime}
                    </TableData>
                    <TableData className="text-[#4A4949] text-xs">
                      {item.monday}
                    </TableData>
                    <TableData className="text-[#4A4949] text-xs">
                      {item.tuesday}
                    </TableData>
                    <TableData className="text-[#4A4949] text-xs">
                      {item.wednesday}
                    </TableData>
                    <TableData className="text-[#4A4949] text-xs">
                      {item.thursday}
                    </TableData>

                    {/* Yearly */}
                    <TableData className="text-[#4A4949] text-xs">
                      {item.friday}
                    </TableData>
                    <TableData className="text-[#4A4949] text-xs">
                      {item.saturday}
                    </TableData>
                    <TableData className="text-[#4A4949] text-xs">
                      {item.sunday}
                    </TableData>
                    {showActionColumn && (
                      <TableData className="p-2">
                        <div className="flex justify-end gap-2 pr-5">
                          {hasPermission('workWeekAndShifts', 'update') && (
                            <Button
                              size="sm"
                              variant="outline"
                              className="border-primary"
                              onClick={() => onDialogChange('add-edit-work-shift', true, item)}
                            >
                              <Edit size={16} />
                            </Button>
                          )}
                          {hasPermission('workWeekAndShifts', 'delete') && (
                            <Button
                              size="sm"
                              variant="outline"
                              className="border-red-500 text-red-500"
                              onClick={() => onDialogChange('delete-work-shift', true, { id: item?.id })}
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

            {entities.length === 0 && !loading && (
              <TableRow>
                <TableData colSpan={11}>
                  <EntitiesNotFound name="Work Shift" />
                </TableData>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>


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
                {hasPermission('workWeekAndShifts', 'bulkDelete') && (
                  <th className="pl-5 font-thin">
                    <MultiSelectCheckbox checked={multiSelect.isAllSelected} onCheckedChange={multiSelect.toggleAll} />
                  </th>
                )}
                <th className="pl-5 p-2 font-thin">Department</th>
                <th className="p-2 font-thin">Start Time</th>
                <th className="p-2 font-thin">End Time</th>
                <th className="p-2 font-thin">Mon</th>
                <th className="p-2 font-thin">Tues</th>
                <th className="p-2 font-thin">Wed</th>
                <th className="p-2 font-thin">Thus</th>
                <th className="p-2 font-thin">Fri</th>
                <th className="p-2 font-thin">Sat</th>
                <th className="p-2 font-thin">Sun</th>
                {showActionColumn && <th className="text-end font-thin pr-5 p-2">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={11}>
                    <div className="h-96 flex justify-center items-center">
                      <Loader />
                    </div>
                  </td>
                </tr>
              ) : (
                entities?.map((item: IWorkShift) => (
                  <tr key={item.id} className="hover:bg-[#F2F2F2]">












                  </tr>
                ))
              )}
              {entities.length === 0 && (
                <tr>
                  <td align="center" colSpan={12}>
                    <EntitiesNotFound name="Work Shift" />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Fragment>
      <Pagination
        pageNo={pageNo}
        pageSize={pageSize}
        totalRecords={totalRecords}
        isNextDisabled={isNextDisabled}
        isPrevDisabled={isPrevDisabled}
        setPageNumber={setPageNumber}
        setPageSize={setPageSize}
      />
      {dialogs['add-edit-work-shift'] && <AddEditWorkShift fetchAgain={fetch} dialogKey="add-edit-work-shift" />}
      {dialogs['delete-work-shift'] && <DeleteWorkShift fetchAgain={fetch} dialogKey="delete-work-shift" />}
    </Fragment>
  );
};

export default WorkShift;
