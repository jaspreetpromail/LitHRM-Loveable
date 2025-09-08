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
import { IValue } from '@/types/leaves';
import EntitiesNotFound from '../shared/entities-not-found';
import { Edit, Trash } from 'lucide-react';
import SEO from '@/components/common/seo';
import Loader from '@/components/common/loaders/loader';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import useMultiSelect from '@/hooks/useMultiSelect';
import toast from 'react-hot-toast';
import MultiSelectCheckbox from '@/components/common/multi-select-checkbox';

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
      toast.error('Failed to delete values');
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
      console.error('Error', error);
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

      <Fragment>
        <div
          className={cn(
            'bg-white shadow-lg h-[calc(100dvh-240px)] sm:h-[calc(100dvh-233px)] md:h-[calc(100dvh-190px)] lg:h-[calc(100dvh-182px)] overflow-y-scroll overflow-x-scroll duration-500 transition-all no-scrollbar',
            expanded ? 'w-[calc(100dvw-304px)]' : 'w-[calc(100dvw-129px)]',
          )}
        >
          <table className="md:w-full w-max text-left">
            <thead className="text-[#a9abac] text-xs">
              <tr className="h-12 border-b">
                {hasPermission('ratingValues', 'bulkDelete') && (
                  <th className="pl-5 font-thin">
                    <MultiSelectCheckbox checked={multiSelect.isAllSelected} onCheckedChange={multiSelect.toggleAll} />
                  </th>
                )}
                <th className="pl-10 font-thin">Name</th>
                <th className="p-3 font-thin">Value</th>
                {showActionColumn && <th className="font-thin text-end pr-10">Action</th>}
              </tr>
            </thead>
            <tbody className="w-max">
              {loading ? (
                <tr>
                  <td colSpan={3}>
                    <div className="h-96 flex justify-center items-center">
                      <Loader />
                    </div>
                  </td>
                </tr>
              ) : (
                items.map((item, index) => (
                  <tr key={item.id} className="hover:bg-[#F2F2F2] w-max">
                    {hasPermission('ratingValues', 'bulkDelete') && (
                      <td className="pl-5 p-2">
                        <MultiSelectCheckbox
                          checked={multiSelect.isSelected(item)}
                          onCheckedChange={() => multiSelect.toggleItem(item)}
                        />
                      </td>
                    )}
                    <td className="pl-10">
                      <span className="text-[#4a4949] text-xs">{item.ratingName}</span>
                    </td>
                    <td>
                      <span className="p-3 text-center text-[#4a4949] text-xs">{item.ratingValue}</span>
                    </td>
                    {showActionColumn && (
                      <td className="pr-8 p-2">
                        <div className="flex gap-2 justify-end">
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
                      </td>
                    )}
                  </tr>
                ))
              )}

              {items.length === 0 && (
                <tr>
                  <td align="center" colSpan={3}>
                    <EntitiesNotFound name="Values" />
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
      {dialogs['editValue'] && <EditValue fetchAgain={fetch} dialogKey="editValue" />}
      {dialogs['addValue'] && <AddValue fetchAgain={fetch} dialogKey="addValue" />}
      {dialogs['deleteValue'] && <DeleteValue fetchAgain={fetch} dialogKey="deleteValue" />}
    </Fragment>
  );
};
export default Values;
