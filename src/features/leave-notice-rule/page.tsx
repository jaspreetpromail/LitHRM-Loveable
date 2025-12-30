import DebouncedSearchInput from '@/components/common/debounced-input';
import Loader from '@/components/common/loaders/loader';
import MultiSelectCheckbox from '@/components/common/multi-select-checkbox';
import SEO from '@/components/common/seo';
import { Table, TableBody, TableData, TableHead, TableHeader, TableRow } from '@/components/common/table';
import { Typography } from '@/components/common/typography';
import { Button } from '@/components/ui/button';
import useMultiSelect from '@/hooks/useMultiSelect';
import { removeBulk, search } from '@/http/generic-api';
import { useDialogStore, useLeaveRulesStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { INoticeRule } from '@/types/rules';
import cn from '@/utils/cn';
import { Edit, Trash } from 'lucide-react';
import { Fragment, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import Container from '../layouts/container';
import EntitiesNotFound from '../shared/entities-not-found';
import Header, { HeaderPageTitle } from '../shared/header';
import Pagination from '../shared/pagination';
import AddEditMaxRule from './components/add-edit-max-rule';
import AddEditNoticeRule from './components/add-edit-notice-rule';
import DeleteRule from './components/delete-rule';
import { useActionStore } from './components/toggle-store';

const LeaveNoticeRule = () => {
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
  const [loading, setLoading] = useState<boolean>(false);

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
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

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
      toast.error(error instanceof Error ? error.message : String(error));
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
      <Container pagination={true}>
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

        {action !== 'maxRule' && (
          <div className="no-scrollbar h-full w-full overflow-auto rounded-b-xl">
            <Table className={cn('w-full hxl:w-full', loading && 'w-full', entities?.length <= 0 && 'w-full')}>
              <TableHead>
                <TableRow className="text-xs border-b h-12">
                  {hasPermission('leaveRules', 'bulkDelete') && (
                  <TableHeader className="pl-8 min-w-20 sticky left-0 bg-white">
                      <MultiSelectCheckbox
                        checked={multiSelect.isAllSelected}
                        onCheckedChange={multiSelect.toggleAll}
                      />
                    </TableHeader>
                  )}
                  <TableHeader 
                  className={cn('min-w-32', !hasPermission('leaveRules', 'bulkDelete') && 'pl-8')}
                  >Name</TableHeader>
                  <TableHeader className="min-w-32">Leave Types</TableHeader>
                  <TableHeader className="min-w-32">Min Leave Count</TableHeader>
                  <TableHeader className="min-w-32">Max Leave Count</TableHeader>
                  <TableHeader className="min-w-32">Min Notice (Days)</TableHeader>
                  <TableHeader className="min-w-32">Failure Message</TableHeader>
                  <TableHeader className="min-w-32">Approval Allowed</TableHeader>
                  {hasAnyActionPermission && <TableHeader className="min-w-32 text-end pr-8 sticky right-0 bg-white">Actions</TableHeader>}
                </TableRow>
              </TableHead>

              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableData colSpan={9}>
                      <div className="h-96 flex justify-center items-center">
                        <Loader />
                      </div>
                    </TableData>
                  </TableRow>
                ) : (
                  entities?.map((item) => {
                    return (
                      <TableRow key={item.id} className="hover:bg-[#F2F2F2] group">
                        {hasPermission('leaveRules', 'bulkDelete') && (
                          <TableData className="pl-8 text-[#4A4949] text-xs capitalize sticky left-0 bg-white group-hover:bg-[#f2f2f2]">
                            <MultiSelectCheckbox
                              checked={multiSelect.isSelected(item)}
                              onCheckedChange={() => multiSelect.toggleItem(item)}
                            />
                          </TableData>
                        )}
                        <TableData 
                        className={cn('text-[#4A4949] text-xs', !hasPermission('leaveRules', 'bulkDelete') && 'pl-8')}
                        >
                          <Typography variant="table">{item?.name}</Typography>
                        </TableData>

                        <TableData className="text-[#4A4949] text-xs">
                          {item?.leaveTypes?.map((leave, index) => (
                            <Typography key={`leave-${index}`} variant="table">
                              {leave?.name}
                            </Typography>
                          ))}
                        </TableData>
                        <TableData className="text-[#4A4949] text-xs">
                          {item?.minLeaveCount === -1 ? '---' : item?.minLeaveCount}
                        </TableData>

                        <TableData className="text-[#4A4949] text-xs">
                          {item?.maxLeaveCount === -1 ? '---' : item?.maxLeaveCount}
                        </TableData>

                        <TableData className="text-[#4A4949] text-xs">{item?.minNoticeDays}</TableData>

                        <TableData className="text-[#4A4949] text-xs max-w-48 break-words">
                          {item?.failureMessage}
                        </TableData>

                        <TableData className="text-[#4A4949] text-xs">
                          {item?.allowManagerApproval ? 'yes' : 'no'}
                        </TableData>
                        {hasAnyActionPermission && (
                          <TableData className="p-2 sticky right-0 bg-white group-hover:bg-[#f2f2f2]">
                            <div className="flex justify-end w-full pr-5 gap-2 md:flex-col lg:flex-row">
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
                          </TableData>
                        )}
                      </TableRow>
                    );
                  })
                )}

                {entities.length === 0 && !loading && (
                  <TableRow>
                    <TableData colSpan={9}>
                      <EntitiesNotFound name="Notice Rule" />
                    </TableData>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        )}

        {action !== 'noticeRule' && (
          <div className="no-scrollbar h-full w-full overflow-auto rounded-b-xl">
            <Table className={cn('w-max hxl:w-full', loading && 'w-full', entities?.length <= 0 && 'w-full')}>
              <TableHead>
                <TableRow className="text-xs border-b h-12">
                  {hasPermission('leaveRules', 'bulkDelete') && (
                  <TableHeader className="pl-8 min-w-20 sticky left-0 bg-white">
                      <MultiSelectCheckbox
                        checked={multiSelect.isAllSelected}
                        onCheckedChange={multiSelect.toggleAll}
                      />
                    </TableHeader>
                  )}
                  <TableHeader 
                  className={cn('min-w-20', !hasPermission('leaveRules', 'bulkDelete') && 'pl-8')}
                  >Name</TableHeader>
                  <TableHeader className="min-w-32">Leave Types</TableHeader>
                  <TableHeader className="min-w-32">Min Leave Count</TableHeader>
                  <TableHeader className="min-w-32">Max Leave Count</TableHeader>
                  <TableHeader className="min-w-32">Max Times(period)</TableHeader>
                  <TableHeader className="min-w-32">Weekends Included?</TableHeader>
                  <TableHeader className="min-w-32">Holidays Included?</TableHeader>
                  <TableHeader className="min-w-32">Failure Message</TableHeader>
                  <TableHeader className="min-w-32">Manager Approval</TableHeader>
                  {hasAnyActionPermission && <TableHeader className="min-w-32 text-end pr-8 sticky right-0 bg-white">Actions</TableHeader>}
                </TableRow>
              </TableHead>

              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableData colSpan={11}>
                      <div className="h-96 flex justify-center items-center">
                        <Loader />
                      </div>
                    </TableData>
                  </TableRow>
                ) : (
                  entities?.map((item) => {
                    return (
                      <TableRow key={item.id} className="hover:bg-[#F2F2F2] group">
                        {hasPermission('leaveRules', 'bulkDelete') && (
                          <TableData className="pl-8 text-[#4A4949] text-xs capitalize sticky left-0 bg-white group-hover:bg-[#f2f2f2]">
                            <MultiSelectCheckbox
                              checked={multiSelect.isSelected(item)}
                              onCheckedChange={() => multiSelect.toggleItem(item)}
                            />
                          </TableData>
                        )}
                        <TableData 
                        className={cn('text-[#4A4949] text-xs', !hasPermission('leaveRules', 'bulkDelete') && 'pl-8')}
                        >{item?.name}</TableData>

                        <TableData className="text-[#4A4949] text-xs">
                          <div className="grid grid-cols-1 gap-1">
                            {item?.leaveTypes?.map((leave) => <Typography variant="table"> {leave?.name} </Typography>)}
                          </div>
                        </TableData>
                        <TableData className="text-[#4A4949] text-xs">
                          {item?.minLeaveCount === -1 ? '---' : item?.minLeaveCount}
                        </TableData>
                        <TableData className="text-[#4A4949] text-xs">
                          {item?.maxLeaveCount === -1 ? '---' : item?.maxLeaveCount}
                        </TableData>

                        <TableData className="text-[#4A4949] text-xs">
                          {item?.maxTimes}&nbsp;
                          {item.timePeriod && item.timePeriod}
                        </TableData>

                        <TableData className="text-[#4A4949] text-xs">{item?.includeWeekends ? 'Yes' : 'No'}</TableData>

                        <TableData className="text-[#4A4949] text-xs">{item?.includeHolidays ? 'Yes' : 'No'}</TableData>
                        <TableData className="text-[#4A4949] text-xs max-w-48 break-words">
                          {item?.failureMessage}
                        </TableData>

                        <TableData className="text-[#4A4949] text-xs">
                          {item?.allowManagerApproval ? 'Required' : 'Not Required'}
                        </TableData>

                        {hasAnyActionPermission && (
                          <TableData className="pr-8 p-2 sticky right-0 bg-white group-hover:bg-[#f2f2f2]">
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
                          </TableData>
                        )}
                      </TableRow>
                    );
                  })
                )}

                {entities.length === 0 && !loading && (
                  <TableRow>
                    <TableData colSpan={11}>
                      <EntitiesNotFound name="Max Rule" />
                    </TableData>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        )}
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
      {dialogs['add-edit-max-rule'] && <AddEditMaxRule fetchAgain={fetch} dialogKey="add-edit-max-rule" />}
      {dialogs['add-edit-notice-rule'] && <AddEditNoticeRule fetchAgain={fetch} dialogKey="add-edit-notice-rule" />}
      {dialogs['delete-rule'] && <DeleteRule fetchAgain={fetch} dialogKey="delete-rule" />}
    </Fragment>
  );
};

export default LeaveNoticeRule;
