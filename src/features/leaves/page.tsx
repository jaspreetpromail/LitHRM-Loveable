import { act, Fragment, useEffect } from 'react';
import { create, search, update } from '@/http/generic-api';
import { IEmployee } from '@/types/employee';
import { useDialogStore, useLeaveStore, useLoadingStore, useSidebarStore } from '@/stores';
import Pagination from '../shared/pagination';
import { dateUtil } from '@/utils/date';
import { useNavigate } from 'react-router-dom';
import { Paths } from '@/constants';
import { Button } from '@/components/ui/button';
import DebouncedSearchInput from '@/components/common/debounced-input';
import Loader from '@/components/common/loaders/loader';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import cn from '@/utils/cn';
import Header, { HeaderPageTitle } from '../shared/header';
import { ILeave } from '@/types/leaves';
import { useActionStore } from './components/toggle-store';
import FilterSelect from '@/components/common/filter-select';
import { DESIGNATION, STATUS_LEAVES } from '@/constants/select-options';
import CustomSelect from '@/components/common/custom-select';
import { string } from 'zod';
import CommonSelect from '@/components/common/select-option';
import EntitiesNotFound from '../shared/entities-not-found';
import { Check, Info, X } from 'lucide-react';

interface ILeaveStatus {
  leaveId: string;
}

const Leaves = () => {
  const navigate = useNavigate();
  const { action, setAction } = useActionStore();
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
  } = useLeaveStore();
  const { onDialogChange } = useDialogStore();
  const { requestLoading: isLoading } = useLoadingStore();
  const { expanded } = useSidebarStore();

  const fetch = async () => {
    const response = await search<ILeave>('leaves', { pageNo, pageSize, query: { status: 'pending', ...filters } });
    if (response) setEntities(response);
  };

  const onSearch = (value: string) => {
    setFilters({ search: value });
  };

  const actionToggle = (value: string) => {
    setFilters({ status: value });
    setAction(value);
  };

  const handleStatusFilter = (value: string) => {
    setFilters({ status: value });
  };

  const approveRejectLeave = async (path: string, leaveId: string) => {
    await create<ILeaveStatus, ILeave>('leaves', { leaveId }, path);
    fetch();
  };

  useEffect(() => {
    fetch();
  }, [pageNo, pageSize, filters]);

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Employees</HeaderPageTitle>
      </Header>
      <div className="h-2"></div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 justify-items-center  gap-4 rounded-t-md px-4 py-3 bg-[#E3E5E7]">
        <DebouncedSearchInput className="w-full" onSearch={onSearch} value={filters?.search} placeholder="Search..." />

        <div className="w-full flex bg-white gap-1 rounded-full relative p-1">
          <span
            className={cn(
              'h-8 z-10 absolute w-[48.5%] duration-300 bg-primary transition-all rounded-full',
              action !== 'actioned' ? '' : 'translate-x-full',
            )}
          ></span>

          <label className="flex z-20 w-full justify-center items-center">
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
          <label className="flex z-20 w-full justify-center items-center">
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
          <Button variant="primary" className="w-max" onClick={() => navigate(Paths.ADD_EMPLOYEE)}>
            Leave Balance
          </Button>
        </div>
      </div>

      {!isLoading ? (
        <Fragment>
          <div
            className={cn(
              'bg-white shadow-lg h-[calc(100dvh-289px)] sm:h-[calc(100dvh-233px)] md:h-[calc(100dvh-233px)] lg:h-[calc(100dvh-182px)] overflow-y-scroll overflow-x-scroll duration-500 transition-all no-scrollbar',
              expanded ? 'w-[calc(100dvw-304px)]' : 'w-[calc(100dvw-144px)]',
            )}
          >
            <table className="md:w-full w-max text-left">
              <thead className="text-[#6D757D] text-sm">
                <tr className="h-14 border-b">
                  <th className="p-2">Employee details</th>
                  <th className="p-2">Duration</th>
                  <th className="p-2">Type</th>
                  <th align="center" className="p-2">
                    {action !== 'pending' ? (
                      <CustomSelect
                        className="w-24"
                        placeholder="Status"
                        options={STATUS_LEAVES}
                        onChange={handleStatusFilter}
                      />
                    ) : (
                      ''
                    )}
                  </th>
                </tr>
              </thead>
              <tbody>
                {entities.map((leave) => (
                  <tr key={leave.id} className="hover:bg-[#F2F2F2]">
                    <td className="p-2">
                      <div className="flex gap-3 items-center">
                        <Avatar className="border border-theme-border">
                          <AvatarImage className="object-cover object-top" src={leave?.createdBy?.imgUrl} />
                          <AvatarFallback>
                            <img className="p-2" src="/images/sidebar-inactive/Employees.svg" />
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col">
                          <span className="text-sm">{leave?.createdBy?.employeeId}</span>
                          <span className="text-xs">{leave?.createdBy?.fullName || 'N/A'}</span>
                        </div>
                      </div>
                    </td>
                    <td className="p-2">
                      <div className="flex items-center gap-3">
                        <img className="w-5 h-5" src="/images/sidebar-inactive/Calendar.svg" />
                        <div className="flex flex-col">
                          <span className="text-sm ">
                            {dateUtil(leave?.fromDate).format('dd MMM')} - {dateUtil(leave?.toDate).format('dd MMM')}
                          </span>
                          <span className="text-xs text-basic">{leave?.reason}</span>
                        </div>
                      </div>
                    </td>

                    <td className="p-2">
                      <div className="flex gap-1 items-center">
                        <span className=" text-sm">{leave?.type || 'N/A'}</span> -
                        <span className=" text-sm">{leave?.duration || 'N/A'}</span>
                      </div>
                    </td>
                    <td align="center">
                      {action === 'pending' ? (
                        <div className="flex gap-3">
                          <div
                            onClick={() => approveRejectLeave('reject', leave?.id)}
                            className="px-4 py-1 rounded-md cursor-pointer bg-white text-red-500"
                          >
                            rejected
                          </div>
                          <div
                            onClick={() => approveRejectLeave('approve', leave?.id)}
                            className="px-4 py-1 rounded-md cursor-pointer bg-green-500 text-white"
                          >
                            approved
                          </div>
                        </div>
                      ) : (
                        <span
                          className={cn(
                            'text-sm px-2 text-white rounded-md flex gap-1 items-center capitalize w-28 py-1',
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
                      )}
                    </td>
                  </tr>
                ))}

                {entities.length === 0 && (
                  <tr>
                    <td align="center" colSpan={4}>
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
    </Fragment>
  );
};

export default Leaves;
