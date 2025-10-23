import CustomSelect from '@/components/common/custom-select';
import DebouncedSearchInput from '@/components/common/debounced-input';
import Loader from '@/components/common/loaders/loader';
import MultiSelectCheckbox from '@/components/common/multi-select-checkbox';
import SEO from '@/components/common/seo';
import { Typography } from '@/components/common/typography';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { STATUS_LEAVES } from '@/constants/select-options';
import EntitiesNotFound from '@/features/shared/entities-not-found';
import Header, { HeaderPageTitle } from '@/features/shared/header';
import Pagination from '@/features/shared/pagination';
import useMultiSelect from '@/hooks/useMultiSelect';
import { removeBulk, search } from '@/http/generic-api';
import { useAuthStore, useDialogStore, useLeaveStore, useSidebarStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { ILeave } from '@/types/leaves';
import cn from '@/utils/cn';
import { dateUtil } from '@/utils/date';
import { DropdownMenuContent } from '@radix-ui/react-dropdown-menu';
import { Check, Info, X } from 'lucide-react';
import { Fragment, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import AddLeave from '../components/add-edit-leave';
import DeleteLeave from '../components/delete-leave';
import EmployeeLeaveDetails from '../components/employee-leave-detail';
import LeaveAction from '../components/leave-action';
import { useActionStore } from '../components/toggle-store';
import AppAvatar from '@/components/common/app-avatar';

const AdminLeaves = () => {
  const user = useAuthStore((store) => store.user);
  const { expanded } = useSidebarStore();
  const { action, setAction } = useActionStore();
  const [loadingLeaves, setLoadingLeaves] = useState<boolean>(false);
  const { onDialogChange, dialogs } = useDialogStore();
  const { hasPermission } = useUserPermissionsStore();
  const [isLoading, setLoading] = useState<boolean>(false);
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
      toast.error('Failed to delete leaves');
      console.error(error);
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
        query: { organization: user?.organization?.id, status: 'pending', ...filters },
      });
      if (response) setEntities(response);
    } catch (error) {
      toast.error('Error getting Leaves');
    } finally {
      setLoadingLeaves(false);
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

  const deleteLeave = (id: string) => {
    onDialogChange('deleteLeave', true, id);
  };

  const openLeave = (item: ILeave) => {
    onDialogChange('detailLeaves', true, item);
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
              <Button variant="primary" className="w-max" onClick={() => onDialogChange('add-leave', true)}>
                Add Leave
              </Button>
            )}
          </div>
        </div>
      )}
      {/* {multiSelect.selectedCount > 0 && hasPermission('leaves', 'bulkDelete') && (
        <div className="grid grid-cols-1 justify-items-end rounded-t-md h-16 px-4 py-3 bg-[#E3E5E7]">
          <Button variant="destructive" className="w-max text-sm rounded-md" onClick={deleteSelectedItems}>
            Delete Leaves ({multiSelect.selectedCount})
          </Button>
        </div>
      )} */}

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
                        onDialogChange('leaveAction', true, { path: action.path, leaveIds: leaveIdPayload })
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

      {!loadingLeaves ? (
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
                  {hasPermission('leaves', 'bulkDelete') && (
                    <th className="pl-5 font-thin">
                      <MultiSelectCheckbox
                        checked={multiSelect.isAllSelected}
                        onCheckedChange={multiSelect.toggleAll}
                      />
                    </th>
                  )}
                  <th className="pl-6 font-thin">Employee details</th>
                  <th className="p-2 font-thin">Duration</th>
                  <th className="p-2 font-thin">Type</th>
                  <th className="p-2 pl-7 font-thin">Description</th>

                  <th className="pl-6 font-thin">Applied Date</th>
                  {action !== 'pending' && (
                    <th align="center" className="p-2 font-thin">
                      <CustomSelect
                        className="w-24"
                        placeholder="Status"
                        options={STATUS_LEAVES}
                        onChange={(value) => handleFilterChange('status', value)}
                      />
                    </th>
                  )}

                  <th className="pr-6 font-thin text-end">Action</th>
                </tr>
              </thead>
              <tbody>
                {entities.map((leave) => (
                  <tr onClick={() => openLeave(leave)} key={leave.id} className="hover:bg-[#F2F2F2]">
                    {hasPermission('leaves', 'bulkDelete') && (
                      <td className="pl-5 p-2">
                        <MultiSelectCheckbox
                          checked={multiSelect.isSelected(leave)}
                          onCheckedChange={() => multiSelect.toggleItem(leave)}
                        />
                      </td>
                    )}
                    <td className="p-2 pl-6">
                      <div className="flex gap-3 items-center">
                        {/* <Avatar className="border border-primary">
                          <AvatarImage className="object-cover object-top" src={leave?.profile?.imgUrl} />
                          <AvatarFallback>
                            <img className="p-2" src="/images/sidebar-inactive/Employees.svg" />
                          </AvatarFallback>
                        </Avatar> */}
                        <AppAvatar src={leave?.profile?.imgUrl || leave?.imgUrl} name={leave?.profile?.fullName || leave?.fullName} />
                        <div className="flex flex-col">
                          <span className="text-xs font-bold w-max">{leave?.profile?.employeeId}</span>
                          <span className="text-xs text-[#5c5b5b] w-max">{leave?.profile?.fullName || 'N/A'}</span>
                        </div>
                      </div>
                    </td>

                    <td className="p-2">
                      <div className="flex items-center gap-2">
                        <img className="w-4 h-4" src="/images/sidebar-inactive/Calendar.svg" />
                        <div className="flex flex-col justify-start items-start">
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
                                    leave.dates?.find(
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
                    </td>

                    <td className="p-2 w-3/12">
                      <span className="text-xs capitalize text-[#4a4949]">{leave?.leaveType?.name ?? 'N/A'}</span>
                    </td>

                    <td className="p-2">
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
                    </td>
                    <td>
                      <Typography variant="table">{dateUtil(leave?.createdAt).format('dd MMM yyyy (cccc)')}</Typography>
                    </td>
                    {action !== 'pending' && (
                      <td className="p-2" align="center">
                        <span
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
                      </td>
                    )}

                    {action === 'pending' && (
                      <td className="p-2 pr-8" align="right">
                        <DropdownMenu>
                          <DropdownMenuTrigger className="focus:outline-none">
                            <img src="/images/options.svg" className="w-5 h-5 pt-1" alt="" />
                          </DropdownMenuTrigger>
                          <DropdownMenuContent className="mr-4 bg-white shadow-lg p-2 rounded-md">
                            {hasPermission('leaves', 'rejectLeave') && (
                              <DropdownMenuItem
                                onClick={(e) => {
                                  onDialogChange('leaveAction', true, { path: 'reject', leaveId: leave?.id }),
                                    e.stopPropagation();
                                }}
                              >
                                <Typography variant="small">Reject</Typography>
                              </DropdownMenuItem>
                            )}
                            {hasPermission('leaves', 'approveLeave') && (
                              <DropdownMenuItem
                                onClick={(e) => {
                                  onDialogChange('leaveAction', true, { path: 'approve', leaveId: leave?.id }),
                                    e.stopPropagation();
                                }}
                              >
                                <Typography variant="small">Approve</Typography>
                              </DropdownMenuItem>
                            )}
                            {hasPermission('leaves', 'cancelLeave') && (
                              <DropdownMenuItem
                                onClick={(e) => {
                                  onDialogChange('leaveAction', true, { path: 'cancel', leaveId: leave?.id }),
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
                                  onDialogChange('add-leave', true, leave);
                                }}
                              >
                                <Typography variant="small">Edit</Typography>
                              </DropdownMenuItem>
                            )}
                            {hasPermission('leaves', 'delete') && (
                              <DropdownMenuItem
                                onClick={(e) => {
                                  deleteLeave(leave?.id), e.stopPropagation();
                                }}
                              >
                                <Typography variant="small">Delete</Typography>
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    )}

                    {action === 'actioned' && (
                      <td className="pr-8" align="right">
                        <DropdownMenu>
                          <DropdownMenuTrigger className="focus:outline-none">
                            <img src="/images/options.svg" className="w-5 h-5 pt-1" alt="" />
                          </DropdownMenuTrigger>
                          <DropdownMenuContent className="mr-4 bg-white shadow-lg p-2 rounded-md">
                            {getStatusBasedActions(leave?.status).map((option) => (
                              <DropdownMenuItem
                                key={option.action}
                                onClick={(e) => {
                                  option.action === 'delete'
                                    ? deleteLeave(leave?.id)
                                    : onDialogChange('leaveAction', true, { path: option.action, leaveId: leave?.id }),
                                    e.stopPropagation();
                                }}
                              >
                                <Typography variant="small">{option.label}</Typography>
                              </DropdownMenuItem>
                            ))}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    )}
                  </tr>
                ))}

                {entities.length === 0 && (
                  <tr>
                    <td align="center" colSpan={6}>
                      <EntitiesNotFound name="Leaves" />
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
        </Fragment>
      ) : (
        <Loader />
      )}
      {dialogs['detailLeaves'] && <EmployeeLeaveDetails dialogKey="detailLeaves" />}
      {dialogs['add-leave'] && <AddLeave refetch={fetch} dialogKey="add-leave" />}
      {dialogs['deleteLeave'] && <DeleteLeave fetchAgain={fetch} dialogKey="deleteLeave" />}
      {dialogs['leaveAction'] && (
        <LeaveAction fetchAgain={fetch} dialogKey="leaveAction" clearSelection={multiSelect.clearSelection} />
      )}
    </Fragment>
  );
};

export default AdminLeaves;
