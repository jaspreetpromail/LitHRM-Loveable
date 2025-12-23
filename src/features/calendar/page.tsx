import Loader from '@/components/common/loaders/loader';
import MultiSelectCheckbox from '@/components/common/multi-select-checkbox';
import SEO from '@/components/common/seo';
import { Typography } from '@/components/common/typography';
import { Button } from '@/components/ui/button';
import EntitiesNotFound from '@/features/shared/entities-not-found';
import Header, { HeaderPageTitle } from '@/features/shared/header';
import Pagination from '@/features/shared/pagination';
import useMultiSelect from '@/hooks/useMultiSelect';
import { removeBulk, search } from '@/http/generic-api';
import { useDialogStore, useHolidaysStore, useSidebarStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { IHoliday } from '@/types/leaves';
import cn from '@/utils/cn';
import { dateUtil } from '@/utils/date';
import { Edit, Trash } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Fragment } from 'react/jsx-runtime';
import AddEditEvent from './components/add-edit-event';
import DeleteEvent from './components/delete-event';
import DebouncedSearchInput from '@/components/common/debounced-input';
import YearPickerCustom from '@/components/common/year-picker-custom';

const AdminCalendar = () => {
  const { expanded } = useSidebarStore();
  const [loading, setLoading] = useState<boolean>(false);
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
  } = useHolidaysStore();
  const multiSelect = useMultiSelect(items);

  const deleteSelectedItems = async () => {
    if (!multiSelect.selectedCount) {
      toast.error('No holidays selected');
      return;
    }
    const Ids = multiSelect.getSelectedKeys() as string[];

    try {
      if (!hasPermission('holidays', 'bulkDelete')) {
        return;
      }
      setLoading(true);
      const response = await removeBulk('holidays/bulk/delete', { ids: Ids });

      if (response) {
        toast.success('Selected holidays deleted successfully');
        multiSelect.clearSelection();
        fetch();
      }
    } catch (error) {
      toast.error('Failed to delete holidays');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const onYearChange = (value?: number) => {
    handleFilterChange('year', value);
  };

  const handleFilterChange = (key: keyof typeof filters, value: any) => {
    if (filters[key] !== value) {
      if (value === 'all') {
        setFilters({ ...filters });
      } else {
        setFilters({ ...filters, [key]: value });
      }
    }
  };


  const fetch = async () => {
    try {
      if (!hasPermission('holidays', 'search')) {
        return;
      }
      setLoading(true);
      const response = await search<IHoliday>('holidays', {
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

  const showActionColumn =
    hasPermission('holidays', 'update') ||
    hasPermission('holidays', 'delete') ||
    hasPermission('holidays', 'bulkDelete');

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Holidays</HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>
      <SEO title="Calendar | Bteam" description="Calendar page for Bteam" name="Bteam" type="webapp" />
      {multiSelect.selectedCount === 0 && (
        <div className="flex justify-end items-center gap-4 rounded-t-md px-4 h-16 bg-[#E3E5E7]">
          <DebouncedSearchInput
          className="w-full md:max-w-96"
          onSearch={(value) => handleFilterChange('search', value)}
          value={filters?.search}
          placeholder="Search..."
        />
        <div className="flex gap-4 w-full flex-col sm:flex-row">
          <YearPickerCustom
            className="lg:w-max w-full justify-between"
            initialState={filters?.year ?? new Date().getFullYear()}
            resetTrigger={() => onYearChange(undefined)}
            callback={(data) => onYearChange(data)}
          />
        </div>
          {hasPermission('holidays', 'create') && (
            <Button variant="primary" className="w-max" onClick={() => onDialogChange('add-edit-event', true)}>
              + Add Event
            </Button>
          )}
        </div>
      )}
      {multiSelect.selectedCount > 0 && hasPermission('holidays', 'bulkDelete') && (
        <div className="grid grid-cols-1 justify-items-end rounded-t-md h-16 px-4 py-3 bg-[#E3E5E7]">
          <Button variant="destructive" className="w-max text-sm" onClick={deleteSelectedItems}>
            Delete Selected Calendar ({multiSelect.selectedCount})
          </Button>
        </div>
      )}
      <Fragment>
        <div
          className={cn(
            'bg-white shadow-lg h-[calc(100dvh-180px)] sm:h-[calc(100dvh-233px)] md:h-[calc(100dvh-180px)] lg:h-[calc(100dvh-180px)] overflow-y-scroll overflow-x-scroll duration-500 transition-all no-scrollbar',
            expanded ? 'w-[calc(100dvw-304px)]' : 'w-[calc(100dvw-129px)]',
          )}
        >
          <table className="md:w-full w-max text-left">
            <thead className="text-[#a9abac] text-xs">
              <tr className="h-12 border-b">
                {hasPermission('holidays', 'bulkDelete') && (
                  <th className="pl-5 font-thin">
                    <MultiSelectCheckbox checked={multiSelect.isAllSelected} onCheckedChange={multiSelect.toggleAll} />
                  </th>
                )}
                <th className="pl-6 font-thin">On Date</th>
                <th className="p-2 font-thin">Day</th>
                <th className="p-2 font-thin">Reason</th>
                <th className="p-2 font-thin">Type</th>
                {showActionColumn && <th className="pr-6 p-2 font-thin text-end">Action</th>}
              </tr>
            </thead>
            <tbody className="">
              {loading ? (
                <tr>
                  <td colSpan={5}>
                    <div className="h-96 flex justify-center items-center">
                      <Loader />
                    </div>
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item.id} className=" hover:bg-[#F2F2F2]">
                    {hasPermission('holidays', 'bulkDelete') && (
                      <td className="pl-5 p-2">
                        <MultiSelectCheckbox
                          checked={multiSelect.isSelected(item)}
                          onCheckedChange={() => multiSelect.toggleItem(item)}
                        />
                      </td>
                    )}
                    <td className="p-2 pl-6 text-[#4a4949] text-xs">
                      <div className="flex gap-2">
                        <img className="w-4 h-4" src="/images/sidebar-inactive/Calendar.svg" />
                        <Typography variant="table"> {dateUtil(item?.date).format('MMM-dd-yyyy')}</Typography>
                      </div>
                    </td>

                    <td className="p-2">
                      <Typography variant="table" className="w-max">
                        {dateUtil(item.date).format('EEEE')}
                      </Typography>
                    </td>

                    <td className="p-2 w-3/12">
                      <Typography variant='table'>{item.reason}</Typography>
                    </td>

                    <td>
                      <div
                        className={cn('p-2 text-xs w-max px-4 py-2 rounded-3xl', {
                          'text-[#F35162] bg-[#fedde0]': item.type === 'holiday',
                          'text-[#007BFF] bg-[#d3e7fa]': item.type === 'earlyLeave',
                          'text-[#6C757D] bg-[#E9ECEF]': item.type === 'officeCelebration',
                        })}
                      >
                        {item.type}
                      </div>
                    </td>
                    {showActionColumn && (
                      <td className="p-3 pr-5 text-end">
                        <div className="flex justify-end gap-2">
                          {hasPermission('holidays', 'update') && (
                            <Button
                              size={'sm'}
                              variant={'outline'}
                              className="border-primary"
                              onClick={() => onDialogChange('add-edit-event', true, item)}
                            >
                              <Edit size={16} />
                            </Button>
                          )}
                          {hasPermission('holidays', 'delete') && (
                            <Button
                              size={'sm'}
                              variant={'outline'}
                              className="border-red-500 text-red-500"
                              onClick={() => onDialogChange('delete-event', true, { id: item?.id })}
                            >
                              <Trash size={16} />
                            </Button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              )}

              {items.length === 0 && (
                <tr>
                  <td align="center" colSpan={showActionColumn ? 5 : 4}>
                    <EntitiesNotFound name="Holidays" />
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
      {dialogs['add-edit-event'] && <AddEditEvent fetchAgain={fetch} dialogKey="add-edit-event" />}
      {dialogs['delete-event'] && <DeleteEvent fetchAgain={fetch} dialogKey="delete-event" />}
    </Fragment>
  );
};

export default AdminCalendar;
