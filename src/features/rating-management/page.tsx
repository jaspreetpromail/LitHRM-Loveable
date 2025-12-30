import DebouncedSearchInput from '@/components/common/debounced-input';
import FilterSelect from '@/components/common/filter-select';
import { Typography } from '@/components/common/typography';
import { Button } from '@/components/ui/button';
import { get, removeBulk, search } from '@/http/generic-api';
import {
  useDepartmentsStore,
  useDesignationOptionsStore,
  useDialogStore,
  useRatingManagementStore,
  useSidebarStore,
} from '@/stores';
import cn from '@/utils/cn';
import { useEffect, useState } from 'react';
import { Fragment } from 'react/jsx-runtime';
import EntitiesNotFound from '../shared/entities-not-found';
import Header, { HeaderPageTitle } from '../shared/header';
import Pagination from '../shared/pagination';
import AddRatings, { LoadingSkeleton } from './components/add-ratings';
import DeleteRatings from './components/delete-ratings';
import EditRatings from './components/edit-ratings';
import { Edit, Trash } from 'lucide-react';
import SEO from '@/components/common/seo';
import Loader from '@/components/common/loaders/loader';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import useMultiSelect from '@/hooks/useMultiSelect';
import toast from 'react-hot-toast';
import MultiSelectCheckbox from '@/components/common/multi-select-checkbox';
import { IDepartment } from '@/types/department';
import { IDesignation } from '@/types/designation';
import { ServerPageModel } from '@/http/contracts';
import { IRatings } from '@/types/rating-management';
import Container from '../layouts/container';
import { Table, TableBody, TableData, TableHead, TableHeader, TableRow } from '@/components/common/table';

