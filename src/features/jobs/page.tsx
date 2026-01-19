import DebouncedSearchInput from '@/components/common/debounced-input';
import FilterSelect from '@/components/common/filter-select';
import Loader from '@/components/common/loaders/loader';
import MultiSelectCheckbox from '@/components/common/multi-select-checkbox';
import SEO from '@/components/common/seo';
import { Table, TableBody, TableData, TableHead, TableHeader, TableRow } from '@/components/common/table';
import { Typography } from '@/components/common/typography';
import { Button } from '@/components/ui/button';
import { Paths } from '@/constants';
import { JOBS_STATUS } from '@/constants/select-options';
import Header, { HeaderPageTitle } from '@/features/shared/header';
import Pagination from '@/features/shared/pagination';
import useMultiSelect from '@/hooks/useMultiSelect';
import { removeBulk, search } from '@/http/generic-api';
import { useDialogStore, useJobsStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { IJobs } from '@/types/jobs';
import cn from '@/utils/cn';
import { Edit, Trash } from 'lucide-react';
import { Fragment, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import Container from '../layouts/container';
import EntitiesNotFound from '../shared/entities-not-found';
import AddEditJobs from './component/add-edit-jobs';
import DeleteJobs from './component/delete-jobs';

const Jobs = () => {
  const { onDialogChange, dialogs } = useDialogStore();
  const { hasPermission } = useUserPermissionsStore();
  const [requestLoading, setRequestLoading] = useState<boolean>(false);
  const navigate = useNavigate();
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
  } = useJobsStore();

  const multiSelect = useMultiSelect(items);
  const [loading, setLoading] = useState<boolean>(false);

  const deleteSelectedItems = async () => {
    if (!multiSelect.selectedCount) {
      toast.error('No jobs selected');
      return;
    }
    const Ids = multiSelect.getSelectedKeys() as string[];

    try {
      if (!hasPermission('jobs', 'bulkDelete')) {
        return;
      }
      setLoading(true);
      const response = await removeBulk('jobs/bulk/delete', { ids: Ids });

      if (response) {
        toast.success('Selected jobs deleted successfully');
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
      if (value === 'all') {
        setFilters({ ...filters, [key]: '' });
      } else {
        setFilters({ ...filters, [key]: value });
      }
    }
  };

  const fetch = async () => {
    try {
      if (!hasPermission('jobs', 'search')) {
        return;
      }
      setRequestLoading(true);
      const response = await search<IJobs>('jobs', {
        pageNo,
        pageSize,
        query: { ...filters },
      });
      if (response) {
        setEntities(response);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setRequestLoading(false);
    }
  };

  const deleteJobs = (id?: string) => {
    onDialogChange('delete-jobs', true, id);
  };

  useEffect(() => {
    fetch();
  }, [pageNo, pageSize, filters]);

  const hasAnyActionPermission = hasPermission('jobs', 'update') || hasPermission('jobs', 'delete');

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Jobs</HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>
      <SEO title="Jobs | Bteam" description="Leave Balance page for Bteam" name="Bteam" type="webapp" />
      <Container pagination={true}>
        {multiSelect.selectedCount === 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 justify-items-center  gap-4 rounded-t-md px-4 py-3 bg-[#E3E5E7]">
            <DebouncedSearchInput
              className="w-full"
              onSearch={(value) => handleFilterChange('search', value)}
              value=""
              placeholder="Search..."
            />
            <FilterSelect
              className="w-full"
              placeholder="Filter"
              options={JOBS_STATUS}
              onChange={(value) => handleFilterChange('status', value)}
            />
            <div className="flex justify-end w-full col-span-1 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-2 items-center ">
              {hasPermission('jobs', 'create') && (
                <Button
                  variant="primary"
                  className="w-max gap-2"
                  onClick={() => {
                    onDialogChange('add-edit-jobs', true, {});
                  }}
                >
                  +Add Jobs
                </Button>
              )}
            </div>
          </div>
        )}
        {multiSelect.selectedCount > 0 && hasPermission('jobs', 'bulkDelete') && (
          <div className="grid grid-cols-1 justify-items-end rounded-t-md h-16 px-4 py-3 bg-[#E3E5E7]">
            <Button variant="destructive" className="w-max text-sm" onClick={deleteSelectedItems}>
              Delete Selected Jobs ({multiSelect.selectedCount})
            </Button>
          </div>
        )}

        <div className="no-scrollbar h-full w-full overflow-auto rounded-b-xl">
          <Table className={cn('w-full hxl:w-full', loading && 'w-full', items?.length <= 0 && 'w-full')}>
            <TableHead>
              <TableRow className="text-xs border-b h-12">
                {hasPermission('jobs', 'bulkDelete') && (
                  <TableHeader className="pl-8 min-w-24 sticky left-0 bg-white">
                    <MultiSelectCheckbox checked={multiSelect.isAllSelected} onCheckedChange={multiSelect.toggleAll} />
                  </TableHeader>
                )}
                <TableHeader 
                className={cn('min-w-24', !hasPermission('jobs', 'bulkDelete') && 'pl-8')}
                >Title</TableHeader>
                <TableHeader className="min-w-32">Qualification</TableHeader>
                <TableHeader className="min-w-32">Skills</TableHeader>
                <TableHeader className="min-w-32">Description</TableHeader>
                <TableHeader className="min-w-32 pl-8">Status</TableHeader>
                {hasAnyActionPermission && <TableHeader className="min-w-20 text-end pr-8 sticky right-0 bg-white">Actions</TableHeader>}
              </TableRow>
            </TableHead>

            <TableBody>
              {loading ? (
                <TableRow>
                  <TableData colSpan={15}>
                    <div className="h-96 flex justify-center items-center">
                      <Loader />
                    </div>
                  </TableData>
                </TableRow>
              ) : (
                items?.map((item) => {
                  return (
                    <TableRow key={item.id} className="hover:bg-[#F2F2F2] group">
                      {hasPermission('jobs', 'bulkDelete') && (
                        <TableData className="pl-8 text-[#4A4949] text-xs capitalize sticky left-0 bg-white group-hover:bg-[#f2f2f2]">
                          <MultiSelectCheckbox
                            checked={multiSelect.isSelected(item)}
                            onCheckedChange={() => multiSelect.toggleItem(item)}
                          />
                        </TableData>
                      )}
                      <TableData 
                      className={cn('text-[#4A4949] text-xs', !hasPermission('jobs', 'bulkDelete') && 'pl-8')}
                      >{item?.title || '--'}</TableData>

                      <TableData className="text-[#4A4949] text-xs">{item?.qualification || '--'}</TableData>
                      <TableData className="text-[#4A4949] text-xs">{item?.skills || '--'}</TableData>
                      <TableData className="text-[#4A4949] text-xs">{item?.description || '--'}</TableData>
                      <TableData className="text-[#4A4949] text-xs pl-8">
                        <Typography
                          variant="table"
                          className={`py-1 rounded-full px-3 text-center ${
                            item?.status === 'open'
                              ? 'bg-green-100 text-green-600'
                              : item?.status === 'closed'
                                ? 'bg-red-100 text-red-500'
                                : item?.status === 'paused'
                                  ? 'bg-yellow-100 text-yellow-600'
                                  : 'bg-gray-100 text-gray-500'
                          }`}
                        >
                          {item?.status || '--'}
                        </Typography>
                      </TableData>
                      {hasAnyActionPermission && (
                        <TableData className="p-2 sticky right-0 bg-white group-hover:bg-[#f2f2f2]">
                          <div className="flex gap-2 justify-end pr-5">
                            {hasPermission('jobs', 'get') && (
                              <Button onClick={() => navigate(Paths.JOBS + '/' + item?.id)} size={'sm'}>
                                View
                              </Button>
                            )}{' '}
                            {hasPermission('jobs', 'update') && (
                              <Button
                                size={'sm'}
                                variant={'outline'}
                                onClick={() => onDialogChange('add-edit-jobs', true, item)}
                                className="border-primary"
                              >
                                <Edit size={16} />
                              </Button>
                            )}
                            {hasPermission('jobs', 'delete') && (
                              <Button
                                size={'sm'}
                                variant={'outline'}
                                className="border-red-500 text-red-500"
                                onClick={(e) => deleteJobs(item?.id)}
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

              {items.length === 0 && !loading && (
                <TableRow>
                  <TableData colSpan={15}>
                    <EntitiesNotFound name="Plans" />
                  </TableData>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </Container>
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
      {dialogs['add-edit-jobs'] && <AddEditJobs refetch={fetch} dialogKey="add-edit-jobs" />}
      {dialogs['delete-jobs'] && <DeleteJobs refetch={fetch} dialogKey="delete-jobs" />}
    </Fragment>
  );
};

export default Jobs;
