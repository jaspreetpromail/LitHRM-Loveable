import DebouncedSearchInput from '@/components/common/debounced-input';
import Loader from '@/components/common/loaders/loader';
import MultiSelectCheckbox from '@/components/common/multi-select-checkbox';
import SEO from '@/components/common/seo';
import { Table, TableBody, TableData, TableHead, TableHeader, TableRow } from '@/components/common/table';
import { Button } from '@/components/ui/button';
import { Paths } from '@/constants';
import useMultiSelect from '@/hooks/useMultiSelect';
import { removeBulk, search } from '@/http/generic-api';
import { useDialogStore, useSalaryStructureStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { ISalaryStructure } from '@/types/salary-structure';
import cn from '@/utils/cn';
import { Edit, Trash } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { Fragment } from 'react/jsx-runtime';
import Container from '../layouts/container';
import EntitiesNotFound from '../shared/entities-not-found';
import Header, { HeaderPageTitle } from '../shared/header';
import Pagination from '../shared/pagination';
import AddEditSalaryStructure from './components/add-edit-salary-structure';
import DeleteSalaryStructure from './components/delete-salary-structure';

const SalaryStructure = () => {
  const { onDialogChange, dialogs } = useDialogStore();
  const [loading, setLoading] = useState<boolean>(false);
  const navigate = useNavigate();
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
    reset,
  } = useSalaryStructureStore();
  const multiSelect = useMultiSelect(items);

  const deleteSelectedItems = async () => {
    if (!multiSelect.selectedCount) {
      toast.error('No salary structure selected');
      return;
    }
    const Ids = multiSelect.getSelectedKeys() as string[];

    try {
      if (!hasPermission('salaryStructureTypes', 'bulkDelete')) {
        return;
      }
      setLoading(true);
      const response = await removeBulk('salaryStructureTypes/bulk/delete', { ids: Ids });

      if (response) {
        toast.success('Selected salary structure deleted successfully');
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
      if (!hasPermission('salaryStructureTypes', 'search')) {
        return;
      }
      setLoading(true);
      const response = await search<ISalaryStructure>('salaryStructureTypes', {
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

  const fetchAgain = () => {
    fetch();
  };

  useEffect(() => {
    fetch();
  }, [pageNo, pageSize, filters]);

  useEffect(() => {
    return () => {
      setFilters({});
      reset();
    };
  }, []);

  const showActionColumn =
    hasPermission('salaryStructureTypes', 'update') || hasPermission('salaryStructureTypes', 'delete');

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Salary Structure</HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>
      <SEO title="Salary Structure | Bteam" description="Salary page for Bteam" name="Bteam" type="webapp" />
      <Container pagination={true}>
        {multiSelect.selectedCount === 0 && (
          <div className="flex flex-col md:flex-row justify-between justify-items-center gap-2 rounded-t-md px-4 py-3 bg-[#E3E5E7]">
            <DebouncedSearchInput
              className="w-full md:w-[70%] lg:w-[35%]"
              onSearch={(value) => handleFilterChange('search', value)}
              value={filters?.search}
              placeholder="Search..."
            />
            <div className="flex justify-end w-full items-end">
              {hasPermission('salaryStructureTypes', 'create') && (
                <Button
                  variant="primary"
                  className="w-max"
                  onClick={() => onDialogChange('add-edit-salary-structure', true)}
                >
                  + Add
                </Button>
              )}
            </div>
          </div>
        )}
        {multiSelect.selectedCount > 0 && hasPermission('salaryStructureTypes', 'bulkDelete') && (
          <div className="grid grid-cols-1 justify-items-end rounded-t-md h-16 px-4 py-3 bg-[#E3E5E7]">
            <Button variant="destructive" className="w-max text-sm" onClick={deleteSelectedItems}>
              Delete Selected Salary Structure ({multiSelect.selectedCount})
            </Button>
          </div>
        )}

        <div className="no-scrollbar h-full w-full overflow-x-auto overflow-y-hidden rounded-b-xl">
          <Table className={cn('w-full hxl:w-full', loading && 'w-full', items?.length <= 0 && 'w-full')}>
            <TableHead>
              <TableRow className="text-xs border-b h-12">
                {hasPermission('salaryStructureTypes', 'bulkDelete') && (
                  <TableHeader className="pl-8 min-w-20 sticky left-0 bg-white">
                    <MultiSelectCheckbox checked={multiSelect.isAllSelected} onCheckedChange={multiSelect.toggleAll} />
                  </TableHeader>
                )}
                <TableHeader 
                className={cn('min-w-32', !hasPermission('salaryStructureTypes', 'bulkDelete') && 'pl-8')}
                >Name</TableHeader>
                <TableHeader className="min-w-32">Payment Cycle</TableHeader>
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
                    <TableRow key={item.id}
                      onClick={
                        hasPermission('salaryStructureTypes', 'get')
                          ? () => navigate(Paths.SALARY_STRUCTURE + '/' + item?.id)
                          : undefined
                      }
                      className="hover:bg-[#F2F2F2] group">
                      {hasPermission('salaryStructureTypes', 'bulkDelete') && (
                        <TableData className="pl-8 text-[#4A4949] text-xs capitalize sticky left-0 bg-white group-hover:bg-[#F2F2F2]">
                          <MultiSelectCheckbox
                            checked={multiSelect.isSelected(item)}
                            onCheckedChange={() => multiSelect.toggleItem(item)}
                          />
                        </TableData>
                      )}
                      <TableData 
                      className={cn('text-[#4A4949] text-xs', !hasPermission('salaryStructureTypes', 'bulkDelete') && 'pl-8')}
                      >
                        {item.name}
                      </TableData>
                      <TableData className="text-[#4A4949] text-xs">
                        {item.paymentCycle}
                      </TableData>

                      {showActionColumn && (
                        <TableData className="p-2 sticky right-0 pr-6 bg-white group-hover:bg-[#F2F2F2]">
                          <div className="flex gap-2 justify-end">
                            {hasPermission('salaryStructureTypes', 'update') && (
                              <Button
                                size={'sm'}
                                variant={'outline'}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onDialogChange('add-edit-salary-structure', true, item);
                                }}
                                className="border-primary"
                              >
                                <Edit size={16} />
                              </Button>
                            )}
                            {hasPermission('salaryStructureTypes', 'delete') && (
                              <Button
                                size={'sm'}
                                variant={'outline'}
                                className="border-red-500 text-red-500"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onDialogChange('delete-salary-structure', true, { id: item?.id });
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
                  <TableData colSpan={4}>
                    <EntitiesNotFound name="Salary Structure" />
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
      {dialogs['add-edit-salary-structure'] && (
        <AddEditSalaryStructure refetch={fetch} dialogKey="add-edit-salary-structure" />
      )}
      {dialogs['delete-salary-structure'] && (
        <DeleteSalaryStructure fetchAgain={fetchAgain} dialogKey="delete-salary-structure" />
      )}
    </Fragment>
  );
};
export default SalaryStructure;
