import DebouncedSearchInput from '@/components/common/debounced-input';
import Loader from '@/components/common/loaders/loader';
import { Typography } from '@/components/common/typography';
import { Button } from '@/components/ui/button';
import { search } from '@/http/generic-api';
import { useDialogStore, useManageLeaveTypeStore, useSidebarStore } from '@/stores';
import { ILeaveType } from '@/types/leave-management';
import cn from '@/utils/cn';
import { Edit, Trash } from 'lucide-react';
import { Fragment, useEffect, useState } from 'react';
import Header, { HeaderPageTitle } from '../shared/header';
import Pagination from '../shared/pagination';

const LeaveMaxRule = () => {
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

  const leaverules = [
    {
      id: '1',
      name: 'Annual Leave',
      leaveTypes: ['Paid Leave', 'Unpaid Leave'],
      maxLeaveCount: 20,
      maxTimes: 5,
      weekendsIncluded: true,
      holidaysIncluded: false,
      failureMessage: 'You have reached your annual leave limit.',
      managerApproval: true,
    },
    {
      id: '2',
      name: 'Sick Leave',
      leaveTypes: ['Medical Leave'],
      maxLeaveCount: 10,
      maxTimes: 3,
      weekendsIncluded: false,
      holidaysIncluded: true,
      failureMessage: 'No more sick leave available.',
      managerApproval: false,
    },
    {
      id: '3',
      name: 'Maternity Leave',
      leaveTypes: ['Parental Leave'],
      maxLeaveCount: 90,
      maxTimes: 1,
      weekendsIncluded: true,
      holidaysIncluded: true,
      failureMessage: 'Maternity leave already availed.',
      managerApproval: true,
    },
  ];

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Leave Max Rule</HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-4 2xl:grid-cols-4 justify-items-center gap-4 rounded-t-md px-4 py-3 bg-[#E3E5E7]">
        <DebouncedSearchInput className="w-full" onSearch={onSearch} value={filters?.search} placeholder="Search..." />

        <div className="flex  justify-end w-full col-span-1 sm:col-span-1 lg:col-span-3 items-end">
          <Button variant="primary" className="w-max">
            + Add
          </Button>
        </div>
      </div>

      {!requestLoading ? (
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
                  <th className="pl-5 p-2 font-thin">Name</th>
                  <th className="p-1 font-thin">Leave Types</th>
                  <th className="p-1 font-thin">Max Leave Count</th>
                  <th className="p-1 font-thin">Max Times</th>
                  <th className="p-1 font-thin">Weekends Included?</th>
                  <th className="p-1 font-thin">Holidays Included?</th>
                  <th className="p-1 font-thin">Failure Message</th>
                  <th className="p-1 font-thin">Manager Approval</th>
                  <th className="p-1 font-thin">Actions</th>
                </tr>
              </thead>
              <tbody>
                {leaverules.map((item) => (
                  <tr key={item.id} className="hover:bg-[#F2F2F2]">
                    <td className="pl-5 p-2">
                      <Typography variant="table">{item.name}</Typography>
                    </td>
                    <td className="p-2">
                      <Typography variant="table">{item.leaveTypes.join(', ')}</Typography>
                    </td>
                    <td className="p-2">
                      <Typography variant="table">{item.maxLeaveCount}</Typography>
                    </td>
                    <td className="p-2">
                      <Typography variant="table">{item.maxTimes}</Typography>
                    </td>
                    <td className="p-2">
                      <Typography variant="table">{item.weekendsIncluded ? 'Yes' : 'No'}</Typography>
                    </td>
                    <td className="p-2">
                      <Typography variant="table">{item.holidaysIncluded ? 'Yes' : 'No'}</Typography>
                    </td>
                    <td className="p-2">
                      <Typography variant="table">{item.failureMessage}</Typography>
                    </td>
                    <td className="p-2">
                      <Typography variant="table">{item.managerApproval ? 'Required' : 'Not Required'}</Typography>
                    </td>
                    <td className="pl-3 p-2">
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" className="border-orange-400">
                          <Edit size={16} />
                        </Button>
                        <Button size="sm" variant="outline" className="border-red-500 text-red-500">
                          <Trash size={16} />
                        </Button>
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
    </Fragment>
  );
};

export default LeaveMaxRule;
