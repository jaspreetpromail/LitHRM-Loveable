import { Button } from '@/components/ui/button';
import { removeBulk, search } from '@/http/generic-api';
import { useDepartmentsStore, useDialogStore, useSidebarStore } from '@/stores';
import { IDepartment } from '@/types/leaves';
import cn from '@/utils/cn';
import { useEffect, useState } from 'react';
import { Fragment } from 'react/jsx-runtime';
import Header, { HeaderPageTitle } from '../shared/header';
import Pagination from '../shared/pagination';
import AddDepartment from './components/add-department';
import EditDepartment from './components/edit-department';
import DebouncedSearchInput from '@/components/common/debounced-input';
import DeleteDepartment from './components/delete-department';
import Loader from '@/components/common/loaders/loader';
import EntitiesNotFound from '../shared/entities-not-found';
import { Edit, Trash } from 'lucide-react';
import SEO from '@/components/common/seo';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import useMultiSelect from '@/hooks/useMultiSelect';
import toast from 'react-hot-toast';
import MultiSelectCheckbox from '@/components/common/multi-select-checkbox';

const Department = () => {
  const { onDialogChange, dialogs } = useDialogStore();
  const { expanded } = useSidebarStore();
  const [loadingDepartments, setLoadingDepartments] = useState<boolean>(false);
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
  } = useDepartmentsStore();

  const multiSelect = useMultiSelect(items);
  const [isLoading, setLoading] = useState<boolean>(false);

  const deleteSelectedItems = async () => {
    if (!multiSelect.selectedCount) {
      toast.error('No department selected');
      return;
    }
    const Ids = multiSelect.getSelectedKeys() as string[];

    try {
      if (!hasPermission('departments', 'bulkDelete')) {
        return;
      }
      setLoading(true);
      const response = await removeBulk('departments/bulk/delete', { ids: Ids });

      if (response) {
        toast.success('Selected department deleted successfully');
        multiSelect.clearSelection();
        fetch();
      }
    } catch (error) {
      toast.error('Failed to delete department');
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
      if (!hasPermission('departments', 'search')) {
        return;
      }
      setLoadingDepartments(true);
      const response = await search<IDepartment>('departments', {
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
      setLoadingDepartments(false);
    }
  };

  const deleteDepartment = (id: string) => {
    onDialogChange('deleteDepartment', true, id);
  };

  const addDepartment = () => {
    onDialogChange('addDepartment', true);
  };

  const editDepartment = (item: IDepartment) => {
    onDialogChange('editDepartment', true, item);
  };

  const fetchAgain = () => {
    fetch();
  };

  useEffect(() => {
    fetch();
  }, [pageNo, pageSize, filters]);

  useEffect(() => {
    return () => setFilters({});
  }, []);

  const showActionColumn = hasPermission('departments', 'update') || hasPermission('departments', 'delete');

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Department</HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>
      <SEO title="Department | Bteam" description="Department page for Bteam" name="Bteam" type="webapp" />
      {multiSelect.selectedCount === 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3 gap-4 rounded-t-md px-4 py-3 bg-[#E3E5E7]">
          <DebouncedSearchInput
            className="w-full md:w-[120%] lg:w-[80%]"
            onSearch={(value) => handleFilterChange('search', value)}
            value={filters?.search}
            placeholder="Search..."
          />
          <div className="flex justify-end w-full col-span-1 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-2 items-center ">
            {hasPermission('departments', 'create') && (
              <Button variant="primary" className="w-max" onClick={addDepartment}>
                + Add Department
              </Button>
            )}
          </div>
        </div>
      )}
      {multiSelect.selectedCount > 0 && hasPermission('departments', 'bulkDelete') && (
        <div className="grid grid-cols-1 justify-items-end rounded-t-md h-16 px-4 py-3 bg-[#E3E5E7]">
          <Button variant="destructive" className="w-max text-sm" onClick={deleteSelectedItems}>
            Delete Selected Departments ({multiSelect.selectedCount})
          </Button>
        </div>
      )}
      <Fragment>
        <div
          className={cn(
            'bg-white shadow-lg h-[calc(100dvh-240px)] sm:h-[calc(100dvh-233px)] md:h-[calc(100dvh-180px)] lg:h-[calc(100dvh-182px)] overflow-y-scroll overflow-x-scroll duration-500 transition-all no-scrollbar',
            expanded ? 'w-[calc(100dvw-304px)]' : 'w-[calc(100dvw-129px)]',
          )}
        >
          <table className="md:w-full w-max text-left">
            <thead className="text-[#a9abac] text-xs">
              <tr className="h-12 border-b">
                {hasPermission('departments', 'bulkDelete') && (
                  <th className="pl-5 font-thin">
                    <MultiSelectCheckbox checked={multiSelect.isAllSelected} onCheckedChange={multiSelect.toggleAll} />
                  </th>
                )}
                <th className="pl-10 font-thin">Department Name</th>
                {showActionColumn && <th className="text-end font-thin pr-10">Action</th>}
              </tr>
            </thead>
            <tbody>
              {loadingDepartments ? (
                <tr>
                  <td colSpan={2} className="h-96">
                    <Loader />
                  </td>
                </tr>
              ) : (
                <>
                  {items.map((item) => (
                    <tr key={item.id} className="hover:bg-[#F2F2F2]">
                      {hasPermission('departments', 'bulkDelete') && (
                        <td className="pl-5 p-2">
                          <MultiSelectCheckbox
                            checked={multiSelect.isSelected(item)}
                            onCheckedChange={() => multiSelect.toggleItem(item)}
                          />
                        </td>
                      )}
                      <td>
                        <span className="pl-10 text-[#4a4949] text-xs">{item?.name}</span>
                      </td>
                      {showActionColumn && (
                        <td className="pr-8 p-2 text-end">
                          <div className="flex justify-end gap-2">
                            {hasPermission('departments', 'update') && (
                              <Button
                                size={'sm'}
                                variant={'outline'}
                                onClick={() => editDepartment(item)}
                                className="primary"
                              >
                                <Edit size={16} />
                              </Button>
                            )}
                            {hasPermission('departments', 'delete') && (
                              <Button
                                size={'sm'}
                                variant={'outline'}
                                className="border-red-500 text-red-500"
                                onClick={() => deleteDepartment(item.id)}
                              >
                                <Trash size={16} />
                              </Button>
                            )}
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </>
              )}

              {items.length === 0 && (
                <tr>
                  <td align="center" colSpan={3}>
                    <EntitiesNotFound name="Departments" />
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
      {dialogs['editDepartment'] && <EditDepartment fetchAgain={fetchAgain} dialogKey="editDepartment" />}
      {dialogs['deleteDepartment'] && <DeleteDepartment fetchAgain={fetchAgain} dialogKey="deleteDepartment" />}
      {dialogs['addDepartment'] && <AddDepartment fetchAgain={fetchAgain} dialogKey="addDepartment" />}
    </Fragment>
  );
};

export default Department;
