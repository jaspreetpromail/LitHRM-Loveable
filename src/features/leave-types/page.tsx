import { Fragment, useEffect, useState } from 'react';
import Header, { HeaderPageTitle } from '../shared/header';
import DebouncedSearchInput from '@/components/common/debounced-input';
import FilterSelect from '@/components/common/filter-select';
import { useDialogStore, useManageLeaveTypeStore, useSidebarStore } from '@/stores';
import Pagination from '../shared/pagination';
import { search } from '@/http/generic-api';
import cn from '@/utils/cn';
import { Typography } from '@/components/common/typography';
import Loader from '@/components/common/loaders/loader';
import { Button } from '@/components/ui/button';
import { ILeaveType } from '@/types/leave-management';
import DeleteLeaveType from './components/delete-leave-type';
import AddEditLeaveTypesForm from './components/add-edit-leavetypes.form';

const LeaveBalence = () => {
  const { expanded } = useSidebarStore();
  const [requestLoading, setRequestLoading] = useState<boolean>(false);
  const { onDialogChange } = useDialogStore();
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
  } = useManageLeaveTypeStore();

  const onSearch = (value: string) => {
    setFilters({ name: value });
  };

  const addLeaveType = () => {
    onDialogChange('addEditLeave', true);
  };

  const leaveTypesEdit = (leavetypeItem:ILeaveType)=>{
    onDialogChange('addEditLeave', true, leavetypeItem);

  }

  const deleteLeaveType = (id: string) => {
    onDialogChange('deleteLeave', true, id);
  };

  const fetch = async () => {
    try {
      setRequestLoading(true);
      const response = await search<ILeaveType>('leaveTypes', {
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
    fetch();
  }, [pageNo, pageSize, filters]);
  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Leave Types</HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-4 2xl:grid-cols-4 justify-items-center gap-4 rounded-t-md px-4 py-3 bg-[#E3E5E7]">
        <DebouncedSearchInput className="w-full" onSearch={onSearch} value={filters?.search} placeholder="Search..." />

        <div className="flex  justify-end w-full col-span-1 sm:col-span-1 lg:col-span-3 items-end">
          <Button variant="primary" className="w-max" onClick={() => addLeaveType()}>
            + Add Leave Type
          </Button>
        </div>
      </div>
      <div>
      {!requestLoading ? (
        <Fragment>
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
                  <th className="px-2 font-thin text-center">Salry Deduction</th>
                  <th className="px-2 font-thin text-center">Leave Allowance</th>
                  <th className="px-2 font-thin text-center">Without Pay</th>
                  <th className="px-2 text-center font-thin pr-5">Work Frome Home</th>
                  <th className="px-2 text-center font-thin pr-5">No Leave Date</th>
                  <th className="px-2 text-center font-thin  pr-5">Allowed On Past Date</th>
                  <th className="px-2 text-center font-thin pr-5">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items?.map((item) => (
                  <tr key={item.id} className="hover:bg-[#F2F2F2]">
                    <td className="p-2 w-max">
                      <Typography variant="table" className="w-max">
                        {item?.name || 'N/a'}
                      </Typography>
                    </td>
                    <td className="p-2 w-max text-center">
                      <Typography variant="table" className="w-max">
                        {item?.salaryDeductionMultiplier }
                      </Typography>
                    </td>
                    <td className="p-2 w-max text-center">
                      <Typography variant="table" className="w-max">
                        {item?.multiplyingFactorForLeaveAllowance }
                      </Typography>
                    </td>
                    <td className="p-2 w-max text-center">
                      <Typography variant="table" className="w-max">
                        {item?.isWithoutPay ? 'YES' : 'NO'}
                      </Typography>
                    </td>
                    <td className="p-2 w-max text-center">
                      <Typography variant="table" className="w-max">
                        {item?.isWFH ? 'YES' : 'NO'}
                      </Typography>
                    </td>
                    <td className="p-2 w-max text-center">
                      <Typography variant="table" className="w-max">
                        {item?.isAllowedOnNoLeaveDate ? 'YES' : 'NO'}
                      </Typography>
                    </td>
                    <td className="p-2 w-max text-center">
                      <Typography variant="table" className="w-max ">
                        {item?.isAllowedOnPastDate ? 'YES' : 'NO'}
                      </Typography>
                    </td>

                    <td className=" p-2 w-max text-center ">
                      <div className='  flex justify-center items-center gap-2'>
                      <img
                        className="h-3 w-3 cursor-pointer"
                        src="/images/edit.svg"
                        alt="edit-button"
                        onClick={(e) => {
                          e.stopPropagation();
                          leaveTypesEdit(item);
                        }}
                      />
                      <img
                        className="h-3 w-3 cursor-pointer"
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteLeaveType(item?.id);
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
        </Fragment>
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

    

      <DeleteLeaveType dialogKey="deleteLeave" refetch={fetch} />
      <AddEditLeaveTypesForm dialogKey="addEditLeave" refetch={fetch} />
    </Fragment>
  );
};

export default LeaveBalence;
