import DebouncedSearchInput from '@/components/common/debounced-input';
import Loader from '@/components/common/loaders/loader';
import { Typography } from '@/components/common/typography';
import { Button } from '@/components/ui/button';
import { removeBulk, search } from '@/http/generic-api';
import { useDialogStore, useLeaveRulesStore, useSidebarStore } from '@/stores';
import cn from '@/utils/cn';
import { Edit, Trash } from 'lucide-react';
import { Fragment, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import Header, { HeaderPageTitle } from '../shared/header';
import Pagination from '../shared/pagination';
import AddEditNoticeRule from './components/add-edit-notice-rule';
import { INoticeRule } from '@/types/rules';
import { useActionStore } from './components/toggle-store';
import EntitiesNotFound from '../shared/entities-not-found';
import DeleteRule from './components/delete-rule';
import AddEditMaxRule from './components/add-edit-max-rule';
import SEO from '@/components/common/seo';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import useMultiSelect from '@/hooks/useMultiSelect';
import MultiSelectCheckbox from '@/components/common/multi-select-checkbox';

const LeaveNoticeRule = () => {
  const { expanded } = useSidebarStore();
  const [requestLoading, setRequestLoading] = useState<boolean>(false);
  const { onDialogChange, dialogs } = useDialogStore();
  const { action, setAction } = useActionStore();
  const { hasPermission } = useUserPermissionsStore();
  const {
    entities,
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
  } = useLeaveRulesStore();

  const multiSelect = useMultiSelect(entities);
  const [isLoading, setLoading] = useState<boolean>(false);

  const deleteSelectedItems = async () => {
    if (!multiSelect.selectedCount) {
      toast.error('No leaveRules selected');
      return;
    }
    const Ids = multiSelect.getSelectedKeys() as string[];

    try {
      if (!hasPermission('leaveRules', 'bulkDelete')) {
        return;
      }
      setLoading(true);
      const response = await removeBulk('leaveRules/bulk/delete', { ids: Ids });

      if (response) {
        toast.success('Selected leaveRules deleted successfully');
        multiSelect.clearSelection();
        fetch();
      }
    } catch (error) {
      toast.error('Failed to delete leaveRules');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  // const deleteSelectedItems = () => {
  //   if (!multiSelect.selectedCount) {
  //     toast.error('No leaves rules selected');
  //     return;
  //   }

  //   const Ids = multiSelect.getSelectedData().map((item) => item.id);
  //   multiSelect.clearSelection();
  // };

  const handleFilterChange = (key: keyof typeof filters, value: any) => {
    if (filters[key] !== value) {
      setFilters({ ...filters, [key]: value });
    }
  };

  const actionToggle = (value: string) => {
    setAction(value);
    handleFilterChange('ruleType', value);
  };

  const fetch = async () => {
    try {
      if (!hasPermission('leaveRules', 'search')) {
        return;
      }
      setRequestLoading(true);
      const response = await search<INoticeRule>('leaveRules', {
        pageNo,
        pageSize,
        query: { ruleType: action, ...filters },
      });
      if (response) setEntities(response);
    } catch (error) {
      toast.error('unable to get leave rules');
    } finally {
      setRequestLoading(false);
    }
  };

  useEffect(() => {
    if (hasPermission('leaveRules', 'search')) {
      fetch();
    }
  }, [pageNo, pageSize, filters]);

  useEffect(() => {
    return () => {
      setFilters({});
    };
  }, []);

  const hasAnyActionPermission = hasPermission('leaveRules', 'update') || hasPermission('leaveRules', 'delete');

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>{action === 'noticeRule' ? 'Leave Notice Rule' : 'Leave Max Rule'}</HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>
      <SEO title="Leave Rules | Bteam" description="Leave Rules page for Bteam" name="Bteam" type="webapp" />
      {multiSelect.selectedCount === 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 justify-items-center  gap-4 rounded-t-md px-4 py-3 bg-[#E3E5E7]">
          <DebouncedSearchInput
            className="w-full"
            onSearch={(value) => handleFilterChange('name', value)}
            value={filters?.search}
            placeholder="Search..."
          />

          <div className="w-full h-10 flex bg-white gap-1 rounded-full relative p-1">
            <span
              className={cn(
                'h-8 z-10 absolute w-[48.5%] duration-300 bg-primary transition-all rounded-full',
                action !== 'maxRule' ? '' : 'translate-x-full',
              )}
            ></span>

            <label className="flex z-20 text-sm w-full justify-center items-center">
              <input
                onChange={() => actionToggle('noticeRule')}
                type="radio"
                name="status"
                className="hidden peer"
                defaultChecked={action === 'noticeRule'}
              />
              <span className={cn('transition-colors', action === 'noticeRule' ? 'text-white' : 'text-gray-400')}>
                Notice Rule
              </span>
            </label>
            <label className="flex text-sm z-20 w-full justify-center items-center">
              <input
                onChange={() => actionToggle('maxRule')}
                type="radio"
                name="status"
                className="hidden peer"
                defaultChecked={action === 'maxRule'}
              />
              <span className={cn(action === 'maxRule' ? 'text-white' : 'text-gray-400', 'transition-colors')}>
                Max Rule
              </span>
            </label>
          </div>

          <div className="flex justify-end w-full col-span-1 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-2 items-center">
            {hasPermission('leaveRules', 'create') &&
              (action !== 'maxRule' ? (
                <Button
                  variant="primary"
                  className="w-max"
                  onClick={() => onDialogChange('add-edit-notice-rule', true)}
                >
                  + Add Notice Rule
                </Button>
              ) : (
                <Button variant="primary" className="w-max" onClick={() => onDialogChange('add-edit-max-rule', true)}>
                  + Add Max Rule
                </Button>
              ))}
          </div>
        </div>
      )}

      {multiSelect.selectedCount > 0 && hasPermission('leaveRules', 'bulkDelete') && (
        <div className="grid grid-cols-1 justify-items-end rounded-t-md h-16 px-4 py-3 bg-[#E3E5E7]">
          <Button variant="destructive" className="w-max text-sm" onClick={deleteSelectedItems}>
            Delete Selected Leave rules ({multiSelect.selectedCount})
          </Button>
        </div>
      )}

      {!requestLoading ? (
        <Fragment>
          <div
            className={cn(
              'bg-white shadow-lg h-[calc(100dvh-289px)] sm:h-[calc(100dvh-233px)] md:h-[calc(100dvh-233px)] lg:h-[calc(100dvh-182px)] overflow-y-scroll overflow-x-scroll duration-500 transition-all no-scrollbar',
              expanded ? 'w-[calc(100dvw-304px)]' : 'w-[calc(100dvw-129px)]',
            )}
          >
            {action !== 'maxRule' && (
              <table className="md:w-full w-max">
                <thead className="text-[#a9abac] text-xs">
                  <tr className="h-12 border-b">
                    {hasPermission('leaveRules', 'bulkDelete') && (
                      <th className="pl-5 font-thin">
                        <MultiSelectCheckbox
                          checked={multiSelect.isAllSelected}
                          onCheckedChange={multiSelect.toggleAll}
                        />
                      </th>
                    )}
                    <th align="left" className="pl-5 p-2 font-thin">
                      Name
                    </th>
                    <th align="center" className="p-2 font-thin">
                      Leave Types
                    </th>
                    <th align="center" className="p-2 font-thin text-center">
                      Min Leave Count
                    </th>
                    <th align="center" className="p-2 font-thin text-center">
                      Max Leave Count
                    </th>
                    <th align="center" className="p-2 font-thin text-center">
                      Min Notice (Days)
                    </th>
                    <th align="left" className="p-2 font-thin">
                      Failure Message
                    </th>
                    <th align="center" className="p-2 font-thin">
                      Approval Allowed
                    </th>
                    {hasAnyActionPermission && (
                      <th align="right" className="p-2 pr-5 font-thin md:flex-col lg:flex-row">
                        Actions
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody>
                   {entities && entities.length <= 0 ? (
                    <tr>
                      <td colSpan={9}>
                        <EntitiesNotFound name='Notice Rules' />
                      </td>
                    </tr>
                  ) : (
                  entities?.map((item) => (
                    <tr key={item?.id} className="hover:bg-[#F2F2F2]">
                      {hasPermission('leaveRules', 'bulkDelete') && (
                        <td className="pl-5 p-2">
                          <MultiSelectCheckbox
                            checked={multiSelect.isSelected(item)}
                            onCheckedChange={() => multiSelect.toggleItem(item)}
                          />
                        </td>
                      )}
                      <td align="left" className="p-2 pl-5">
                        <Typography variant="table">{item?.name}</Typography>
                      </td>
                      <td align="center" className="p-2">
                        {item?.leaveTypes?.map((leave, index) => (
                          <Typography key={`leave-${index}`} variant="table">
                            {leave?.name}
                          </Typography>
                        ))}
                      </td>
                      <td align="center" className="p-2 text-center">
                        <Typography variant="table">
                          {item?.minLeaveCount === -1 ? '---' : item?.minLeaveCount}
                        </Typography>
                      </td>
                      <td align="center" className="p-2 text-center">
                        <Typography variant="table">
                          {item?.maxLeaveCount === -1 ? '---' : item?.maxLeaveCount}
                        </Typography>
                      </td>
                      <td align="center" className="p-2 text-center">
                        <Typography variant="table">{item?.minNoticeDays}</Typography>
                      </td>
                      <td align="left" className="p-2 w-3/12 break-words">
                        <Typography variant="table" className="break-words">
                          {item?.failureMessage}
                        </Typography>
                      </td>
                      <td align="center" className="p-2 text-center">
                        <Typography variant="table">{item?.allowManagerApproval ? 'yes' : 'no'}</Typography>
                      </td>

                      {hasAnyActionPermission && (
                        <td align="right" className="pr-4 p-2">
                          <div className="flex justify-end w-full gap-2 md:flex-col lg:flex-row">
                            {hasPermission('leaveRules', 'update') && (
                              <Button
                                size={'sm'}
                                variant={'outline'}
                                className="border-primary"
                                onClick={() => onDialogChange('add-edit-notice-rule', true, item)}
                              >
                                <Edit size={16} />
                              </Button>
                            )}
                            {hasPermission('leaveRules', 'delete') && (
                              <Button
                                size={'sm'}
                                variant={'outline'}
                                className="border-red-500 text-red-500"
                                onClick={() => onDialogChange('delete-rule', true, { id: item?.id })}
                              >
                                <Trash size={16} />
                              </Button>
                            )}
                          </div>
                        </td>
                      )}
                    </tr>
                  ))
                )}
                </tbody>
              </table>
            )}

            {action !== 'noticeRule' && (
              <table className="md:w-full w-max text-left">
                <thead className="text-[#a9abac] text-xs">
                  <tr className="h-12 border-b">
                    {hasPermission('leaveRules', 'bulkDelete') && (
                      <th className="pl-5 font-thin">
                        <MultiSelectCheckbox
                          checked={multiSelect.isAllSelected}
                          onCheckedChange={multiSelect.toggleAll}
                        />
                      </th>
                    )}
                    <th align="left" className="pl-5 p-2 font-thin">
                      Name
                    </th>
                    <th align="center" className="p-1 font-thin">
                      Leave Types
                    </th>
                    <th align="center" className="p-1 font-thin">
                      Min Leave Count
                    </th>
                    <th align="center" className="p-1 font-thin">
                      Max Leave Count
                    </th>
                    <th align="center" className="p-1 font-thin">
                      Max Times(period)
                    </th>
                    <th align="center" className="p-1 font-thin">
                      Weekends Included?
                    </th>
                    <th align="center" className="p-1 font-thin">
                      Holidays Included?
                    </th>
                    <th align="center" className="p-1 font-thin">
                      Failure Message
                    </th>
                    <th align="center" className="p-1 font-thin">
                      Manager Approval
                    </th>
                    {hasAnyActionPermission && (
                      <th align="right" className="p-1 pr-5 font-thin md:flex-col lg:flex-row">
                        Actions
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {entities && entities.length <= 0 ? (
                    <tr>
                      <td colSpan={11}>
                        <EntitiesNotFound name='Max Rules' />
                      </td>
                    </tr>
                  ) : (
                    entities?.map((item) => (
                      <tr key={item?.id} className="hover:bg-[#F2F2F2]">
                        {hasPermission('leaveRules', 'bulkDelete') && (
                          <td className="pl-5 p-2">
                            <MultiSelectCheckbox
                              checked={multiSelect.isSelected(item)}
                              onCheckedChange={() => multiSelect.toggleItem(item)}
                            />
                          </td>
                        )}
                        <td align="left" className="pl-5 p-2">
                          <Typography variant="table">{item?.name}</Typography>
                        </td>
                        <td align="center" className="p-2">
                          <Typography variant="table">
                            <div className="grid grid-cols-1 gap-1">
                              {item?.leaveTypes?.map((leave) => (
                                <Typography variant="table"> {leave?.name} </Typography>
                              ))}
                            </div>
                          </Typography>
                        </td>
                        <td align="center" className="p-2">
                          <Typography variant="table">
                            {item?.minLeaveCount === -1 ? '---' : item?.minLeaveCount}
                          </Typography>
                        </td>
                        <td align="center" className="p-2">
                          <Typography variant="table">
                            {item?.maxLeaveCount === -1 ? '---' : item?.maxLeaveCount}
                          </Typography>
                        </td>
                        <td align="center" className="p-2">
                          <Typography variant="table">
                            {item?.maxTimes}&nbsp;
                            {item.timePeriod && item.timePeriod}
                          </Typography>
                        </td>
                        <td align="center" className="p-2">
                          <Typography variant="table">{item?.includeWeekends ? 'Yes' : 'No'}</Typography>
                        </td>
                        <td align="center" className="p-2">
                          <Typography variant="table">{item?.includeHolidays ? 'Yes' : 'No'}</Typography>
                        </td>
                        <td align="left" className="p-2 w-2/12 break-words">
                          <Typography variant="table">{item?.failureMessage}</Typography>
                        </td>
                        <td align="center" className="p-2">
                          <Typography variant="table">
                            {item?.allowManagerApproval ? 'Required' : 'Not Required'}
                          </Typography>
                        </td>
                        {hasAnyActionPermission && (
                          <td align="right" className="pr-4 p-2">
                            <div className="flex w-full justify-end gap-2 md:flex-col lg:flex-row">
                              {hasPermission('leaveRules', 'update') && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="border-primary"
                                  onClick={() => onDialogChange('add-edit-max-rule', true, item)}
                                >
                                  <Edit size={16} />
                                </Button>
                              )}
                              {hasPermission('leaveRules', 'delete') && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="border-red-500 text-red-500"
                                  onClick={() => onDialogChange('delete-rule', true, { id: item?.id })}
                                >
                                  <Trash size={16} />
                                </Button>
                              )}
                            </div>
                          </td>
                        )}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            )}
          </div>
        </Fragment>
      ) : (
        <Loader />
      )}

      <Pagination
        pageNo={pageNo}
        pageSize={pageSize}
        totalRecords={totalRecords}
        isNextDisabled={isNextDisabled}
        isPrevDisabled={isPrevDisabled}
        setPageNumber={setPageNumber}
        setPageSize={setPageSize}
      />
      {dialogs['add-edit-max-rule'] && <AddEditMaxRule fetchAgain={fetch} dialogKey="add-edit-max-rule" />}
      {dialogs['add-edit-notice-rule'] && <AddEditNoticeRule fetchAgain={fetch} dialogKey="add-edit-notice-rule" />}
      {dialogs['delete-rule'] && <DeleteRule fetchAgain={fetch} dialogKey="delete-rule" />}
    </Fragment>
  );
};

export default LeaveNoticeRule;
