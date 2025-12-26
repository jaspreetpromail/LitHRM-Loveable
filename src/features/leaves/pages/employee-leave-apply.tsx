import CustomSelect from '@/components/common/custom-select';
import DebouncedSearchInput from '@/components/common/debounced-input';
import Loader from '@/components/common/loaders/loader';
import MultiSelectCheckbox from '@/components/common/multi-select-checkbox';
import SEO from '@/components/common/seo';
import { Table, TableBody, TableData, TableHead, TableHeader, TableRow } from '@/components/common/table';
import { Typography } from '@/components/common/typography';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { STATUS_LEAVES } from '@/constants/select-options';
import Container from '@/features/layouts/container';
import { useActionStore } from '@/features/leaves/components/toggle-store';
import EntitiesNotFound from '@/features/shared/entities-not-found';
import Header, { HeaderPageTitle } from '@/features/shared/header';
import Pagination from '@/features/shared/pagination';
import useMultiSelect from '@/hooks/useMultiSelect';
import { removeBulk, search } from '@/http/generic-api';
import { useDialogStore, useLeaveStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { ILeave } from '@/types/leaves';
import cn from '@/utils/cn';
import { dateUtil } from '@/utils/date';
import { Check, Edit, Info, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Fragment } from 'react/jsx-runtime';
import EmployeeDeleteLeave from '../components/employee-cancel-leave';
import EmployeeCreateLeave from '../components/employee-create-update-leave';
import EmployeeLeaveDetails from '../components/employee-leave-detail';
import LeaveLogs from '../components/leave-logs';

const EmployeeLeaves = () => {
  const { action, setAction } = useActionStore();
  const { onDialogChange, dialogs } = useDialogStore();
  const [loadingLeaves, setLoadingLeaves] = useState<boolean>(false);
  const { hasPermission } = useUserPermissionsStore();
  const {
    entities,
    pageNo,
    pageSize,
    filters,
    setEntities,
    totalRecords,
    setPageNumber,
    setPageSize,
    isNextDisabled,
    isPrevDisabled,
    setFilters,
    reset,
  } = useLeaveStore();
  const multiSelect = useMultiSelect(entities);
  const [loading, setLoading] = useState<boolean>(false);

  const deleteSelectedItems = async () => {
    if (!multiSelect.selectedCount) {
      toast.error('No leaves selected');
      return;
    }

    const Ids = multiSelect.getSelectedKeys() as string[];

    try {
      if (!hasPermission('leaves', 'bulkDelete')) {
        return;
      }
      setLoading(true);
      const response = await removeBulk('leaves/bulk/delete', { ids: Ids });

      if (response) {
        toast.success('Selected leaves deleted successfully');
        multiSelect.clearSelection();
        fetch();
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  const fetch = async () => {
    try {
      if (!hasPermission('leaves', 'search')) {
        return;
      }
      setLoadingLeaves(true);

      const response = await search<ILeave>('leaves', {
        pageNo,
        pageSize,
        query: { status: 'pending', ...filters },
      });

      if (response) setEntities(response);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoadingLeaves(false);
    }
  };

  // const isPastLeave = (leave: ILeave) => {
  //   if (!leave?.toDate) return false;
  //   const leaveEnd = new Date(leave.toDate);
  //   const today = new Date();
  //   leaveEnd.setHours(0, 0, 0, 0);
  //   today.setHours(0, 0, 0, 0);
  //   return leaveEnd < today;
  // };

  const handleFilterChange = (key: keyof typeof filters, value: any) => {
    if (filters[key] !== value) {
      setFilters({ ...filters, [key]: value });
    }
  };

  const actionToggle = (value: string) => {
    setAction(value);
    handleFilterChange('status', value);
  };

  const createLeave = () => {
    onDialogChange('createLeave', true);
  };

  const deleteLeave = (id: string) => {
    onDialogChange('deleteLeave', true, id);
  };

  const openLeave = (item: ILeave) => {
    onDialogChange('detailLeave', true, item);
  };

  useEffect(() => {
    fetch();
  }, [pageNo, pageSize, filters, action]);

  useEffect(() => {
    return () => {
      reset();
      setFilters({});
      setAction('pending');
    };
  }, []);

  const hasAnyActionPermission =
    hasPermission('leaves', 'update') || (action === 'pending' && hasPermission('leaves', 'delete'));

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Leave Apply</HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>
      <SEO title="Leave Apply | Bteam" description="Leave Apply page for Bteam" name="Bteam" type="webapp" />
      <Container pagination={true}>
        {multiSelect.selectedCount === 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 justify-items-center gap-4 rounded-t-md px-4 py-3 bg-[#E3E5E7]">
            <DebouncedSearchInput
              className="w-full"
              onSearch={(value) => handleFilterChange('search', value)}
              value={filters?.search || ''}
              placeholder="Search..."
            />
            <div className="w-full h-10 flex bg-white gap-1 rounded-full relative p-1">
              <span
                className={cn(
                  'h-8 z-10 absolute w-[48.5%] duration-300 bg-primary transition-all rounded-full',
                  action !== 'actioned' ? '' : 'translate-x-full',
                )}
              ></span>

              <label className="flex z-20 text-sm w-full justify-center items-center">
                <input
                  onChange={() => actionToggle('pending')}
                  type="radio"
                  name="status"
                  className="hidden peer"
                  defaultChecked={action === 'pending'}
                />
                <span className={cn('transition-colors', action === 'pending' ? 'text-white' : 'text-gray-400')}>
                  Pending
                </span>
              </label>
              <label className="flex text-sm z-20 w-full justify-center items-center">
                <input
                  onChange={() => actionToggle('actioned')}
                  type="radio"
                  name="status"
                  className="hidden peer"
                  defaultChecked={action === 'actioned'}
                />
                <span className={cn(action === 'actioned' ? 'text-white' : 'text-gray-400', 'transition-colors')}>
                  Actioned
                </span>
              </label>
            </div>

            <div className="flex justify-end w-full col-span-1 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-2 items-center">
              {hasPermission('leaves', 'create') && (
                <Button variant="primary" className="w-max" onClick={createLeave}>
                  Create leave
                </Button>
              )}
            </div>
          </div>
        )}
        {multiSelect.selectedCount > 0 && hasPermission('leaves', 'bulkDelete') && (
          <div className="grid grid-cols-1 justify-items-end rounded-t-md h-16 px-4 py-3 bg-[#E3E5E7]">
            <Button variant="destructive" className="w-max text-sm" onClick={deleteSelectedItems}>
              Delete Selected Leaves ({multiSelect.selectedCount})
            </Button>
          </div>
        )}

        <Table className={cn('w-full hxl:w-full', loading && 'w-full', entities?.length <= 0 && 'w-full')}>
          <TableHead>
            <TableRow className="text-xs border-b h-12">
              {hasPermission('leaves', 'bulkDelete') && (
                <TableHeader className="pl-8 min-w-32 sticky left-0 bg-white">
                  <MultiSelectCheckbox checked={multiSelect.isAllSelected} onCheckedChange={multiSelect.toggleAll} />
                </TableHeader>
              )}
              <TableHeader 
               className={cn('min-w-32', !hasPermission('leaves', 'bulkDelete') && 'pl-8')}
               >
                Applied Date
              </TableHeader>
              <TableHeader className="min-w-32">Duration</TableHeader>
              <TableHeader className="min-w-32">Type</TableHeader>
              <TableHeader className="min-w-32">Description</TableHeader>
              {action !== 'pending' && (
                <TableHeader className="min-w-32">
                  <CustomSelect
                    className="w-24"
                    placeholder="Status"
                    options={STATUS_LEAVES}
                    onChange={(value) => handleFilterChange('status', value)}
                  />
                </TableHeader>
              )}
              {hasAnyActionPermission && (
                <TableHeader className="min-w-32 sticky right-0 text-end pr-8 bg-white">Actions</TableHeader>
              )}
            </TableRow>
          </TableHead>

          <TableBody>
            {loading ? (
              <TableRow>
                <TableData colSpan={5}>
                  <div className="h-96 flex justify-center items-center">
                    <Loader />
                  </div>
                </TableData>
              </TableRow>
            ) : (
              entities?.map((leave) => {
                return (
                  <TableRow onClick={() => openLeave(leave)} key={leave.id} className="hover:bg-[#F2F2F2] group">
                    {hasPermission('leaves', 'bulkDelete') && (
                      <TableData className="pl-8 text-[#4A4949] text-xs capitalize sticky left-0 bg-white group-hover:bg-[#F2F2F2]">
                        <MultiSelectCheckbox
                          checked={multiSelect.isSelected(leave)}
                          onCheckedChange={() => multiSelect.toggleItem(leave)}
                        />
                      </TableData>
                    )}
                    <TableData 
                     className={cn('text-[#4A4949] text-xs', !hasPermission('leaves', 'bulkDelete') && 'pl-8')}
                     >
                      {dateUtil(leave?.createdAt).format('dd MMM yyyy (cccc)')}
                    </TableData>
                    <TableData className="text-[#4A4949] text-xs">
                      <div className="flex items-center gap-2">
                        <img className="w-4 h-4" src="/images/sidebar-inactive/Calendar.svg" />

                        <Typography variant="table" className="capitalize">
                          {leave?.fromDate && leave?.toDate
                            ? dateUtil(leave?.fromDate).format('dd MMM') === dateUtil(leave?.toDate).format('dd MMM')
                              ? `${dateUtil(leave?.fromDate).format('dd MMM')} (${
                                  leave.dates?.find(
                                    (date) => date.date === dateUtil(leave.fromDate).format('dd-MM-yyyy'),
                                  )?.dayType || ''
                                })`
                              : `${dateUtil(leave?.fromDate).format('dd MMM')} (${
                                  leave.dates?.find(
                                    (date) => date.date === dateUtil(leave.fromDate).format('dd-MM-yyyy'),
                                  )?.dayType || ''
                                }) - ${dateUtil(leave?.toDate).format('dd MMM')} (${
                                  leave.dates?.find((date) => date.date === dateUtil(leave.toDate).format('dd-MM-yyyy'))
                                    ?.dayType || ''
                                })`
                            : 'N/a'}
                        </Typography>
                      </div>
                    </TableData>

                    <TableData className="text-[#4A4949] text-xs">{leave?.leaveType?.name || 'N/A'}</TableData>
                    <TableData className="text-[#4A4949] text-xs">
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button variant="white" className="bg-transparent">
                              {leave?.description?.substring(0, 10)}...
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent className="bg-gray-100 box-shadow">
                            <Typography variant="small" className="text-black">
                              {leave?.description}
                            </Typography>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </TableData>

                    {action !== 'pending' && (
                      <TableData className="text-[#4A4949] text-xs">
                        <span
                          onClick={(e) => {
                            e.stopPropagation();
                            onDialogChange('leave-logs', true, { id: leave?.id });
                          }}
                          className={cn(
                            'text-xs px-2 text-white rounded-md flex gap-1 items-center capitalize w-max py-1',
                            leave?.status === 'approved'
                              ? 'bg-green-600'
                              : leave.status === 'cancelled'
                                ? 'bg-primary'
                                : 'bg-gray-500',
                          )}
                        >
                          {leave?.status === 'approved' ? (
                            <Check size={14} />
                          ) : leave.status === 'cancelled' ? (
                            <Info size={14} />
                          ) : (
                            <X size={14} />
                          )}
                          {leave?.status || 'N/A'}
                        </span>
                      </TableData>
                    )}

                    {hasAnyActionPermission && (
                      <TableData className="text-[#4A4949] text-xs sticky right-0 bg-white group-hover:bg-[#F2F2F2]">
                        <div className="flex justify-end items-center gap-2">
                          {hasPermission('leaves', 'update') && (
                            <Button
                              size="sm"
                              variant="outline"
                              className="border-primary"
                              onClick={(e) => {
                                e.stopPropagation();
                                onDialogChange('createLeave', true, leave);
                              }}
                            >
                              <Edit size={16} />
                            </Button>
                          )}
                          {action === 'pending' && hasPermission('leaves', 'delete') && (
                            <Button
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteLeave(leave.id);
                              }}
                              className="rounded-lg px-4"
                            >
                              Cancel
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
                <TableData colSpan={5}>
                  <EntitiesNotFound name="Leave Apply" />
                </TableData>
              </TableRow>
            )}
          </TableBody>
        </Table>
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
      {dialogs['detailLeave'] && <EmployeeLeaveDetails dialogKey="detailLeave" />}
      {dialogs['createLeave'] && <EmployeeCreateLeave dialogKey="createLeave" refetch={fetch} />}
      {dialogs['deleteLeave'] && <EmployeeDeleteLeave dialogKey="deleteLeave" fetchAgain={fetch} />}
      {dialogs['leave-logs'] && <LeaveLogs dialogKey="leave-logs" />}
    </Fragment>
  );
};
export default EmployeeLeaves;
