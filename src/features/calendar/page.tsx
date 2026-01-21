import DebouncedSearchInput from '@/components/common/debounced-input';
import Loader from '@/components/common/loaders/loader';
import MultiSelectCheckbox from '@/components/common/multi-select-checkbox';
import SEO from '@/components/common/seo';
import { Table, TableBody, TableData, TableHead, TableHeader, TableRow } from '@/components/common/table';
import { Typography } from '@/components/common/typography';
import YearsPickerCustom from '@/components/common/year-picker-custom/years';
import { Button } from '@/components/ui/button';
import EntitiesNotFound from '@/features/shared/entities-not-found';
import Header, { HeaderPageTitle } from '@/features/shared/header';
import Pagination from '@/features/shared/pagination';
import useMultiSelect from '@/hooks/useMultiSelect';
import { removeBulk, search } from '@/http/generic-api';
import { useDialogStore, useHolidaysStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { IHoliday } from '@/types/calender';
import cn from '@/utils/cn';
import { dateUtil } from '@/utils/date';
import { Edit, Trash } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Fragment } from 'react/jsx-runtime';
import Container from '../layouts/container';
import AddEditEvent from './components/add-edit-event';
import DeleteEvent from './components/delete-event';

const Calendar = () => {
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
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  const onYearChange = (value?: number) => {
    setFilters({ ...filters, 'year': value === undefined ? '' : value });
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
        query: { ...filters, year: filters.year ?? new Date().getFullYear() },
      });
      if (response) {
        setEntities(response);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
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
      <Container pagination={true}>
        {multiSelect.selectedCount === 0 && (

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 justify-items-center  gap-4 rounded-t-md px-4 py-3 bg-[#E3E5E7]">
            <DebouncedSearchInput
              className="w-full md:max-w-96"
              onSearch={(value) => handleFilterChange('search', value)}
              value={filters?.search}
              placeholder="Search..."
            />
            <YearsPickerCustom
              className=" w-full justify-between"
              initialState={filters?.year ?? new Date().getFullYear()}
              resetTrigger={() => onYearChange(undefined)}
              callback={(data) => onYearChange(data)}
            />
            <div className="flex justify-end w-full col-span-1 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-2 items-center ">
              {hasPermission('holidays', 'create') && (
                <Button variant="primary" className="w-max" onClick={() => onDialogChange('add-edit-event', true)}>
                  + Add Event
                </Button>
              )}
            </div>
          </div>
        )}
        {multiSelect.selectedCount > 0 && hasPermission('holidays', 'bulkDelete') && (
          <div className="grid grid-cols-1 justify-items-end rounded-t-md h-16 px-4 py-3 bg-[#E3E5E7]">
            <Button variant="destructive" className="w-max text-sm" onClick={deleteSelectedItems}>
              Delete Selected Calendar ({multiSelect.selectedCount})
            </Button>
          </div>
        )}

        <div className="no-scrollbar h-full w-full overflow-auto rounded-b-xl">
          <Table className={cn('w-full hxl:w-full', loading && 'w-full', items?.length <= 0 && 'w-full')}>
            <TableHead>
              <TableRow className="text-xs border-b h-12">
                {hasPermission('holidays', 'bulkDelete') && (
                  <TableHeader className="pl-8 min-w-20 sticky left-0 bg-white">
                    <MultiSelectCheckbox checked={multiSelect.isAllSelected} onCheckedChange={multiSelect.toggleAll} />
                  </TableHeader>
                )}
                <TableHeader
                  className={cn('min-w-40', !hasPermission('holidays', 'bulkDelete') && 'pl-8')}
                >On Date</TableHeader>
                <TableHeader className="min-w-40 pl-8">Day</TableHeader>
                <TableHeader className="min-w-40 pl-10">Reason</TableHeader>
                <TableHeader className="min-w-40 pl-16">Type</TableHeader>
                {showActionColumn && <TableHeader className="min-w-20 text-end pr-8 sticky right-0 bg-white">
                  Action
                </TableHeader>}
              </TableRow>
            </TableHead>

            <TableBody>
              {loading ? (
                <TableRow>
                  <TableData colSpan={6}>
                    <div className="h-96 flex justify-center items-center">
                      <Loader />
                    </div>
                  </TableData>
                </TableRow>
              ) : (
                items?.map((item) => {
                  return (
                    <TableRow key={item.id} className="hover:bg-[#F2F2F2] group">
                      {hasPermission('holidays', 'bulkDelete') && (
                        <TableData className="pl-8 text-[#4A4949] text-xs capitalize sticky left-0 bg-white group-hover:bg-[#f2f2f2]">
                          <MultiSelectCheckbox
                            checked={multiSelect.isSelected(item)}
                            onCheckedChange={() => multiSelect.toggleItem(item)}
                          />
                        </TableData>
                      )}
                      <TableData 
                      className={cn('text-[#4A4949] text-xs', !hasPermission('holidays', 'bulkDelete') && 'pl-8')}

                      >
                        <div className='flex gap-2'>
                          <img className="w-4 h-4" src="/images/sidebar-inactive/Calendar.svg" />
                          <Typography variant="table"> {dateUtil(item?.date).format('MMM-dd-yyyy')}</Typography>
                        </div>
                      </TableData>
                      <TableData className="text-[#4A4949] text-xs pl-8">
                        {dateUtil(item.date).format('EEEE')}
                      </TableData>
                      <TableData className="text-[#4A4949] text-xs pl-10">{item.reason}</TableData>

                      <TableData className="text-[#4A4949] text-xs pl-16">
                        <div
                          className={cn('p-2 text-xs w-max px-4 py-2 rounded-3xl', {
                            'text-[#F35162] bg-[#fedde0]': item.type === 'holiday',
                            'text-[#007BFF] bg-[#d3e7fa]': item.type === 'earlyLeave',
                            'text-[#6C757D] bg-[#E9ECEF]': item.type === 'officeCelebration',
                          })}
                        >
                          {item.type}
                        </div>
                      </TableData>
                      {/* Actions */}
                      {showActionColumn && (
                        <TableData className="p-2 sticky right-0 bg-white group-hover:bg-[#f2f2f2]">
                          <div className="flex justify-end pr-5 gap-2">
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
                        </TableData>
                      )}
                    </TableRow>
                  );
                })
              )}

              {items.length === 0 && !loading && (
                <TableRow>
                  <TableData colSpan={6}>
                    <EntitiesNotFound name="Holidays" />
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
      {dialogs['add-edit-event'] && <AddEditEvent fetchAgain={fetch} dialogKey="add-edit-event" />}
      {dialogs['delete-event'] && <DeleteEvent fetchAgain={fetch} dialogKey="delete-event" />}
    </Fragment>
  );
};

export default Calendar;