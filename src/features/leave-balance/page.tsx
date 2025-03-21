import { Fragment, useEffect, useState } from 'react';
import Header, { HeaderPageTitle } from '../shared/header';
import DebouncedSearchInput from '@/components/common/debounced-input';
import { Button } from '@/components/ui/button';
import { useDialogStore, useLeaveBalanceStore, useLeaveTypeStore, useSidebarStore } from '@/stores';
import { ILeaveBalance, ILeaveType } from '@/types/leave-management';
import { search } from '@/http/generic-api';
import Pagination from '../shared/pagination';
import Loader from '@/components/common/loaders/loader';
import cn from '@/utils/cn';
import { Typography } from '@/components/common/typography';
import FilterSelect from '@/components/common/filter-select';
import { LoadingSkeleton } from '../rating-management/components/add-ratings';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import DeleteLeaveBalance from './component/delete-leave-balance';
import AddEditLeaveBalanceForm from './component/add-edit-leavebalance-form';
import { dateUtil } from '@/utils/date';
const LeaveBalence = () => {
  const { expanded } = useSidebarStore();
  const [requestLoading, setRequestLoading] = useState<boolean>(false);
  const { onDialogChange } = useDialogStore();
  const { entities: leaveType, setEntities: setLeaveType } = useLeaveTypeStore();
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
  } = useLeaveBalanceStore();

  const onSearch = (value: string) => {
    setFilters({ employeeName: value });
  };

  const leaveTypeOptions = [
    ...(leaveType?.map((item) => ({ value: item?.id, label: item?.name })) || []),
    { value: 'all', label: 'All' },
  ];

  const leaveBalenceAdd = () => {
    onDialogChange('addEditBalance', true);
  };
  const leaveBalenceEdit = (leaveBalenceItem: ILeaveBalance) => {
    onDialogChange('addEditBalance', true, leaveBalenceItem);
  };

  const leaveBalenceDelete = (id: string) => {
    onDialogChange('deleteBalance', true, id);
  };

  const onSelectChange = (value: string) => {
    if (value === 'all') {
      setFilters({});
      return;
    }

    setFilters({ ...filters, leaveTypeId: value });
  };

  const fetchLeaveType = async () => {
    try {
      setRequestLoading(true);
      const response = await search<ILeaveType>('leaveTypes', {
        serverPaging: false,
      });
      if (response) {
        setLeaveType(response);
      }
    } catch (error) {
      console.log('error', error);
    } finally {
      setRequestLoading(false);
    }
  };

  const fetch = async () => {
    try {
      setRequestLoading(true);
      const response = await search<ILeaveBalance>('leaveBalances', {
        pageNo,
        pageSize,
        query: { ...filters },
      });
      if (response) {
        setEntities(response);
      }
    } catch (error) {
      console.log('error', error);
    } finally {
      setRequestLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaveType();
  }, []);

  useEffect(() => {
    fetch();
  }, [pageNo, pageSize, filters]);

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Leave Balance</HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 justify-items-center  gap-4 rounded-t-md px-4 py-3 bg-[#E3E5E7]">
        <DebouncedSearchInput
          className="w-full"
          onSearch={onSearch}
          value={filters.employeeName}
          placeholder="Search..."
        />
        <FilterSelect className="w-full" placeholder="Filter" options={leaveTypeOptions} onChange={onSelectChange} />

        <div className="flex justify-end w-full col-span-1 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-2 items-center ">
          <Button variant="primary" className="w-max gap-2" onClick={leaveBalenceAdd}>
            <img src="public/images/Frame.svg" className="h-4 w-4" />
            +Add Leave Balence
          </Button>
        </div>
      </div>

      <div>
        {!requestLoading ? (
          <div
            className={cn(
              'bg-white shadow-lg h-[calc(100dvh-289px)] sm:h-[calc(100dvh-233px)] md:h-[calc(100dvh-233px)] lg:h-[calc(100dvh-182px)] overflow-y-scroll overflow-x-scroll duration-500 transition-all no-scrollbar',
              expanded ? 'w-[calc(100dvw-304px)]' : 'w-[calc(100dvw-129px)]',
            )}
          >
            <table className="md:w-full text-left">
              <thead className="text-[#a9abac] text-xs">
                <tr className="h-12 border-b">
                  <th className="pl-6 font-thin">Name</th>
                  <th className="px-2 font-thin">Employee Type</th>
                  <th className="px-2 font-thin text-center">Leave Type</th>
                  <th className="px-2 text-center font-thin pr-5">Total Leave</th>
                  <th className="px-2 text-center font-thin pr-5">Remaning Leave</th>
                  <th className="px-2 text-center font-thin pr-5">Valid From</th>
                  <th className="px-2 text-center font-thin pr-5">Valid To</th>
                  <th className="px-2 text-center font-thin pr-5">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items?.map((item) => (
                  <tr key={item.id} className="hover:bg-[#F2F2F2]">
                    <td className="pl-6 pr-2">
                      <div className="flex gap-3 items-center">
                        <Avatar className="border border-theme-border">
                          <AvatarImage className="object-cover object-top" src={item?.employee?.imgUrl} />
                          <AvatarFallback>
                            <img className="p-2" src="/images/sidebar-inactive/Employees.svg" />
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col">
                          <Typography variant="small" className=" font-bold">
                            {item?.employee?.employeeId}
                          </Typography>
                          <Typography variant="table">{item?.employee?.fullName || 'N/A'}</Typography>
                        </div>
                      </div>
                    </td>

                    <td className="p-2 w-max">
                      <Typography variant="table" className="w-max">
                        {item?.employee?.employeeType || 'N/a'}
                      </Typography>
                    </td>
                    <td className="p-2 w-max text-center">
                      <Typography variant="table" className="w-max">
                        {item?.leaveType?.name || 'N/a'}
                      </Typography>
                    </td>
                    <td className="p-2 w-max text-center">
                      <Typography variant="table" className="w-max">
                        {item?.total || 'N/a'}
                      </Typography>
                    </td>
                    <td className="p-2 w-max text-center">
                    <Typography variant="table" className="w-max">
                        {item?.remaining || 'N/a'}
                      </Typography>
                 
                    </td>
                    <td className="p-2 w-max text-center">
                    <div className='flex items-center gap-2'>
                   <img className="w-4 h-4" src="/images/sidebar-inactive/Calendar.svg" />
                   <Typography variant="table" className="w-max">
                        { dateUtil(item?.validFrom).format("dd-MM-yyyy")  || 'N/a'}
                      </Typography>
                   </div>
                     
                    </td>
                    <td className="p-2 w-max text-center">
                    <div className='flex items-center gap-2'>
                   <img className="w-4 h-4" src="/images/sidebar-inactive/Calendar.svg" />
                   <Typography variant="table" className="w-max">
                        {dateUtil(item?.validTo).format("dd-MM-yyyy") || 'N/a'}
                      </Typography>
                   </div>
                     
                    </td>

                    <td className=" p-2 w-max text-center ">
                      <div className='  flex justify-center items-center gap-2'>
                      <img
                        className="h-3 w-3 cursor-pointer"
                        src="/images/edit.svg"
                        alt="edit-button"
                        onClick={(e) => {
                          e.stopPropagation();
                          leaveBalenceEdit(item);
                        }}
                      />
                      <img
                        className="h-3 w-3 cursor-pointer"
                        onClick={(e) => {
                          e.stopPropagation();
                          leaveBalenceDelete(item?.id);
                        }}
                        src="/images/trash.svg"
                        alt=""
                      />
                      </div>
                     
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Loader />
        )}

        {!requestLoading && (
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
      </div>

      <DeleteLeaveBalance dialogKey="deleteBalance" refetch={fetch} />
      <AddEditLeaveBalanceForm dialogKey="addEditBalance" refetch={fetch} />
    </Fragment>
  );
};

export default LeaveBalence;
