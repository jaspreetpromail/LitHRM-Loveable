import { Fragment } from 'react/jsx-runtime';
import Header, { HeaderPageTitle } from '../shared/header';
import DebouncedSearchInput from '@/components/common/debounced-input';
import { Button } from '@/components/ui/button';
import Pagination from '../shared/pagination';
import { useDialogStore, useSidebarStore, useValuesStore } from '@/stores';
import { removeBulk, search } from '@/http/generic-api';
import { useEffect, useState } from 'react';
import cn from '@/utils/cn';
import AddValue from './components/add-value';
import EditValue from './components/edit-value';
import DeleteValue from './components/delete-value';
import EntitiesNotFound from '../shared/entities-not-found';
import { Edit, Trash } from 'lucide-react';
import SEO from '@/components/common/seo';
import Loader from '@/components/common/loaders/loader';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import useMultiSelect from '@/hooks/useMultiSelect';
import toast from 'react-hot-toast';
import MultiSelectCheckbox from '@/components/common/multi-select-checkbox';
import { IValue } from '@/types/value';
import Container from '../layouts/container';
import { Table, TableBody, TableData, TableHead, TableHeader, TableRow } from '@/components/common/table';

const Values = () => {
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
  } = useValuesStore();
  const multiSelect = useMultiSelect(items);

  const deleteSelectedItems = async () => {
    if (!multiSelect.selectedCount) {
      toast.error('No values selected');
      return;
    }
    const Ids = multiSelect.getSelectedKeys() as string[];

    try {
      if (!hasPermission('ratingValues', 'bulkDelete')) {
        return;
      }
      setLoading(true);
      const response = await removeBulk('ratingValues/bulk/delete', { ids: Ids });

      if (response) {
        toast.success('Selected values deleted successfully');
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
      if (!hasPermission('ratingValues', 'search')) {
        return;
      }
      setLoading(true);
      const response = await search<IValue>('ratingValues', {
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

  const deleteValue = (id: number) => {
    onDialogChange('deleteValue', true, id);
  };

  const addValue = () => {
    onDialogChange('addValue', true);
  };

  const editValue = (item: IValue) => {
    onDialogChange('editValue', true, item);
  };

  useEffect(() => {
    fetch();
  }, [pageNo, pageSize, filters]);

  useEffect(() => {
    return () => setFilters({});
  }, []);

  const showActionColumn = hasPermission('ratingValues', 'update') || hasPermission('ratingValues', 'delete');

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Values</HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>
      <SEO title="Values | Bteam" description="Values page for Bteam" name="Bteam" type="webapp" />
      <Container pagination={true}>
        {multiSelect.selectedCount === 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 justify-items-center  gap-4 rounded-t-md px-4 py-3 bg-[#E3E5E7]">
            <DebouncedSearchInput
              className="w-full"
              onSearch={(value) => handleFilterChange('name', value)}
              value={filters?.name}
              placeholder="Search..."
            />
            <div className="flex justify-end w-full col-span-1 sm:col-span-2 md:col-span-1 lg:col-span-2 xl:col-span-3 items-center ">
              {hasPermission('ratingValues', 'create') && (
                <Button variant="primary" className="w-max" onClick={addValue}>
                  + Add Value
                </Button>
              )}
            </div>
          </div>
        )}
        {multiSelect.selectedCount > 0 && hasPermission('ratingValues', 'bulkDelete') && (
          <div className="grid grid-cols-1 justify-items-end rounded-t-md h-16 px-4 py-3 bg-[#E3E5E7]">
            <Button variant="destructive" className="w-max text-sm" onClick={deleteSelectedItems}>
              Delete Selected Values ({multiSelect.selectedCount})
            </Button>
          </div>
        )}

        <div className="no-scrollbar h-full w-full overflow-x-auto overflow-y-hidden rounded-b-xl">
          <Table className={cn('w-full hxl:w-full', loading && 'w-full', items?.length <= 0 && 'w-full')}>
            <TableHead>
              <TableRow className="text-xs border-b h-12">
                {hasPermission('ratingValues', 'bulkDelete') && (
                  <TableHeader className="pl-8 min-w-32 sticky left-0 bg-white">
                    <MultiSelectCheckbox checked={multiSelect.isAllSelected} onCheckedChange={multiSelect.toggleAll} />
                  </TableHeader>
                )}
                <TableHeader 
                className={cn('min-w-32', !hasPermission('ratingValues', 'bulkDelete') && 'pl-8')}
                >Name</TableHeader>
                <TableHeader className="min-w-32">Value</TableHeader>
                {showActionColumn && <TableHeader className="min-w-32 sticky right-0 text-end pr-8 bg-white">Actions</TableHeader>}
              </TableRow>
            </TableHead>

            <TableBody>
              {loading ? (
                <TableRow>
                  <TableData colSpan={4}>
                    <div className="h-96 flex justify-center items-center">
                      <Loader />
                    </div>
                  </TableData>
                </TableRow>
              ) : (
                items?.map((item) => {
                  return (
                    <TableRow key={item.id} className="hover:bg-[#F2F2F2] group">
                        {hasPermission('ratingValues', 'bulkDelete') && (
                      <TableData className="pl-8 text-[#4A4949] text-xs capitalize sticky left-0 bg-white group-hover:bg-[#F2F2F2]">
                          <MultiSelectCheckbox
                            checked={multiSelect.isSelected(item)}
                            onCheckedChange={() => multiSelect.toggleItem(item)}
                          />
                      </TableData>
                      )}
                      <TableData 
                      className={cn('text-[#4A4949] text-xs', !hasPermission('ratingValues', 'bulkDelete') && 'pl-8')}
                      >
                        {item.ratingName}
                      </TableData>
                      <TableData className="text-[#4A4949] text-xs">
                        {item.ratingValue}
                      </TableData>

                      {/* Actions */}
                         {showActionColumn && (
                      <TableData className="p-2 sticky right-0 bg-white group-hover:bg-[#F2F2F2]">
                          <div className="flex gap-2 pr-5 justify-end">
                            {hasPermission('ratingValues', 'update') && (
                              <Button
                                size={'sm'}
                                variant={'outline'}
                                onClick={() => editValue(item)}
                                className="border-primary"
                              >
                                <Edit size={16} />
                              </Button>
                            )}
                            {hasPermission('ratingValues', 'delete') && (
                              <Button
                                size={'sm'}
                                variant={'outline'}
                                className="border-red-500 text-red-500"
                                onClick={() => deleteValue(item?.id)}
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
                  <TableData colSpan={4}>
                    <EntitiesNotFound name="Values" />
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
      {dialogs['editValue'] && <EditValue fetchAgain={fetch} dialogKey="editValue" />}
      {dialogs['addValue'] && <AddValue fetchAgain={fetch} dialogKey="addValue" />}
      {dialogs['deleteValue'] && <DeleteValue fetchAgain={fetch} dialogKey="deleteValue" />}
    </Fragment>
  );
};
export default Values;
