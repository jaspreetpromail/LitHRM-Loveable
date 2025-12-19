import DebouncedSearchInput from '@/components/common/debounced-input';
import FilterSelect from '@/components/common/filter-select';
import Loader from '@/components/common/loaders/loader';
import MultiSelectCheckbox from '@/components/common/multi-select-checkbox';
import SEO from '@/components/common/seo';
import { Typography } from '@/components/common/typography';
import { Button } from '@/components/ui/button';
import { EXPENSES_STATUS } from '@/constants/select-options';
import useMultiSelect from '@/hooks/useMultiSelect';
import { removeBulk, search } from '@/http/generic-api';
import { useDialogStore, useExpensesStore, useSidebarStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { IExpenses } from '@/types/expenses';
import cn from '@/utils/cn';
import { dateUtil } from '@/utils/date';
import { Edit, Trash } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Fragment } from 'react/jsx-runtime';
import EntitiesNotFound from '../shared/entities-not-found';
import Header, { HeaderPageTitle } from '../shared/header';
import Pagination from '../shared/pagination';
import AddEditExpenses from './components/add-edit-expenses';
import DeleteExpenses from './components/delete-expenses';
import BulkUpdateExpenses from './components/expenses-bulk-edit';
import Container from '../layouts/container';

const Expenses = () => {
  const { expanded } = useSidebarStore();
  const { onDialogChange, dialogs } = useDialogStore();
  const [isLoading, setLoading] = useState<boolean>(false);
  const {
    filters,
    setFilters,
    setEntities,
    entities,
    pageNo,
    pageSize,
    reset,
    totalRecords,
    setPageNumber,
    setPageSize,
    isNextDisabled,
    isPrevDisabled,
  } = useExpensesStore();
  const { hasPermission } = useUserPermissionsStore();
  const multiSelect = useMultiSelect(entities);

  const deleteSelectedItems = async () => {
    if (!multiSelect.selectedCount) {
      toast.error('No expenses selected');
      return;
    }
    const Ids = multiSelect.getSelectedKeys() as string[];

    try {
      if (!hasPermission('expenses', 'bulkDelete')) {
        return;
      }
      setLoading(true);
      const response = await removeBulk('expenses/bulk/delete', { ids: Ids });

      if (response) {
        toast.success('Selected expenses deleted successfully');
        multiSelect.clearSelection();
        fetch();
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  const updateSelectedItems = () => {
    if (!multiSelect.selectedCount) {
      toast.error('No expenses selected');
      return;
    }
    const Ids = multiSelect.getSelectedKeys() as string[];

    onDialogChange('update-expenses', true, { Ids });
  };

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
      if (!hasPermission('expenses', 'search')) {
        return;
      }
      setLoading(true);
      const response = await search<IExpenses>('expenses', { pageNo, pageSize, query: { ...filters } });
      if (response) setEntities(response);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (hasPermission('expenses', 'search')) {
      fetch();
    }
  }, [pageNo, pageSize, filters]);

  useEffect(() => {
    return () => {
      reset();
      setFilters({});
    };
  }, []);

  const hasAnyActionPermission = hasPermission('expenses', 'update') || hasPermission('expenses', 'delete');

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Expenses</HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>
      <SEO title="Expenses | Bteam" description="Expenses page for Bteam" name="Bteam" type="webapp" />
      {/* <Container pagination={true}> */}
        {multiSelect.selectedCount === 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 justify-items-center  gap-4 rounded-t-md px-4 py-3 bg-[#E3E5E7]">
            <DebouncedSearchInput
              className="w-full"
              onSearch={(value) => handleFilterChange('search', value)}
              value={filters?.search}
              placeholder="Search..."
            />
            {/* <div></div> */}
            <FilterSelect
              className="w-full"
              placeholder="Filter"
              options={EXPENSES_STATUS}
              onChange={(value) => handleFilterChange('status', value)}
            />
            <div className="flex justify-end w-full col-span-1 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-2 items-center ">
              {hasPermission('expenses', 'create') && (
                <Button
                  variant="primary"
                  className="w-max gap-2"
                  onClick={() => onDialogChange('add-edit-expenses', true)}
                >
                  Add Expense
                </Button>
              )}
            </div>
          </div>
        )}
        {multiSelect.selectedCount > 0 && (
          // hasPermission('expenses', 'bulkDelete') &&
          <div className="flex gap-5 items-center justify-end rounded-t-md h-16 px-4 py-3 bg-[#E3E5E7]">
            {hasPermission('expenses', 'updateStatus') && (
              <Button variant="primary" className="w-max text-sm" onClick={updateSelectedItems}>
                Update Status ({multiSelect.selectedCount})
              </Button>
            )}
            <Button variant="destructive" className="w-max text-sm" onClick={deleteSelectedItems}>
              Delete Selected expenses ({multiSelect.selectedCount})
            </Button>
          </div>
        )}

      {!isLoading ? (
        <Fragment>
          <div
            className={cn(
              'bg-white shadow-lg h-[calc(100dvh-289px)] sm:h-[calc(100dvh-233px)] md:h-[calc(100dvh-233px)] lg:h-[calc(100dvh-182px)] overflow-y-scroll overflow-x-scroll duration-500 transition-all no-scrollbar',
              expanded ? 'w-[calc(100dvw-304px)]' : 'w-[calc(100dvw-129px)]',
            )}
          >
            <table className="md:w-full w-max text-left">
              <thead className="text-[#a9abac] text-xs">
                <tr className="h-12 border-b">
                  {/* {hasPermission('expenses', 'bulkDelete') && ( */}
                  <th className="pl-5 font-thin">
                    <MultiSelectCheckbox checked={multiSelect.isAllSelected} onCheckedChange={multiSelect.toggleAll} />
                  </th>
                  {/* )} */}
                  <th className="pl-6 font-thin">Amount</th>
                  <th className="p-2 font-thin">Paid By</th>
                  <th className="p-2 font-thin">Purpose</th>
                  <th className="p-2 font-thin">Date</th>
                  <th className="p-2 font-thin">Comment</th>
                  <th className="p-2 font-thin">Status</th>
                  {hasAnyActionPermission && <th className="pr-7 font-thin text-end">Actions</th>}
                </tr>
              </thead>
              <tbody>
                {entities?.length ? (
                  entities.map((item) => (
                    <tr key={item.id} className="hover:bg-[#F2F2F2]">
                      {/* {hasPermission('expenses', 'bulkDelete') && ( */}
                      <td className="pl-5 p-2">
                        <MultiSelectCheckbox
                          checked={multiSelect.isSelected(item)}
                          onCheckedChange={() => multiSelect.toggleItem(item)}
                        />
                      </td>
                      {/* )}  */}

                      <td className="pl-5 p-2">
                        <Typography variant="table">{item?.ammount || '--'}</Typography>
                      </td>

                      <td className="p-2">
                        <Typography variant="table">{item?.paidBy?.fullName || '--'}</Typography>
                      </td>

                      <td className="p-2">
                        <Typography variant="table">{item?.purpose || '--'}</Typography>
                      </td>
                      <td className="p-2 flex flex-col gap-1">
                        <div className="flex gap-2 justify-start items-center">
                          <img className="w-4 h-4 mt-1" src="/images/sidebar-inactive/Calendar.svg" />
                          <div className="flex items-center gap-1 mt-2">
                            <Typography variant="table">{dateUtil(item?.date).format('dd-MM-yyyy') || ''}</Typography>
                          </div>
                        </div>
                      </td>
                      <td className="p-2">
                        <Typography variant="table">{item?.comment || '--'}</Typography>
                      </td>

                      <td>
                        <div
                          className={cn(
                            'capitalize w-max px-3 py-1 rounded-xl text-xs',
                            item.status === 'draft' && 'bg-[#e3e4e4] text-[#52575D]',
                            item.status === 'reviewed' && 'bg-[#fdcfd4] text-[#F35162]',
                            item.status === 'paid' && 'bg-green-200 text-green-500',
                          )}
                        >
                          {item?.status}
                        </div>
                      </td>

                      {hasAnyActionPermission && (
                        <td className="pr-6 p-2 text-end">
                          <div className="flex justify-end gap-2">
                            {hasPermission('expenses', 'update') && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => onDialogChange('add-edit-expenses', true, item)}
                                className="border-primary"
                              >
                                <Edit size={16} />
                              </Button>
                            )}
                            {hasPermission('expenses', 'delete') && (
                              <Button
                                size="sm"
                                variant="outline"
                                className="border-red-500 text-red-500"
                                onClick={() => onDialogChange('delete-expenses', true, { id: item.id })}
                              >
                                <Trash size={16} />
                              </Button>
                            )}
                          </div>
                        </td>
                      )}
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={8}>
                      <EntitiesNotFound name="Expenses List" />
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Fragment>
      ) : (
        <Loader />
      )}
      <Pagination
        pageNo={pageNo}
        pageSize={pageSize}
        totalRecords={totalRecords}
        isNextDisabled={isNextDisabled}
        isPrevDisabled={isPrevDisabled}
        setPageNumber={setPageNumber}
        setPageSize={setPageSize}
      />
      {dialogs['update-expenses'] && (
        <BulkUpdateExpenses clear={multiSelect.clearSelection} refetch={fetch} dialogKey="update-expenses" />
      )}
      {dialogs['add-edit-expenses'] && <AddEditExpenses dialogKey="add-edit-expenses" refetch={fetch} />}
      {dialogs['delete-expenses'] && <DeleteExpenses dialogKey="delete-expenses" refetch={fetch} />}
    </Fragment>
  );
};

export default Expenses;
