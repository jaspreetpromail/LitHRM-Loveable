import { Fragment, useEffect, useState } from 'react';
import Header, { HeaderPageTitle } from '../shared/header';
import DebouncedSearchInput from '@/components/common/debounced-input';
import FilterSelect from '@/components/common/filter-select';
import { useLeaveTypeStore, useSidebarStore } from '@/stores';
import Pagination from '../shared/pagination';
import { search } from '@/http/generic-api';
import cn from '@/utils/cn';
import { Typography } from '@/components/common/typography';
import Loader from '@/components/common/loaders/loader';
import { ILeaveTypes } from '@/types/leave-management';

const filterOptions = [
  { value: '1', label: 'first' },
  { value: '2', label: 'second' },
  { value: '3', label: 'third' },
];

const LeaveBalence = () => {
  const { expanded } = useSidebarStore();
  const [requestLoading, setRequestLoading] = useState<boolean>(false);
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
  } = useLeaveTypeStore();

  const onSearch = (value: string) => {
    setFilters({ name: value });
  };

  const fetch = async () => {
    try {
      setRequestLoading(true);
      const response = await search<ILeaveTypes>('leaveTypes', {
        pageNo,
        pageSize,
        query: { ...filters },
      });
      console.log('response', response);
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
        <FilterSelect className="w-full" placeholder="Filters" options={filterOptions} onChange={() => {}} />
        {/* {loading ? (
          <LoadingSkeleton />
        ) : (
          <FilterSelect
            className="w-full"
            disabled={!filters['departmentName'] || filters['departmentName'] === 'all'}
            placeholder="Filter By Designation"
            options={designationOptions}
            onChange={onDesSelectChange}
          />
        )} */}

        {/* <div className="flex justify-end w-full col-span-1 sm:col-span-1 md:col-span-2 lg:col-span-1 xl:col-span-1 items-end">
          <Button variant="primary" className="w-max" onClick={() => addRatings()}>
            + Add Ratings
          </Button>
        </div> */}
      </div>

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
                  <th className="px-2 font-thin">Salry Deduction</th>
                  <th className="px-2 font-thin">Leave Allowance</th>
                  <th className="px-2 font-thin text-center">Without Pay</th>
                  <th className="px-2 text-center font-thin pr-5">Work Frome Home</th>
                  <th className="px-2 text-center font-thin pr-5">No Leave Date</th>
                  <th className="px-2 text-center font-thin  pr-5">Past Date</th>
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
                    <td className="p-2 w-max">
                      <Typography variant="table" className="w-max">
                        {item?.salaryDeductionMultiplier || 'N/a'}
                      </Typography>
                    </td>
                    <td className="p-2 w-max">
                      <Typography variant="table" className="w-max">
                        {item?.multiplyingFactorForLeaveAllowance || 'N/a'}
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

                    <td className="pr-10 p-3 flex justify-end items-end">
                      <img className="h-3 w-3 cursor-pointer" src="/images/trash.svg" alt="" />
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
    </Fragment>
  );
};

export default LeaveBalence;
