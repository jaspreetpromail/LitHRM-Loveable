import AppAvatar from '@/components/common/app-avatar';
import CustomSelect from '@/components/common/custom-select';
import DebouncedSearchInput from '@/components/common/debounced-input';
import Loader from '@/components/common/loaders/loader';
import MultiSelectCheckbox from '@/components/common/multi-select-checkbox';
import SEO from '@/components/common/seo';
import { Table, TableBody, TableData, TableHead, TableHeader, TableRow } from '@/components/common/table';
import { Typography } from '@/components/common/typography';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { STATUS_LEAVES } from '@/constants/select-options';
import Container from '@/features/layouts/container';
import EntitiesNotFound from '@/features/shared/entities-not-found';
import Header, { HeaderPageTitle } from '@/features/shared/header';
import Pagination from '@/features/shared/pagination';
import useMultiSelect from '@/hooks/useMultiSelect';
import { removeBulk, search } from '@/http/generic-api';
import { useAuthStore, useDialogStore, useLeaveStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { ILeave } from '@/types/leaves';
import cn from '@/utils/cn';
import { dateUtil } from '@/utils/date';
import { Check, Info, X } from 'lucide-react';
import { Fragment, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import AddEditLeave from '../components/add-edit-leave';
import DeleteLeave from '../components/delete-leave';
import EmployeeLeaveDetails from '../components/employee-leave-detail';
import LeaveAction from '../components/leave-action';
import LeaveLogs from '../components/leave-logs';
import { useActionStore } from '../components/toggle-store';

const AdminLeaves = () => {
  const user = useAuthStore((store) => store.user);
  const { action, setAction } = useActionStore();
  const { onDialogChange, dialogs } = useDialogStore();
  const { hasPermission } = useUserPermissionsStore();
  const [loading, setLoading] = useState<boolean>(false);
  const {
    entities,
    pageNo,
    pageSize,
    filters,
    totalRecords,
    isNextDisabled,
    isPrevDisabled,
    setEntities,
    setFilters,
    setPageNumber,
    setPageSize,
    reset,
  } = useLeaveStore();

  const multiSelect = useMultiSelect(entities);

  const deleteSelectedItems = async () => {
    if (!multiSelect.selectedCount) return;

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
      setLoading(true);
      const response = await search<ILeave>('leaves', {
        pageNo,
        pageSize,
        query: { organization: user?.organization?.id, status: 'pending', ...filters },
      });
      if (response) setEntities(response);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  const actionToggle = (value: string) => {
    handleFilterChange('status', value);
    setAction(value);
  };

  const handleFilterChange = (key: keyof typeof filters, value: any) => {
    if (filters[key] !== value) {
      setFilters({ ...filters, [key]: value });
    }
  };

  const getStatusBasedActions = (status: string) => {
    switch (status) {
      case 'approved':
        return [
          { label: 'Reject', action: 'reject' },
          { label: 'Cancel', action: 'cancel' },
          { label: 'Delete', action: 'delete' },
        ];
      case 'cancelled':
        return [
          { label: 'Approve', action: 'approve' },
          { label: 'Reject', action: 'reject' },
          { label: 'Delete', action: 'delete' },
        ];
      case 'rejected':
        return [
          { label: 'Approve', action: 'approve' },
          { label: 'Cancel', action: 'cancel' },
          { label: 'Delete', action: 'delete' },
        ];
      default:
        return [];
    }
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

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Leaves</HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>
      <SEO title="Leaves | Bteam" description="Leaves page for Bteam" name="Bteam" type="webapp" />
      <Container pagination={true}>
        {multiSelect.selectedCount === 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 justify-items-center  gap-4 rounded-t-md px-4 py-3 bg-[#E3E5E7]">
            <DebouncedSearchInput
              className="w-full"
              onSearch={(value) => handleFilterChange('search', value)}
              value={filters?.search}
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

            <div className="flex justify-end w-full col-span-1 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-2 items-center ">
              {hasPermission('leaves', 'createLeaveByAdmin') && (
                <Button variant="primary" className="w-max" onClick={() => onDialogChange('add-edit-leave', true)}>
                  Add Leave
                </Button>
              )}
            </div>
          </div>
        )}

        {multiSelect.selectedCount > 0 && (
          <div className="grid grid-cols-1 rounded-t-md h-16 px-4 py-3 bg-[#E3E5E7]">
            <div className="flex gap-2 justify-end">
              {(() => {
                const ids = multiSelect.getSelectedKeys().map(String);
                const selectedStatuses = [...new Set(entities.filter((l) => ids.includes(l.id)).map((l) => l.status))];

                const leaveIdPayload = ids;
                const showDelete = hasPermission('leaves', 'bulkDelete');

                let buttonsToShow: { key: string; label: string; path: string }[] = [];

                if (selectedStatuses.length === 1) {
                  const status = selectedStatuses[0];
                  if (status !== 'approved' && hasPermission('leaves', 'approveLeave'))
                    buttonsToShow.push({ key: 'approve', label: 'Approve', path: 'approve' });
                  if (status !== 'rejected' && hasPermission('leaves', 'rejectLeave'))
                    buttonsToShow.push({ key: 'reject', label: 'Reject', path: 'reject' });
                  if (status !== 'cancelled' && hasPermission('leaves', 'cancelLeave'))
                    buttonsToShow.push({ key: 'cancel', label: 'Cancel', path: 'cancel' });
                } else if (selectedStatuses.length === 2) {
                  if (selectedStatuses.includes('rejected') && selectedStatuses.includes('approved')) {
                    if (hasPermission('leaves', 'cancelLeave'))
                      buttonsToShow.push({ key: 'cancel', label: 'Cancel', path: 'cancel' });
                  } else if (selectedStatuses.includes('cancelled') && selectedStatuses.includes('approved')) {
                    if (hasPermission('leaves', 'rejectLeave'))
                      buttonsToShow.push({ key: 'reject', label: 'Reject', path: 'reject' });
                  } else if (selectedStatuses.includes('rejected') && selectedStatuses.includes('cancelled')) {
                    if (hasPermission('leaves', 'approveLeave'))
                      buttonsToShow.push({ key: 'approve', label: 'Approve', path: 'approve' });
                  }
                } else if (selectedStatuses.length === 3) {
                  buttonsToShow = [];
                }

                return (
                  <>
                    {buttonsToShow.map((action) => (
                      <Button
                        key={action.key}
                        className={cn(
                          'w-max text-sm rounded-md',
                          action.key === 'approve' && 'bg-green-600',
                          action.key === 'reject' && 'bg-gray-500 text-white',
                        )}
                        variant={action.key === 'cancel' ? 'primary' : undefined}
                        onClick={() =>
                          onDialogChange('leave-action', true, { path: action.path, leaveIds: leaveIdPayload })
                        }
                      >
                        {action.label} ({multiSelect.selectedCount})
                      </Button>
                    ))}
                    {showDelete && (
                      <Button variant="destructive" className="w-max text-sm rounded-md" onClick={deleteSelectedItems}>
                        Delete ({multiSelect.selectedCount})
                      </Button>
                    )}
                  </>
                );
              })()}
            </div>
          </div>
        )}

        <div className="no-scrollbar h-full w-full overflow-x-auto overflow-y-hidden rounded-b-xl">
          <Table className={cn('w-full hxl:w-full', loading && 'w-full', entities?.length <= 0 && 'w-full')}>
            <TableHead>
              <TableRow className="text-xs border-b h-12">
                {hasPermission('leaves', 'bulkDelete') && (
                  <TableHeader className="pl-8 min-w-20 sticky left-0 bg-white">
                    <MultiSelectCheckbox
                      checked={multiSelect.isAllSelected}
                      onCheckedChange={multiSelect.toggleAll}
                    />
                  </TableHeader>
                )}
                <TableHeader
                  className={cn('min-w-40', !hasPermission('leaves', 'bulkDelete') && 'pl-8')}
                >Employee details</TableHeader>
                <TableHeader className="min-w-40">Duration</TableHeader>
                <TableHeader className="min-w-32">Type</TableHeader>
                <TableHeader className="min-w-32 pl-7">Description</TableHeader>
                <TableHeader className="min-w-32">Applied Date</TableHeader>
                {action !== 'pending' && (
                  <TableHeader className="min-w-16">
                    <CustomSelect
                      className="w-24"
                      placeholder="Status"
                      options={STATUS_LEAVES}
                      onChange={(value) => handleFilterChange('status', value)}
                    />
                  </TableHeader>
                )}
                <TableHeader className="min-w-20 text-end pr-8 ">Action</TableHeader>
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
                entities?.map((leave) => {
                  return (
                    <TableRow key={leave.id} onClick={(e) => { e.stopPropagation(); onDialogChange('detail-leaves', true, leave) }} className="hover:bg-[#F2F2F2] group">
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
                        <div className="flex gap-3 items-center">
                          <AppAvatar src={leave?.profile?.imgUrl || leave?.imgUrl} name={leave?.profile?.fullName || leave?.fullName} />
                          <div className="flex flex-col">
                            <Typography variant='table' className="font-bold">{leave?.profile?.employeeId}</Typography>
                            <Typography variant='table' >{leave?.profile?.fullName || 'N/A'}</Typography>
                          </div>
                        </div>
                      </TableData>

                      <TableData className="text-[#4A4949] text-xs">
                        <div className="flex items-center gap-2">
                          <img className="w-4 h-4" src="/images/sidebar-inactive/Calendar.svg" />
                          <div className="flex flex-col justify-start items-start">
                            <Typography variant="table" className="capitalize">
                              {leave?.fromDate && leave?.toDate
                                ? dateUtil(leave?.fromDate).format('dd MMM') === dateUtil(leave?.toDate).format('dd MMM')
                                  ? `${dateUtil(leave?.fromDate).format('dd MMM')} (${leave.dates?.find(
                                    (date) => date.date === dateUtil(leave.fromDate).format('dd-MM-yyyy'),
                                  )?.dayType || ''
                                  })`
                                  : `${dateUtil(leave?.fromDate).format('dd MMM')} ${leave.dates?.find(
                                    (date) => date.date === dateUtil(leave.fromDate).format('dd-MM-yyyy'),
                                  )?.dayType || ''
                                  } - ${dateUtil(leave?.toDate).format('dd MMM')} (${leave.dates?.find(
                                    (date) => date.date === dateUtil(leave.toDate).format('dd-MM-yyyy'),
                                  )?.dayType || ''
                                  })`
                                : 'N/a'}
                            </Typography>
                            <Typography variant="table">
                              {dateUtil(leave?.fromDate).format('dd MMM') === dateUtil(leave?.toDate).format('dd MMM')
                                ? dateUtil(leave?.fromDate).format('cccc')
                                : `${dateUtil(leave?.fromDate).format('cccc')}, ${dateUtil(leave?.toDate).format('cccc')} `}
                            </Typography>
                          </div>
                        </div>
                      </TableData>

                      <TableData className="text-[#4A4949] text-xs">
                        {leave?.leaveType?.name ?? 'N/A'}
                      </TableData>

                      <TableData className="text-[#4A4949] text-xs">
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button variant="white" className="bg-transparent">
                                {leave?.description?.length > 10
                                  ? `${leave?.description.substring(0, 10)}...`
                                  : leave?.description || 'N/A'}
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent className="bg-gray-100 box-shadow">
                              <Typography variant="small" className="text-gray-700">
                                {leave?.description || 'N/A'}
                              </Typography>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </TableData>
                      <TableData className="text-[#4A4949] text-xs">
                        {dateUtil(leave?.createdAt).format('dd MMM yyyy (cccc)')}
                      </TableData>

                      {action !== 'pending' && (
                        <TableData className="text-[#4A4949] text-xs">
                          <div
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
                          </div>
                        </TableData>
                      )}

                      {action === 'pending' && (
                        <TableData className="text-[#4A4949] text-xs flex items-end justify-end pr-10">
                          <DropdownMenu modal={false}>
                            <DropdownMenuTrigger
                              onClick={(e) => e.stopPropagation()}
                              className="focus:outline-none"
                            >
                              <img src="/images/options.svg" className="w-5 h-5 pt-1" alt="" />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className="mr-4 bg-white shadow-lg p-2 rounded-md">
                              {hasPermission('leaves', 'rejectLeave') && (
                                <DropdownMenuItem
                                  onClick={(e) => {
                                    onDialogChange('leave-action', true, { path: 'reject', leaveId: leave?.id }),
                                      e.stopPropagation();
                                  }}
                                >
                                  <Typography variant="small">Reject</Typography>
                                </DropdownMenuItem>
                              )}
                              {hasPermission('leaves', 'approveLeave') && (
                                <DropdownMenuItem
                                  onClick={(e) => {
                                    onDialogChange('leave-action', true, { path: 'approve', leaveId: leave?.id }),
                                      e.stopPropagation();
                                  }}
                                >
                                  <Typography variant="small">Approve</Typography>
                                </DropdownMenuItem>
                              )}
                              {hasPermission('leaves', 'cancelLeave') && (
                                <DropdownMenuItem
                                  onClick={(e) => {
                                    onDialogChange('leave-action', true, { path: 'cancel', leaveId: leave?.id }),
                                      e.stopPropagation();
                                  }}
                                >
                                  <Typography variant="small">Cancel</Typography>
                                </DropdownMenuItem>
                              )}
                              {hasPermission('leaves', 'update') && (
                                <DropdownMenuItem
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onDialogChange('add-edit-leave', true, leave);
                                  }}
                                >
                                  <Typography variant="small">Edit</Typography>
                                </DropdownMenuItem>
                              )}
                              {hasPermission('leaves', 'delete') && (
                                <DropdownMenuItem
                                  onClick={(e) => {
                                    onDialogChange('delete-leave', true, leave?.id), e.stopPropagation();
                                  }}
                                >
                                  <Typography variant="small">Delete</Typography>
                                </DropdownMenuItem>
                              )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableData>
                      )}
                      {action === 'actioned' && (
                        <TableData className="text-[#4A4949] text-xs flex items-end justify-end pr-10">
                          <DropdownMenu modal={false}>
                            <DropdownMenuTrigger
                              onClick={(e) => e.stopPropagation()}
                              className="focus:outline-none"
                            >
                              <img src="/images/options.svg" className="w-5 h-5 pt-1" alt="" />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className="mr-4 bg-white shadow-lg p-2 rounded-md">
                              {getStatusBasedActions(leave?.status).map((option) => (
                                <DropdownMenuItem
                                  key={option.action}
                                  onClick={(e) => {
                                    option.action === 'delete'
                                      ? onDialogChange('delete-leave', true, leave?.id)
                                      : onDialogChange('leave-action', true, { path: option.action, leaveId: leave?.id }),
                                      e.stopPropagation();
                                  }}
                                >
                                  <Typography variant="small">{option.label}</Typography>
                                </DropdownMenuItem>
                              ))}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableData>
                      )}
                    </TableRow>
                  );
                })
              )}

              {entities.length === 0 && !loading && (
                <TableRow>
                  <TableData colSpan={7}>
                    <EntitiesNotFound name="Leaves" />
                  </TableData>
                </TableRow>
              )}
            </TableBody>
          </Table>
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

      </Container>
      {dialogs['detail-leaves'] && <EmployeeLeaveDetails dialogKey="detail-leaves" />}
      {dialogs['add-edit-leave'] && <AddEditLeave refetch={fetch} dialogKey="add-edit-leave" />}
      {dialogs['delete-leave'] && <DeleteLeave fetchAgain={fetch} dialogKey="delete-leave" />}
      {dialogs['leave-action'] && (
        <LeaveAction fetchAgain={fetch} dialogKey="leave-action" clearSelection={multiSelect.clearSelection} />)}
      {dialogs['leave-logs'] && <LeaveLogs dialogKey="leave-logs" />}
    </Fragment>
  );
};

export default AdminLeaves;