const RatingManagement = () => {
  const { onDialogChange, dialogs } = useDialogStore();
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
  } = useRatingManagementStore();
  const multiSelect = useMultiSelect(items);

  const deleteSelectedItems = async () => {
    if (!multiSelect.selectedCount) {
      toast.error('No rating management selected');
      return;
    }
    const Ids = multiSelect.getSelectedKeys() as string[];

    try {
      if (!hasPermission('departmentRatingFactors', 'bulkDelete')) {
        return;
      }
      setLoading(true);
      const response = await removeBulk('departmentRatingFactors/bulk/delete', { ids: Ids });

      if (response) {
        toast.success('Selected rating management deleted successfully');
        multiSelect.clearSelection();
        fetch();
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  const { entities: department, setEntities: setDepartment } = useDepartmentsStore();
  const { entities: designation, setEntities: setDesignation } = useDesignationOptionsStore();
  const [loading, setLoading] = useState<boolean>(false);
  const { hasPermission } = useUserPermissionsStore();

  const departmentOptions = [
    ...(department?.map((item) => ({ value: item.name, label: item?.name })) || []),
    { value: 'all', label: 'All' },
  ];
  const designationOptions = [...(designation?.map((item) => ({ value: item.id, label: item?.name })) || [])];

  const fetchDesignation = async (id: string) => {
    try {
      if (!hasPermission('designations', 'get')) {
        return;
      }
      setLoading(true);
      const response = await get<ServerPageModel<IDesignation>>('designations', {
        serverPageInput: {
          serverPaging: false,
          query: { departmentId: id },
        },
      });
      if (response) {
        setDesignation(response);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  const onDepSelectChange = (value: string) => {
    handleFilterChange('departmentName', value);

    const selectedDep = department?.filter((item) => item?.name === value);

    fetchDesignation(selectedDep[0]?.id);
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

  const addRatings = () => {
    onDialogChange('addRatings', true);
  };

  const deleteRatings = (id: string) => {
    onDialogChange('deleteRatings', true, id);
  };

  const editRatings = (item: IRatings) => {
    onDialogChange('editRatings', true, item);
  };

  const fetch = async () => {
    try {
      if (!hasPermission('departmentRatingFactors', 'search')) {
        return;
      }
      setLoading(true);
      const response = await search<IRatings>('departmentRatingFactors', {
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
      setLoading(false);
    }
  };

  const fetchDepartment = async () => {
    try {
      if (!hasPermission('departments', 'search')) {
        return;
      }
      setLoading(true);
      const response = await search<IDepartment>('departments', {
        serverPaging: false,
        query: { ...filters },
      });
      if (response) {
        setDepartment(response);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartment();
  }, []);

  useEffect(() => {
    fetch();
  }, [pageNo, pageSize, filters]);

  useEffect(() => {
    return () => {
      setFilters({});
    };
  }, []);

  const showActionColumn =
    hasPermission('departmentRatingFactors', 'update') || hasPermission('departmentRatingFactors', 'delete');

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Rating Management </HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>
      <SEO title="Management | Bteam" description="Management page for Bteam" name="Bteam" type="webapp" />
      <Container pagination={true}>
        {multiSelect.selectedCount === 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-4 2xl:grid-cols-4 justify-items-center gap-4 rounded-t-md px-4 py-3 bg-[#E3E5E7]">
            <DebouncedSearchInput
              className="w-full"
              onSearch={(value) => handleFilterChange('search', value)}
              value={filters?.search}
              placeholder="Search..."
            />
            <FilterSelect
              className="w-full"
              placeholder="Filter By Department"
              options={departmentOptions}
              onChange={(value) => onDepSelectChange(value)}
            />
            {loading ? (
              <LoadingSkeleton />
            ) : (
              <FilterSelect
                className="w-full"
                disabled={!filters['departmentName'] || filters['departmentName'] === 'all'}
                placeholder="Filter By Designation"
                options={designationOptions}
                onChange={(value) => handleFilterChange('designationId', value)}
              />
            )}

            <div className="flex justify-end w-full col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-1 items-end">
              {hasPermission('departmentRatingFactors', 'create') && (
                <Button variant="primary" className="w-max" onClick={() => addRatings()}>
                  + Add Ratings
                </Button>
              )}
            </div>
          </div>
        )}
        {multiSelect.selectedCount > 0 && hasPermission('departmentRatingFactors', 'bulkDelete') && (
          <div className="grid grid-cols-1 justify-items-end rounded-t-md h-16 px-4 py-3 bg-[#E3E5E7]">
            <Button variant="destructive" className="w-max text-sm" onClick={deleteSelectedItems}>
              Delete Selected Rating Management ({multiSelect.selectedCount})
            </Button>
          </div>
        )}

        <div className="no-scrollbar h-full w-full overflow-x-auto overflow-y-hidden rounded-b-xl">
          <Table className={cn('w-full hxl:w-full', loading && 'w-full', items?.length <= 0 && 'w-full')}>
            <TableHead>
              <TableRow className="text-xs border-b h-12">
                {hasPermission('departmentRatingFactors', 'bulkDelete') && (
                  <TableHeader className="pl-8 min-w-32 sticky left-0 bg-white">
                    <MultiSelectCheckbox checked={multiSelect.isAllSelected} onCheckedChange={multiSelect.toggleAll} />
                  </TableHeader>
                )}
                <TableHeader 
                className={cn('min-w-32', !hasPermission('departmentRatingFactors', 'bulkDelete') && 'pl-8')}
                >Factors</TableHeader>
                <TableHeader className="min-w-32">Values</TableHeader>
                <TableHeader className="min-w-32">Department</TableHeader>
                <TableHeader className="min-w-32">Designation</TableHeader>
                {showActionColumn && <TableHeader className="min-w-32 sticky right-0 text-end pr-8 bg-white">Actions</TableHeader>}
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
                      {hasPermission('departmentRatingFactors', 'bulkDelete') && (
                        <TableData className="pl-8 text-[#4A4949] text-xs capitalize sticky left-0 bg-white group-hover:bg-[#F2F2F2]">
                          <MultiSelectCheckbox
                            checked={multiSelect.isSelected(item)}
                            onCheckedChange={() => multiSelect.toggleItem(item)}
                          />
                        </TableData>
                      )}
                      <TableData 
                      className={cn('text-[#4A4949] text-xs', !hasPermission('departmentRatingFactors', 'bulkDelete') && 'pl-8')}
                      >
                        {item?.ratingFactor?.factor?.name || 'N/A'}
                      </TableData>
                      <TableData className="text-[#4A4949] text-xs">
                        {item?.ratingFactor?.ratingValues?.map((item: any) => (
                          <span key={item?.id} className="text-table text-xs flex gap-1">
                            {item?.ratingName || 'N/A'}
                          </span>
                        ))}
                      </TableData>

                      <TableData className="text-[#4A4949] text-xs">
                        {item?.designation?.department?.name || 'N/A'}
                      </TableData>
                      <TableData className="text-[#4A4949] text-xs">
                        {item?.designation?.name || 'N/A'}
                      </TableData>

                      {showActionColumn && (
                        <TableData className="p-2 sticky right-0 bg-white group-hover:bg-[#F2F2F2]">
                          <div className="flex gap-2 pr-5 justify-end">
                            {hasPermission('departmentRatingFactors', 'update') && (
                              <Button
                                size={'sm'}
                                variant={'outline'}
                                onClick={() => editRatings(item)}
                                className="border-primary"
                              >
                                <Edit size={16} />
                              </Button>
                            )}
                            {hasPermission('departmentRatingFactors', 'delete') && (
                              <Button
                                size={'sm'}
                                variant={'outline'}
                                className="border-red-500 text-red-500"
                                onClick={() => deleteRatings(item.id)}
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
                    <EntitiesNotFound name="Ratings" />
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
      {dialogs['addRatings'] && <AddRatings fetchAgain={fetch} dialogKey="addRatings" />}
      {dialogs['deleteRatings'] && <DeleteRatings fetchAgain={fetch} dialogKey="deleteRatings" />}
      {dialogs['editRatings'] && <EditRatings fetchAgain={fetch} dialogKey="editRatings" />}
    </Fragment>
  );
};
export default RatingManagement;
