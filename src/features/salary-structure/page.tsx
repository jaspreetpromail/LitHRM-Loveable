import DebouncedSearchInput from '@/components/common/debounced-input';
import Loader from '@/components/common/loaders/loader';
import SEO from '@/components/common/seo';
import { Typography } from '@/components/common/typography';
import { Button } from '@/components/ui/button';
import { Paths } from '@/constants';
import { removeBulk, search } from '@/http/generic-api';
import { useDialogStore, useSalaryStructureStore, useSidebarStore } from '@/stores';
import { ISalaryStructure } from '@/types/leaves';
import cn from '@/utils/cn';
import { Edit, Trash } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Fragment } from 'react/jsx-runtime';
import EntitiesNotFound from '../shared/entities-not-found';
import Header, { HeaderPageTitle } from '../shared/header';
import Pagination from '../shared/pagination';
import AddEditSalaryStructure from './components/add-edit-salary-structure';
import DeleteSalaryStructure from './components/delete-salary-structure';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import useMultiSelect from '@/hooks/useMultiSelect';
import toast from 'react-hot-toast';
import MultiSelectCheckbox from '@/components/common/multi-select-checkbox';

const SalaryStructure = () => {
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
      toast.error('Failed to delete salary structure');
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

  const { expanded } = useSidebarStore();
  const { onDialogChange, dialogs } = useDialogStore();
  const [loading, setLoading] = useState<boolean>(false);
  const navigate = useNavigate();
  const { hasPermission } = useUserPermissionsStore();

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
      console.error('Error', error);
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
      <div
        className={cn(
          'bg-white shadow-lg h-[calc(100dvh-210px)] sm:h-[calc(100dvh-233px)] md:h-[calc(100dvh-170px)] lg:h-[calc(100dvh-182px)] overflow-y-scroll overflow-x-scroll duration-500 transition-all no-scrollbar',
          expanded ? 'w-[calc(100dvw-304px)]' : 'w-[calc(100dvw-129px)]',
        )}
      >
        <table className="md:w-full w-max text-left">
          <thead className="text-[#a9abac] text-xs">
            <tr className="h-12 border-b">
              {hasPermission('salaryStructureTypes', 'bulkDelete') && (
                <th className="pl-5 font-thin">
                  <MultiSelectCheckbox checked={multiSelect.isAllSelected} onCheckedChange={multiSelect.toggleAll} />
                </th>
              )}
              <th className="pl-5 font-thin">Name</th>
              <th className="pl-2 font-thin">Payment Cycle</th>
              {showActionColumn && <th className="pr-6 font-thin text-end">Action</th>}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={3}>
                  <div className="h-96 flex justify-center items-center">
                    <Loader />
                  </div>
                </td>
              </tr>
            ) : (
              items.map((item) => (
                <tr
                  key={item.id}
                  onClick={
                    hasPermission('salaryStructureTypes', 'get')
                      ? () => navigate(Paths.SALARY_STRUCTURE + '/' + item?.id)
                      : undefined
                  }
                  className="hover:bg-[#F2F2F2]"
                >
                  {hasPermission('departmentRatingFactors', 'bulkDelete') && (
                    <td className="pl-5 p-2">
                      <MultiSelectCheckbox
                        checked={multiSelect.isSelected(item)}
                        onCheckedChange={() => multiSelect.toggleItem(item)}
                      />
                    </td>
                  )}
                  <td className="p-2 pl-5">
                    <Typography variant="table">{item.name}</Typography>
                  </td>

                  <td className="p-2">
                    <Typography variant="table">{item.paymentCycle}</Typography>
                  </td>

                  {showActionColumn && (
                    <td className="pr-5 p-2 items-end">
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
                    </td>
                  )}
                </tr>
              ))
            )}
            {items?.length === 0 && (
              <tr>
                <td align="center" colSpan={3}>
                  <EntitiesNotFound name="Salary Structure" />
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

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
