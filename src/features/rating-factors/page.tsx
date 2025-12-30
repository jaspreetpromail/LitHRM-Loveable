import DebouncedSearchInput from '@/components/common/debounced-input';
import Loader from '@/components/common/loaders/loader';
import MultiSelectCheckbox from '@/components/common/multi-select-checkbox';
import SEO from '@/components/common/seo';
import { Button } from '@/components/ui/button';
import useMultiSelect from '@/hooks/useMultiSelect';
import { removeBulk, search } from '@/http/generic-api';
import { useDialogStore, useFactorStore, useSidebarStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import cn from '@/utils/cn';
import { Edit, Trash } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Fragment } from 'react/jsx-runtime';
import EntitiesNotFound from '../shared/entities-not-found';
import Header, { HeaderPageTitle } from '../shared/header';
import Pagination from '../shared/pagination';
import AddFactor from './components/add-factor';
import DeleteFactor from './components/delete-factor';
import EditFactor from './components/edit-factor';
import { IRatingFactor } from '@/types/rating-factor';
import Container from '../layouts/container';
import { Table, TableBody, TableData, TableHead, TableHeader, TableRow } from '@/components/common/table';

const RatingFactors = () => {
  const { onDialogChange, dialogs } = useDialogStore();
  const { expanded } = useSidebarStore();
  const [loading, setLoading] = useState<boolean>(false);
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
  } = useFactorStore();
  const multiSelect = useMultiSelect(items);

  const deleteSelectedItems = async () => {
    if (!multiSelect.selectedCount) {
      toast.error('No rating factor selected');
      return;
    }
    const Ids = multiSelect.getSelectedKeys() as string[];

    try {
      if (!hasPermission('ratingFactors', 'bulkDelete')) {
        return;
      }
      setLoading(true);
      const response = await removeBulk('ratingFactors/bulk/delete', { ids: Ids });

      if (response) {
        toast.success('Selected rating factor deleted successfully');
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

  const fetch = async () => {
    try {
      if (!hasPermission('ratingFactors', 'search')) {
        return;
      }
      setLoading(true);
      const response = await search<IRatingFactor>('ratingFactors', {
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

  const deleteFactor = (id: string) => {
    onDialogChange('deleteFactor', true, id);
  };

  const addFactor = () => {
    onDialogChange('addFactor', true);
  };

  const editFactor = (data: IRatingFactor) => {
    onDialogChange('editFactor', true, data);
  };

  useEffect(() => {
    fetch();
  }, [pageNo, pageSize, filters]);

  useEffect(() => {
    return () => setFilters({});
  }, []);

  const showActionColumn = hasPermission('ratingFactors', 'update') || hasPermission('ratingFactors', 'delete');

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Rating Factors</HeaderPageTitle>

        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>
      <SEO title="Rating Factors | Bteam" description="Rating Factors page for Bteam" name="Bteam" type="webapp" />
      <Container pagination={true}>
        {multiSelect.selectedCount === 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 justify-items-center  gap-4 rounded-t-md px-4 py-3 bg-[#E3E5E7]">
            <DebouncedSearchInput
              className="w-full"
              onSearch={(value) => handleFilterChange('search', value)}
              value={filters?.search}
              placeholder="Search..."
            />
            <div className="flex justify-end w-full col-span-1 sm:col-span-2 md:col-span-1 lg:col-span-2 xl:col-span-3 items-center ">
              {hasPermission('ratingFactors', 'create') && (
                <Button variant="primary" className="w-max" onClick={addFactor}>
                  + Add Factor
                </Button>
              )}
            </div>
          </div>
        )}
        {multiSelect.selectedCount > 0 && hasPermission('ratingFactors', 'bulkDelete') && (
          <div className="grid grid-cols-1 justify-items-end rounded-t-md h-16 px-4 py-3 bg-[#E3E5E7]">
            <Button variant="destructive" className="w-max text-sm" onClick={deleteSelectedItems}>
              Delete Selected Rating Factors ({multiSelect.selectedCount})
            </Button>
          </div>
        )}

        <div className="no-scrollbar h-full w-full overflow-x-auto overflow-y-hidden rounded-b-xl">
          <Table className={cn('w-full hxl:w-full', loading && 'w-full', items?.length <= 0 && 'w-full')}>
            <TableHead>
              <TableRow className="text-xs border-b h-12">
                {hasPermission('ratingFactors', 'bulkDelete') && (
                  <TableHeader className="pl-8 min-w-32 sticky left-0 bg-white">
                    <MultiSelectCheckbox checked={multiSelect.isAllSelected} onCheckedChange={multiSelect.toggleAll} />
                  </TableHeader>
                )}
                <TableHeader 
                className={cn('min-w-32', !hasPermission('ratingFactors', 'bulkDelete') && 'pl-8')}
                >
                  Factors
                </TableHeader>
                {showActionColumn && <TableHeader className="min-w-32 sticky right-0 text-end pr-8 bg-white">Actions</TableHeader>}
              </TableRow>
            </TableHead>

            <TableBody>
              {loading ? (
                <TableRow>
                  <TableData colSpan={15}>
                    <div className="h-96 flex justify-center items-center">
                      <Loader />
                    </div>
                  </TableData>
                </TableRow>
              ) : (
                items?.map((item) => {
                  return (
                    <TableRow key={item.id} className="hover:bg-[#F2F2F2] group">
                      {hasPermission('ratingFactors', 'bulkDelete') && (
                        <TableData className="pl-8 text-[#4A4949] text-xs capitalize sticky left-0 bg-white group-hover:bg-[#F2F2F2]">
                          <MultiSelectCheckbox
                            checked={multiSelect.isSelected(item)}
                            onCheckedChange={() => multiSelect.toggleItem(item)}
                          />
                        </TableData>
                      )}
                      <TableData 
                      className={cn('text-[#4A4949] text-xs', !hasPermission('ratingFactors', 'bulkDelete') && 'pl-8')}
                      >{item?.name}</TableData>

                      {/* Actions */}
                      {showActionColumn && (
                        <TableData className="p-2 sticky right-0 bg-white group-hover:bg-[#F2F2F2]">
                          <div className="flex gap-2 justify-end">
                            {hasPermission('ratingFactors', 'update') && (
                              <Button
                                size={'sm'}
                                variant={'outline'}
                                onClick={() => editFactor(item)}
                                className="border-primary"
                              >
                                <Edit size={16} />
                              </Button>
                            )}
                            {hasPermission('ratingFactors', 'delete') && (
                              <Button
                                size={'sm'}
                                variant={'outline'}
                                className="border-red-500 text-red-500"
                                onClick={() => deleteFactor(item.id)}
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
                  <TableData colSpan={17}>
                    <EntitiesNotFound name="Plans" />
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
      {dialogs['deleteFactor'] && <DeleteFactor fetchAgain={fetch} dialogKey="deleteFactor" />}
      {dialogs['editFactor'] && <EditFactor fetchAgain={fetch} dialogKey="editFactor" />}
      {dialogs['addFactor'] && <AddFactor fetchAgian={fetch} dialogKey="addFactor" />}
    </Fragment>
  );
};
export default RatingFactors;
