import DebouncedSearchInput from '@/components/common/debounced-input';
import Loader from '@/components/common/loaders/loader';
import { Typography } from '@/components/common/typography';
import { Button } from '@/components/ui/button';
import { useDialogStore, useManageLeaveTypeStore, useSidebarStore } from '@/stores';
import cn from '@/utils/cn';
import { Edit, Trash } from 'lucide-react';
import { Fragment, useState } from 'react';
import Header, { HeaderPageTitle } from '../shared/header';
import Pagination from '../shared/pagination';
import AddEditMaxRule from './components/add-edit-max-rule';
import AddEditNoticeRule from './components/add-edit-notice-rule';
import DeleteMaxRule from './components/delete-max-rule';
import DeleteNoticeRule from './components/delete-notice-rule';

const LeaveNoticeRule = () => {
  const { expanded } = useSidebarStore();
  const [requestLoading, setRequestLoading] = useState<boolean>(false);
  const { onDialogChange } = useDialogStore();
  const [action, setAction] = useState('notice-rule');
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

  const actionToggle = (value: string) => {
    setFilters({ status: value });
    setAction(value);
  };

  const fetchAgain = () => {
    fetchAgain();
  };

  const deleteNoticeRule = (id: string) => {
    onDialogChange('deleteNoticeRule', true, id);
  };

  const deleteMaxRule = (id: string) => {
    onDialogChange('deleteMaxRule', true, id);
  };

  const leaveNotice = [
    {
      id: 1,
      name: 'Annual Leave Rule',
      leaveTypes: 'Sick Leave',
      maxLeaveCount: 10,
      minNoticeDays: 2,
      failureMessage: "You need to give at least 2 days' notice.",
      approvalAllowed: 'Yes',
    },
    {
      id: 2,
      name: 'Emergency Leave Rule',
      leaveTypes: 'Emergency Leave',
      maxLeaveCount: 5,
      minNoticeDays: 0,
      failureMessage: 'No notice required for emergency leave.',
      approvalAllowed: 'No',
    },
  ];

  const leaverules = [
    {
      id: '1',
      name: 'Annual Leave',
      leaveTypes: 'Paid Leave',
      maxLeaveCount: 20,
      maxTimes: 5,
      weekendsIncluded: true,
      holidaysIncluded: false,
      failureMessage: 'You have reached your annual leave limit.',
      managerApproval: 'Yes',
    },
    {
      id: '2',
      name: 'Sick Leave',
      leaveTypes: 'Medical Leave',
      maxLeaveCount: 10,
      maxTimes: 3,
      weekendsIncluded: false,
      holidaysIncluded: true,
      failureMessage: 'No more sick leave available.',
      managerApproval: 'No',
    },
    {
      id: '3',
      name: 'Maternity Leave',
      leaveTypes: 'Parental Leave',
      maxLeaveCount: 90,
      maxTimes: 1,
      weekendsIncluded: true,
      holidaysIncluded: true,
      failureMessage: 'Maternity leave already availed.',
      managerApproval: 'Yes',
    },
  ];

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>{action === 'notice-rule' ? 'Leave Notice Rule' : 'Leave Max Rule'}</HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 justify-items-center  gap-4 rounded-t-md px-4 py-3 bg-[#E3E5E7]">
        <DebouncedSearchInput className="w-full" onSearch={onSearch} value={filters?.search} placeholder="Search..." />

        <div className="w-full h-10 flex bg-white gap-1 rounded-full relative p-1">
          <span
            className={cn(
              'h-8 z-10 absolute w-[48.5%] duration-300 bg-primary transition-all rounded-full',
              action !== 'max-Rule' ? '' : 'translate-x-full',
            )}
          ></span>

          <label className="flex z-20 text-sm w-full justify-center items-center">
            <input
              onChange={() => actionToggle('notice-rule')}
              type="radio"
              name="status"
              className="hidden peer"
              defaultChecked={action === 'notice-rule'}
            />
            <span className={cn('transition-colors', action === 'notice-rule' ? 'text-white' : 'text-gray-400')}>
              Notice Rule
            </span>
          </label>
          <label className="flex text-sm z-20 w-full justify-center items-center">
            <input
              onChange={() => actionToggle('max-Rule')}
              type="radio"
              name="status"
              className="hidden peer"
              defaultChecked={action === 'max-Rule'}
            />
            <span className={cn(action === 'max-Rule' ? 'text-white' : 'text-gray-400', 'transition-colors')}>
              Max Rule
            </span>
          </label>
        </div>

        <div className="flex justify-end w-full col-span-1 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-2 items-center ">
          {action !== 'max-Rule' && (
            <Button variant="primary" className="w-max" onClick={() => onDialogChange('add-edit-notice-rule',true)}>
            + Add Notice Rule
            </Button>
          )}

          {action !== 'notice-rule' && (
            <Button variant="primary" className="w-max" onClick={() => onDialogChange('add-edit-max-rule',true)}>
            + Add Max rule
            </Button>
          )}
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
            {action !== 'max-Rule' && (
              <table className="md:w-full w-max text-left">
                <thead className="text-[#a9abac] text-xs">
                  <tr className="h-12 border-b">
                    <th className="pl-5 font-thin">Name</th>
                    <th className="p-2 font-thin">Leave Types</th>
                    <th className="p-2 font-thin text-center">Max Leave Count</th>
                    <th className="p-2 font-thin text-center">Min Notice (Days)</th>
                    <th className="p-2 font-thin">Failure Message</th>
                    <th className="p-2 font-thin">Approval Allowed</th>
                    <th className="p-2 font-thin">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {leaveNotice.map((item) => (
                    <tr key={item.id} className="hover:bg-[#F2F2F2]">
                      <td className="p-2 pl-5">
                        <Typography variant="table">{item.name}</Typography>
                      </td>
                      <td className="p-2">
                        <Typography variant="table">{item.leaveTypes}</Typography>
                      </td>
                      <td className="p-2 text-center">
                        <Typography variant="table">{item.maxLeaveCount}</Typography>
                      </td>
                      <td className="p-2 text-center">
                        <Typography variant="table">{item.minNoticeDays}</Typography>
                      </td>
                      <td className="p-2 w-32">
                        <Typography variant="table" className="break-words">
                          {item.failureMessage}
                        </Typography>
                      </td>
                      <td className="p-2 text-center">
                        <Typography variant="table">{item.approvalAllowed}</Typography>
                      </td>
                      <td className="pl-3 p-2">
                        <div className="flex gap-2">
                          <Button
                            size={'sm'}
                            variant={'outline'}
                            className="border-orange-400"
                            onClick={() =>onDialogChange('add-edit-notice-rule', true, {id:item.id})}
                          >
                            <Edit size={16} />
                          </Button>
                          <Button
                            size={'sm'}
                            variant={'outline'}
                            className="border-red-500 text-red-500"
                            onClick={() => deleteNoticeRule(item.id.toString())}
                          >
                            <Trash size={16} />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {action !== 'notice-rule' && (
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
                        <Typography variant="table">{item.leaveTypes}</Typography>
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
                          <Button
                            size="sm"
                            variant="outline"
                            className="border-orange-400"
                            onClick={() => onDialogChange('add-edit-max-rule', true, {id:item.id})}
                          >
                            <Edit size={16} />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="border-red-500 text-red-500"
                            onClick={() => deleteMaxRule(item.id.toString())}
                          >
                            <Trash size={16} />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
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
      <AddEditMaxRule fetchAgain={fetchAgain} dialogKey="add-edit-max-rule" />
      <AddEditNoticeRule fetchAgain={fetchAgain} dialogKey="add-edit-notice-rule" />
      <DeleteNoticeRule fetchAgain={fetchAgain} dialogKey="deleteNoticeRule" />
      <DeleteMaxRule fetchAgain={fetchAgain} dialogKey="deleteMaxRule" />
    </Fragment>
  );
};

export default LeaveNoticeRule;
