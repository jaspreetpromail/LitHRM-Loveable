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
import { IDepartment, IRatings } from '@/types/leaves';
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

const RatingManagement = () => {
  const { onDialogChange, dialogs } = useDialogStore();
  const { expanded } = useSidebarStore();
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
      toast.error('Failed to delete rating management');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  // const deleteSelectedItems = () => {
  //   if (!multiSelect.selectedCount) {
  //     toast.error('No Item selected');
  //     return;
  //   }

  //   const Ids = multiSelect.getSelectedData().map((item) => item.id);
  //   multiSelect.clearSelection();
  // };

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
      const response = await get<any>('designations', {
        serverPageInput: {
          serverPaging: false,
          query: { departmentId: id },
        },
      });
      if (response) {
        setDesignation(response);
      }
    } catch (error) {
      console.error('Error', error);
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

  const deleteRatings = (item: IRatings) => {
    onDialogChange('deleteRatings', true, item);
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
      console.log(error);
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
      console.error('Error', error);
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
      <Fragment>
        <div
          className={cn(
            'bg-white shadow-lg h-[calc(100dvh-350px)] sm:h-[calc(100dvh-233px)] md:h-[calc(100dvh-233px)] lg:h-[calc(100dvh-182px)] overflow-y-scroll overflow-x-scroll duration-500 transition-all no-scrollbar',
            expanded ? 'w-[calc(100dvw-304px)]' : 'w-[calc(100dvw-129px)]',
          )}
        >
          <table className="md:w-full w-max text-left">
            <thead className="text-basic text-xs">
              <tr className="h-12 border-b">
                {hasPermission('departmentRatingFactors', 'bulkDelete') && (
                  <th className="pl-5 font-thin">
                    <MultiSelectCheckbox checked={multiSelect.isAllSelected} onCheckedChange={multiSelect.toggleAll} />
                  </th>
                )}
                <th className="pl-10 font-thin">Factors</th>
                <th className="p-3 font-thin">Values</th>
                <th className="p-3 font-thin">Department</th>
                <th className="p-3 font-thin">Designation</th>
                {showActionColumn && <th className="font-thin text-end pr-10">Action</th>}
              </tr>
            </thead>
            <tbody className="w-max">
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
                  <tr key={item.id} className="hover:bg-[#F2F2F2]">
                    {hasPermission('departmentRatingFactors', 'bulkDelete') && (
                      <td className="pl-5 p-2">
                        <MultiSelectCheckbox
                          checked={multiSelect.isSelected(item)}
                          onCheckedChange={() => multiSelect.toggleItem(item)}
                        />
                      </td>
                    )}
                    {
                      <>
                        <td className="pl-10 p-3">
                          <Typography variant="table" className="w-1/2">
                            {item?.ratingFactor?.factor?.name || 'N/A'}
                          </Typography>
                        </td>
                        <td className="px-3 py-2 w-32">
                          {item?.ratingFactor?.ratingValues?.map((item: any) => (
                            <span key={item?.id} className="text-table text-xs flex gap-1">
                              {item?.ratingName || 'N/A'}
                            </span>
                          ))}
                        </td>
                      </>
                    }
                    <td className="px-3">
                      <Typography variant="table">{item?.designation?.department?.name || 'N/A'}</Typography>
                    </td>
                    <td className="pl-3 p-3">
                      <Typography variant="table">{item?.designation?.name || 'N/A'}</Typography>
                    </td>
                    {showActionColumn && (
                      <td className="pr-8 p-2">
                        <div className="flex gap-2 justify-end">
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
                      </td>
                    )}
                  </tr>
                ))
              )}

              {items?.length === 0 && (
                <tr>
                  <td align="center" colSpan={5}>
                    <EntitiesNotFound name="Ratings" />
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
      {dialogs['addRatings'] && <AddRatings fetchAgain={fetch} dialogKey="addRatings" />}
      {dialogs['deleteRatings'] && <DeleteRatings fetchAgain={fetch} dialogKey="deleteRatings" />}
      {dialogs['editRatings'] && <EditRatings fetchAgain={fetch} dialogKey="editRatings" />}
    </Fragment>
  );
};
export default RatingManagement;
