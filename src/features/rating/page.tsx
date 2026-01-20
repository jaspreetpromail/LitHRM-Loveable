import AppAvatar from '@/components/common/app-avatar';
import DebouncedSearchInput from '@/components/common/debounced-input';
import Loader from '@/components/common/loaders/loader';
import MonthPicker from '@/components/common/month-picker';
import MultiSelectCheckbox from '@/components/common/multi-select-checkbox';
import SEO from '@/components/common/seo';
import { Table, TableBody, TableData, TableHead, TableHeader, TableRow } from '@/components/common/table';
import { Typography } from '@/components/common/typography';
import YearPickerCustom from '@/components/common/year-picker-custom';
import { Button } from '@/components/ui/button';
import EntitiesNotFound from '@/features/shared/entities-not-found';
import Header, { HeaderPageTitle } from '@/features/shared/header';
import Pagination from '@/features/shared/pagination';
import useMultiSelect from '@/hooks/useMultiSelect';
import { removeBulk, search } from '@/http/generic-api';
import { useDialogStore, useMyRatingStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { IRMyRating } from '@/types/my-rating';
import cn from '@/utils/cn';
import { Trash } from 'lucide-react';
import { Fragment, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import Container from '../layouts/container';
import AddEmployeeRating from './components/add-employee-rating';
import DeleteRating from './components/delete-rating';
import RatingDetail from './components/rating-detail';
import YearsPickerCustom from '@/components/common/year-picker-custom/years';

const Rating = () => {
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
  } = useMyRatingStore();

  const multiSelect = useMultiSelect(items);
  const [loading, setLoading] = useState<boolean>(false);

  const deleteSelectedItems = async () => {
    if (!multiSelect.selectedCount) {
      toast.error('No rating selected');
      return;
    }
    const Ids = multiSelect.getSelectedKeys() as string[];

    try {
      if (!hasPermission('assignedRatings', 'bulkDelete')) {
        return;
      }
      setLoading(true);
      const response = await removeBulk('assignedRatings/bulk/delete', { ids: Ids });

      if (response) {
        toast.success('Selected rating deleted successfully');
        multiSelect.clearSelection();
        fetch();
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  const onSelectChange = (value?: string) => {
    handleFilterChange('month', value);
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

  const addEmployeeRating = () => {
    onDialogChange('addEmployeeRating', true);
  };

  const getMonthName = (monthIndex: number): string => {
    const date = new Date();
    date.setDate(1);
    date.setMonth(monthIndex);
    return date.toLocaleString('en-US', { month: 'long' }).toLowerCase();
  };

  const fetch = async () => {
    try {
      if (!hasPermission('assignedRatings', 'search')) {
        return;
      }
      setRequestLoading(true);
      const response = await search<IRMyRating>('assignedRatings', {
        pageNo,
        pageSize,
        query: {
          ...filters,
          month: filters?.month ?? getMonthName(new Date().getMonth() - 1),
          year: filters?.year ?? new Date().getFullYear() - 1,
        },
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

  const deleteRating = (id: any) => {
    onDialogChange('deleteRating', true, id);
  };

  useEffect(() => {
    fetch();
  }, [pageNo, pageSize, filters]);

  useEffect(() => {
    return () => {
      setFilters({});
    };
  }, []);

  const hasAnyActionPermission = hasPermission('assignedRatings', 'delete');

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Ratings</HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>
      <SEO title="Rating | Bteam" description="Rating page for Bteam" name="Bteam" type="webapp" />
      <Container pagination={true}>
        {multiSelect.selectedCount === 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-5 justify-items-center  gap-4 rounded-t-md px-4 py-3 bg-[#E3E5E7]">
            <DebouncedSearchInput
              className="w-full"
              onSearch={(value) => handleFilterChange('search', value)}
              value={filters?.search}
              placeholder="Search..."
            />
            <MonthPicker
              className="w-full justify-between"
              initialState={filters?.month ?? new Date().getMonth() - 1}
              resetTrigger={() => onSelectChange('')}
              onSelect={(data) => onSelectChange(data)}
            />
            <YearPickerCustom
              className="w-full justify-between"
              initialState={filters?.year ?? new Date().getFullYear() - 1}
              resetTrigger={() => onYearChange(undefined)}
              callback={(data) => onYearChange(data)}
            />

            <div className="flex justify-end w-full col-span-1 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-2 items-center ">
              {hasPermission('assignedRatings', 'create') && (
                <Button variant="primary" className="w-max gap-2" onClick={addEmployeeRating}>
                  + Rate Employee
                </Button>
              )}
            </div>
          </div>
        )}
        {multiSelect.selectedCount > 0 && hasPermission('assignedRatings', 'bulkDelete') && (
          <div className="grid grid-cols-1 justify-items-end rounded-t-md h-16 px-4 py-3 bg-[#E3E5E7]">
            <Button variant="destructive" className="w-max text-sm" onClick={deleteSelectedItems}>
              Delete Selected Rating ({multiSelect.selectedCount})
            </Button>
          </div>
        )}

        <div className="no-scrollbar h-full w-full overflow-auto rounded-b-xl">
          <Table className={cn('w-full hxl:w-full', loading && 'w-full', items?.length <= 0 && 'w-full')}>
            <TableHead>
              <TableRow className="text-xs border-b h-12">
                {hasPermission('assignedRatings', 'bulkDelete') && (
                  <TableHeader className="pl-8 min-w-14 sticky left-0 bg-white">
                    <MultiSelectCheckbox checked={multiSelect.isAllSelected} onCheckedChange={multiSelect.toggleAll} />
                  </TableHeader>
                )}
                <TableHeader
                  className={cn('min-w-32', !hasPermission('assignedRatings', 'bulkDelete') && 'pl-8')}
                >Employee</TableHeader>
                <TableHeader className="min-w-32">Designation</TableHeader>
                <TableHeader className="min-w-32">Current Rating</TableHeader>
                <TableHeader className="min-w-32">Comments</TableHeader>
                {hasAnyActionPermission && <TableHeader className="min-w-20 text-end pr-8 sticky right-0 bg-white">Action</TableHeader>}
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
                    <TableRow
                      key={item.id}
                      className="hover:bg-[#F2F2F2] group"
                      onClick={() => onDialogChange('e-rating-details', true, item?.id)}
                    >
                      {hasPermission('assignedRatings', 'bulkDelete') && (
                        <TableData className="pl-8 text-[#4A4949] text-xs sticky left-0 bg-white group-hover:bg-[#f2f2f2]">
                          <MultiSelectCheckbox
                            checked={multiSelect.isSelected(item)}
                            onCheckedChange={() => multiSelect.toggleItem(item)}
                          />
                        </TableData>
                      )}
                      <TableData
                        className={cn('text-[#4A4949] text-xs', !hasPermission('assignedRatings', 'bulkDelete') && 'pl-8')}
                      >
                        <div className="flex gap-3 items-center">
                          <AppAvatar src={item?.ratingTo?.imgUrl} name={item?.ratingTo?.fullName} />
                          <div className="flex flex-col w-max">
                            <Typography variant="small" className="font-bold">
                              {item?.ratingTo?.employeeId || '--'}
                            </Typography>
                            <Typography variant="table">{item?.ratingTo?.fullName || '--'}</Typography>
                          </div>
                        </div>
                      </TableData>

                      <TableData className="text-[#4A4949] text-xs">{item?.designation?.name || '--'}</TableData>

                      <TableData className="text-[#4A4949] space-y-1 text-xs">
                        <div className="flex gap-3">
                          <img src="/images/ic_star.svg" alt="star" className="pt-2" />
                          <Typography variant="small" className="font-semibold pt-3">
                            {item?.averageRating ? item.averageRating.toFixed(1) : '--'}
                          </Typography>
                        </div>
                        <div className="flex gap-4">
                          <img className="w-4 h-4 ml-1" src="/images/sidebar-inactive/Calendar.svg" />
                          <Typography variant="table">
                            {item.month}, {item.year}
                          </Typography>
                        </div>
                      </TableData>

                      <TableData className="text-[#4A4949] text-xs max-w-60 break-words">
                        {item?.comment ? item.comment : '--'}
                      </TableData>

                      {hasAnyActionPermission && (
                        <TableData className="text-[#4A4949] text-xs p-2 text-end sticky right-0 bg-white group-hover:bg-[#f2f2f2]">
                          <div className="pr-5">
                            {hasPermission('assignedRatings', 'delete') && (
                              <Button
                                size={'sm'}
                                variant={'outline'}
                                className="border-red-500 text-red-500"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  deleteRating(item?.id);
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
                  <TableData colSpan={6}>
                    <EntitiesNotFound name="rating" />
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
      {dialogs['addEmployeeRating'] && <AddEmployeeRating dialogKey="addEmployeeRating" refetch={fetch} />}
      {dialogs['deleteRating'] && <DeleteRating refetch={fetch} dialogKey="deleteRating" />}
      {dialogs['e-rating-details'] && <RatingDetail dialogKey="e-rating-details" />}
    </Fragment>
  );
};

export default Rating;
