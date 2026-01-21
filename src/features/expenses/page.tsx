import DebouncedSearchInput from '@/components/common/debounced-input';
import FilterSelect from '@/components/common/filter-select';
import Loader from '@/components/common/loaders/loader';
import MultiSelectCheckbox from '@/components/common/multi-select-checkbox';
import SEO from '@/components/common/seo';
import { Table, TableBody, TableData, TableHead, TableHeader, TableRow } from '@/components/common/table';
import { Typography } from '@/components/common/typography';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { EXPENSES_STATUS } from '@/constants/select-options';
import useMultiSelect from '@/hooks/useMultiSelect';
import { removeBulk, search } from '@/http/generic-api';
import { useDialogStore, useExpensesStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { IExpenses } from '@/types/expenses';
import cn from '@/utils/cn';
import { dateUtil } from '@/utils/date';
import { Edit, Trash } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Fragment } from 'react/jsx-runtime';
import Container from '../layouts/container';
import EntitiesNotFound from '../shared/entities-not-found';
import Header, { HeaderPageTitle } from '../shared/header';
import Pagination from '../shared/pagination';
import AddEditExpenses from './components/add-edit-expenses';
import DeleteExpenses from './components/delete-expenses';
import BulkUpdateExpenses from './components/expenses-bulk-edit';

const Expenses = () => {
  const { onDialogChange, dialogs } = useDialogStore();
  const [loading, setLoading] = useState<boolean>(false);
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
          hasPermission('expenses', 'bulkDelete') &&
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

        <div className="no-scrollbar h-full w-full overflow-x-auto overflow-y-hidden rounded-b-xl">
          <Table className={cn('w-full hxl:w-full', loading && 'w-full', entities?.length <= 0 && 'w-full')}>
            <TableHead>
              <TableRow className="text-xs border-b h-12">
                {hasPermission('expenses', 'bulkDelete') && (
                  <TableHeader className="pl-8 min-w-20 sticky left-0 bg-white">
                    <MultiSelectCheckbox checked={multiSelect.isAllSelected} onCheckedChange={multiSelect.toggleAll} />
                  </TableHeader>
                )}
                <TableHeader
                  className={cn('min-w-32', !hasPermission('expenses', 'bulkDelete') && 'pl-8')}
                >Amount</TableHeader>
                <TableHeader className="min-w-32">Paid By</TableHeader>
                <TableHeader className="min-w-40">Purpose</TableHeader>
                <TableHeader className="min-w-40">Date</TableHeader>
                <TableHeader className="min-w-40">Comment</TableHeader>
                <TableHeader className="min-w-32 pl-8">Status</TableHeader>
                {hasAnyActionPermission && (
                  <TableHeader className="min-w-20 sticky right-0 text-end pr-8 bg-white">Actions</TableHeader>
                )}
              </TableRow>
            </TableHead>

            <TableBody>
              {loading ? (
                <TableRow>
                  <TableData colSpan={7}>
                    <div className="h-96 flex justify-center items-center">
                      <Loader />
                    </div>
                  </TableData>
                </TableRow>
              ) : (
                entities?.map((item) => {
                  return (
                    <TableRow key={item.id} className="hover:bg-[#F2F2F2] group">
                      {hasPermission('expenses', 'bulkDelete') && (
                        <TableData className="pl-8 text-[#4A4949] text-xs capitalize sticky left-0 bg-white group-hover:bg-[#F2F2F2]">
                          <MultiSelectCheckbox
                            checked={multiSelect.isSelected(item)}
                            onCheckedChange={() => multiSelect.toggleItem(item)}
                          />
                        </TableData>
                      )}
                      <TableData
                        className={cn('text-[#4A4949] text-xs', !hasPermission('expenses', 'bulkDelete') && 'pl-8')}
                      >{item?.ammount || '--'}</TableData>
                      <TableData className="text-[#4A4949] text-xs">{item?.paidBy?.fullName || '--'}</TableData>
                      <TableData className="text-[#4A4949] text-xs">{item?.purpose || '--'}</TableData>
                      <TableData className="text-[#4A4949] text-xs">
                        <div className="flex gap-2 justify-start items-center">
                          <img className="w-4 h-4 mt-1" src="/images/sidebar-inactive/Calendar.svg" />
                          <div className="flex items-center gap-1 mt-2">
                            <Typography variant="table">{dateUtil(item?.date).format('dd-MM-yyyy') || ''}</Typography>
                          </div>
                        </div>
                      </TableData>
                      <TableData className="text-[#4A4949] max-w-[100px] text-xs">
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <div className="truncate cursor-pointer">
                                {item?.comment || '--'}
                              </div>
                            </TooltipTrigger>
                            <TooltipContent className="bg-gray-100 shadow-md max-w-xs break-words">
                              <Typography variant="small" className="text-gray-700">
                                {item?.comment || '--'}
                              </Typography>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </TableData>
                      <TableData className="text-[#4A4949] text-xs pl-8">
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
                      </TableData>

                      {/* Actions */}
                      {hasAnyActionPermission && (
                        <TableData className="p-2 pr-7 sticky right-0 bg-white group-hover:bg-[#F2F2F2]">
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
                        </TableData>
                      )}
                    </TableRow>
                  );
                })
              )}

              {entities.length === 0 && !loading && (
                <TableRow>
                  <TableData colSpan={7}>
                    <EntitiesNotFound name="Expenses" />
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
      {dialogs['update-expenses'] && (
        <BulkUpdateExpenses clear={multiSelect.clearSelection} refetch={fetch} dialogKey="update-expenses" />
      )}
      {dialogs['add-edit-expenses'] && <AddEditExpenses dialogKey="add-edit-expenses" refetch={fetch} />}
      {dialogs['delete-expenses'] && <DeleteExpenses dialogKey="delete-expenses" refetch={fetch} />}
    </Fragment>
  );
};

export default Expenses;
