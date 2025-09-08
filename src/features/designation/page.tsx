import DebouncedSearchInput from '@/components/common/debounced-input';
import FilterSelect from '@/components/common/filter-select';
import { Button } from '@/components/ui/button';
import { removeBulk, search } from '@/http/generic-api';
import { useDepartmentsStore, useDesignationStore, useDialogStore, useSidebarStore } from '@/stores';
import { IDepartment, IDesignation } from '@/types/leaves';
import cn from '@/utils/cn';
import { useEffect, useState } from 'react';
import { Fragment } from 'react/jsx-runtime';
import Header, { HeaderPageTitle } from '../shared/header';
import Pagination from '../shared/pagination';
import AddDesignation from './components/add-designation';
import DeleteDesignation from './components/delete-designation';
import EditDesignation from './components/edit-designation';
import Loader from '@/components/common/loaders/loader';
import EntitiesNotFound from '../shared/entities-not-found';
import { Edit, Trash } from 'lucide-react';
import SEO from '@/components/common/seo';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import useMultiSelect from '@/hooks/useMultiSelect';
import toast from 'react-hot-toast';
import MultiSelectCheckbox from '@/components/common/multi-select-checkbox';

const Designation = () => {
  const { expanded } = useSidebarStore();
  const { onDialogChange, dialogs } = useDialogStore();
  const [loadingDesignations, setLoadingDesignations] = useState<boolean>(false);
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
  } = useDesignationStore();
  const multiSelect = useMultiSelect(items);
  const [isLoading, setLoading] = useState<boolean>(false);

  const deleteSelectedItems = async () => {
    if (!multiSelect.selectedCount) {
      toast.error('No designation selected');
      return;
    }
    const Ids = multiSelect.getSelectedKeys() as string[];

    try {
      if (!hasPermission('designations', 'bulkDelete')) {
        return;
      }
      setLoading(true);
      const response = await removeBulk('designations/bulk/delete', { ids: Ids });

      if (response) {
        toast.success('Selected designation deleted successfully');
        multiSelect.clearSelection();
        fetch();
      }
    } catch (error) {
      toast.error('Failed to delete designation');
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

  const { entities: department, setEntities: setDepartments } = useDepartmentsStore();

  // const onDepSelectChange = (value: string) => {
  //   if (value === 'all') {
  //     setFilters({});
  //     return;
  //   }
  //   setFilters({ departmentName: value });
  // };

  const handleFilterChange = (key: keyof typeof filters, value: any) => {
    if (filters[key] !== value) {
      if (value === 'all') {
        setFilters({ ...filters, [key]: '' });
      } else {
        setFilters({ ...filters, [key]: value });
      }
    }
  };

  const fetch = async () => {
    try {
      if (!hasPermission('designations', 'search')) {
        return;
      }
      setLoadingDesignations(true);
      const response = await search<IDesignation>('designations', {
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
      setLoadingDesignations(false);
    }
  };

  const fetchDepartments = async () => {
    try {
      if (!hasPermission('departments', 'search')) {
        return;
      }
      const response = await search<IDepartment>('departments', {
        serverPaging: false,
      });
      if (response) {
        setDepartments(response);
      }
    } catch (error) {
      console.error('Error', error);
    }
  };

  const departmentOptions = [
    ...(department?.map((item) => ({ value: item.name, label: item?.name })) || []),
    { value: 'all', label: 'All' },
  ];

  const addDesignation = () => {
    onDialogChange('addDesignation', true);
  };

  const deleteDesignation = (id: string) => {
    onDialogChange('deleteDesignation', true, id);
  };

  const editDesignation = (item: IDesignation) => {
    onDialogChange('editDesignation', true, item);
  };

  const fetchAgain = () => {
    fetch();
  };

  useEffect(() => {
    fetch();
  }, [pageNo, pageSize, filters]);

  useEffect(() => {
    fetchDepartments;
  }, []);

  useEffect(() => {
    return () => setFilters({});
  }, []);

  const showActionColumn = hasPermission('designations', 'update') || hasPermission('designations', 'delete');

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Designation</HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>
      <SEO title="Designation | Bteam" description="Designation page for Bteam" name="Bteam" type="webapp" />
      {multiSelect.selectedCount === 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 justify-items-center  gap-4 rounded-t-md px-4 py-3 bg-[#E3E5E7]">
          <DebouncedSearchInput
            className="w-full"
            onSearch={(value) => handleFilterChange('search', value)}
            value={filters?.search}
            placeholder="Search..."
          />
          <FilterSelect
            title="Department"
            className="w-full"
            placeholder="Filter By Department"
            options={departmentOptions}
            onChange={(value: string) => handleFilterChange('departmentName', value)}
          />
          <div className="flex justify-end w-full col-span-1 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-2 items-center ">
            {hasPermission('designations', 'create') && (
              <Button variant="primary" className="w-max" onClick={addDesignation}>
                + Add Designation
              </Button>
            )}
          </div>
        </div>
      )}
      {multiSelect.selectedCount > 0 && hasPermission('designations', 'bulkDelete') && (
        <div className="grid grid-cols-1 justify-items-end rounded-t-md h-16 px-4 py-3 bg-[#E3E5E7]">
          <Button variant="destructive" className="w-max text-sm" onClick={deleteSelectedItems}>
            Delete Selected Designations ({multiSelect.selectedCount})
          </Button>
        </div>
      )}
      <Fragment>
        <div
          className={cn(
            'bg-white shadow-lg h-[calc(100dvh-289px)] sm:h-[calc(100dvh-233px)] md:h-[calc(100dvh-233px)] lg:h-[calc(100dvh-182px)] overflow-y-scroll overflow-x-scroll duration-500 transition-all no-scrollbar',
            expanded ? 'w-[calc(100dvw-304px)]' : 'w-[calc(100dvw-129px)]',
          )}
        >
          <table className="md:w-full w-max text-left">
            <thead className="text-[#a9abac] text-xs">
              <tr className="h-12 border-b w-max">
                {hasPermission('designations', 'bulkDelete') && (
                  <th className="pl-5 font-thin">
                    <MultiSelectCheckbox checked={multiSelect.isAllSelected} onCheckedChange={multiSelect.toggleAll} />
                  </th>
                )}
                <th className="pl-10 font-thin">Designation</th>
                <th className="font-thin">Department Name</th>
                {showActionColumn && <th className="text-end font-thin pr-10">Action</th>}
              </tr>
            </thead>
            <tbody className="w-max">
              {loadingDesignations ? (
                <tr>
                  <td colSpan={3} className="h-96">
                    <Loader />
                  </td>
                </tr>
              ) : (
                <>
                  {items.map((item) => (
                    <tr key={item.id} className="hover:bg-[#F2F2F2] ">
                      {hasPermission('designations', 'bulkDelete') && (
                        <td className="pl-5 p-2">
                          <MultiSelectCheckbox
                            checked={multiSelect.isSelected(item)}
                            onCheckedChange={() => multiSelect.toggleItem(item)}
                          />
                        </td>
                      )}
                      <td>
                        <span className="pl-10 text-[#4a4949] w-max text-xs">{item?.name}</span>
                      </td>
                      <td>
                        <span className="text-[#4a4949] text-xs">{item?.department?.name}</span>
                      </td>
                      {showActionColumn && (
                        <td className="pr-8 p-2">
                          <div className="flex justify-end gap-2">
                            {hasPermission('designations', 'update') && (
                              <Button
                                size={'sm'}
                                variant={'outline'}
                                onClick={() => editDesignation(item)}
                                className="border-primary"
                              >
                                <Edit size={16} />
                              </Button>
                            )}
                            {hasPermission('designations', 'delete') && (
                              <Button
                                size={'sm'}
                                variant={'outline'}
                                className="border-red-500 text-red-500"
                                onClick={() => deleteDesignation(item.id)}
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
                    <EntitiesNotFound name="Designations" />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Fragment>
      {!loadingDesignations && (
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
      {dialogs['editDesignation'] && <EditDesignation fetchAgain={fetchAgain} dialogKey="editDesignation" />}
      {dialogs['deleteDesignation'] && <DeleteDesignation fetchAgain={fetchAgain} dialogKey="deleteDesignation" />}
      {dialogs['addDesignation'] && <AddDesignation fetchAgain={fetchAgain} dialogKey="addDesignation" />}
    </Fragment>
  );
};
export default Designation;
