import DebouncedSearchInput from '@/components/common/debounced-input';
import FilterSelect from '@/components/common/filter-select';
import Loader from '@/components/common/loaders/loader';
import MultiSelectCheckbox from '@/components/common/multi-select-checkbox';
import SEO from '@/components/common/seo';
import { Table, TableBody, TableData, TableHead, TableHeader, TableRow } from '@/components/common/table';
import { Button } from '@/components/ui/button';
import useMultiSelect from '@/hooks/useMultiSelect';
import { removeBulk, search } from '@/http/generic-api';
import { useDepartmentsStore, useDesignationStore, useDialogStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { IDepartment } from '@/types/department';
import { IDesignation } from '@/types/designation';
import cn from '@/utils/cn';
import { Edit, Trash } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Fragment } from 'react/jsx-runtime';
import Container from '../layouts/container';
import EntitiesNotFound from '../shared/entities-not-found';
import Header, { HeaderPageTitle } from '../shared/header';
import Pagination from '../shared/pagination';
import AddDesignation from './components/add-designation';
import DeleteDesignation from './components/delete-designation';
import EditDesignation from './components/edit-designation';

const Designation = () => {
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
  const [loading, setLoading] = useState<boolean>(false);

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
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  const { entities: department, setEntities: setDepartments } = useDepartmentsStore();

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
      toast.error(error instanceof Error ? error.message : String(error));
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
      toast.error(error instanceof Error ? error.message : String(error));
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
      <Container pagination={true}>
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

        <div className="no-scrollbar h-full w-full overflow-x-auto overflow-y-hidden rounded-b-xl">
          <Table className={cn('w-full hxl:w-full', loading && 'w-full', items?.length <= 0 && 'w-full')}>
            <TableHead>
              <TableRow className="text-xs border-b h-12">
                {hasPermission('designations', 'bulkDelete') && (
                  <TableHeader className="pl-8 min-w-20 sticky left-0 bg-white">
                    <MultiSelectCheckbox checked={multiSelect.isAllSelected} onCheckedChange={multiSelect.toggleAll} />
                  </TableHeader>
                )}
                <TableHeader 
                className={cn('min-w-32 pr-20', !hasPermission('designations', 'bulkDelete') && 'pl-8')}
                >
                  Designation
                </TableHeader>
                <TableHeader className="min-w-32">
                  Department Name
                </TableHeader>
                {showActionColumn && <TableHeader className="min-w-32 sticky right-0 text-end pr-8 bg-white">
                  Action
                </TableHeader>}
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
                      {hasPermission('designations', 'bulkDelete') && (
                        <TableData className="pl-8 text-[#4A4949] text-xs capitalize sticky left-0 bg-white group-hover:bg-[#F2F2F2]">
                          <MultiSelectCheckbox
                            checked={multiSelect.isSelected(item)}
                            onCheckedChange={() => multiSelect.toggleItem(item)}
                          />
                        </TableData>
                      )}
                      <TableData 
                      className={cn('text-[#4A4949] text-xs', !hasPermission('designations', 'bulkDelete') && 'pl-8')}
                      >{item?.name}</TableData>
                      <TableData className="text-[#4A4949] text-xs">{item?.department?.name}</TableData>

                      {/* Actions */}
                      {showActionColumn && (
                        <TableData className="p-2 sticky right-0 bg-white group-hover:bg-[#F2F2F2]">
                          <div className="flex pr-5 justify-end gap-2">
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
                        </TableData>
                      )}
                    </TableRow>
                  );
                })
              )}

              {items.length === 0 && !loading && (
                <TableRow>
                  <TableData colSpan={4}>
                    <EntitiesNotFound name="Designations" />
                  </TableData>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

      </Container>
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
