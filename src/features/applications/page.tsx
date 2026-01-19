import DebouncedSearchInput from '@/components/common/debounced-input';
import Loader from '@/components/common/loaders/loader';
import MultiSelectCheckbox from '@/components/common/multi-select-checkbox';
import SEO from '@/components/common/seo';
import { Table, TableBody, TableData, TableHead, TableHeader, TableRow } from '@/components/common/table';
import { Typography } from '@/components/common/typography';
import { Button } from '@/components/ui/button';
import { Paths } from '@/constants';
import Header, { HeaderPageTitle } from '@/features/shared/header';
import Pagination from '@/features/shared/pagination';
import useMultiSelect from '@/hooks/useMultiSelect';
import { removeBulk, search } from '@/http/generic-api';
import { useApplicationsStore, useDialogStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { IApplicationsType } from '@/types/applications';
import cn from '@/utils/cn';
import { dateUtil } from '@/utils/date';
import { Edit, Paperclip, Trash } from 'lucide-react';
import { Fragment, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import Container from '../layouts/container';
import EntitiesNotFound from '../shared/entities-not-found';
import AddEditApplications from './components/add-edit-applications';
import DeleteApplications from './components/delete-applications';

const Applications = () => {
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
  } = useApplicationsStore();

  const multiSelect = useMultiSelect(items);
  const [loading, setLoading] = useState<boolean>(false);

  const deleteSelectedItems = async () => {
    if (!multiSelect.selectedCount) return;
    const Ids = multiSelect.getSelectedKeys() as string[];

    try {
      if (!hasPermission('applications', 'bulkDelete')) {
        return;
      }
      setLoading(true);
      const response = await removeBulk('applications/bulk/delete', { ids: Ids });

      if (response) {
        toast.success('Selected applications deleted successfully');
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
      if (!hasPermission('applications', 'search')) {
        return;
      }
      setRequestLoading(true);
      const response = await search<IApplicationsType>('applications', {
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

  const applicationsDelete = (id?: string) => {
    onDialogChange('delete-applications', true, id);
  };

  const editApplications = (item: IApplicationsType) => {
    onDialogChange('add-edit-applications', true, item);
  };

  useEffect(() => {
    fetch();
  }, [pageNo, pageSize, filters]);

  const hasAnyActionPermission = hasPermission('applications', 'update') || hasPermission('applications', 'delete');

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Applications</HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>
      <SEO title="Applications | Bteam" description="Leave Balance page for Bteam" name="Bteam" type="webapp" />
      <Container pagination={true}>
        {multiSelect.selectedCount === 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 justify-items-center  gap-4 rounded-t-md px-4 py-3 bg-[#E3E5E7]">
            <DebouncedSearchInput
              className="w-full"
              onSearch={(value) => handleFilterChange('search', value)}
              value=""
              placeholder="Search..."
            />
            <div></div>

            <div className="flex justify-end w-full col-span-1 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-2 items-center ">
              {hasPermission('applications', 'create') && (
                <Button
                  variant="primary"
                  className="w-max gap-2"
                  onClick={() => onDialogChange('add-edit-applications', true, {})}
                >
                  +Add Applications
                </Button>
              )}
            </div>
          </div>
        )}
        {multiSelect.selectedCount > 0 && hasPermission('applications', 'bulkDelete') && (
          <div className="grid grid-cols-1 justify-items-end rounded-t-md h-16 px-4 py-3 bg-[#E3E5E7]">
            <Button variant="destructive" className="w-max text-sm" onClick={deleteSelectedItems}>
              Delete Selected Applications ({multiSelect.selectedCount})
            </Button>
          </div>
        )}

        <div className="no-scrollbar h-full w-full overflow-auto rounded-b-xl">
          <Table className={cn('w-full hxl:w-full', loading && 'w-full', items?.length <= 0 && 'w-full')}>
            <TableHead>
              <TableRow className="text-xs border-b h-12">
                {hasPermission('applications', 'bulkDelete') && (
                  <TableHeader className="pl-8 min-w-24 sticky left-0 bg-white">
                    <MultiSelectCheckbox checked={multiSelect.isAllSelected} onCheckedChange={multiSelect.toggleAll} />
                  </TableHeader>
                )}
                <TableHeader 
                className={cn('min-w-20', !hasPermission('applications', 'bulkDelete') && 'pl-8')}
                >Name</TableHeader>
                <TableHeader className="min-w-40">Email</TableHeader>
                <TableHeader className="min-w-40">Job Name</TableHeader>
                <TableHeader className="min-w-40">Applied Date</TableHeader>
                <TableHeader className="min-w-40">Resume</TableHeader>
                <TableHeader className="min-w-40">Status</TableHeader>
                {hasAnyActionPermission && <TableHeader className="min-w-32 text-end pr-8 sticky right-0 bg-white">Actions</TableHeader>}
              </TableRow>
            </TableHead>

            <TableBody>
              {loading ? (
                <TableRow>
                  <TableData colSpan={8}>
                    <div className="h-96 flex justify-center items-center">
                      <Loader />
                    </div>
                  </TableData>
                </TableRow>
              ) : (
                items?.map((item) => {
                  return (
                    <TableRow key={item.id} className="hover:bg-[#F2F2F2] group">
                      {hasPermission('applications', 'bulkDelete') && (
                        <TableData className="pl-8 text-[#4A4949] text-xs capitalize sticky left-0 bg-white group-hover:bg-[#f2f2f2]">
                          <MultiSelectCheckbox
                            checked={multiSelect.isSelected(item)}
                            onCheckedChange={() => multiSelect.toggleItem(item)}
                          />
                        </TableData>
                      )}
                      <TableData 
                      className={cn('text-[#4A4949] text-xs', !hasPermission('applications', 'bulkDelete') && 'pl-8')}
                      >{item?.candidateName || '--'}</TableData>
                      <TableData className="text-[#4A4949] text-xs">{item?.email || '--'}</TableData>
                      <TableData className="text-[#4A4949] text-xs">{item?.job?.title || '--'}</TableData>
                      <TableData className="text-[#4A4949] text-xs flex items-center gap-2">
                        <img className="w-4 h-4" src="/images/sidebar-inactive/Calendar.svg" />
                        <Typography variant="table" className="pt-1">
                          {dateUtil(item?.createdAt).format('dd-MM-yyyy')}
                        </Typography>
                      </TableData>
                      <TableData className="text-[#4A4949] text-xs">
                        {item?.resumeUrl ? (
                          <a
                            href={item.resumeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 text-primary text-xs underline"
                          >
                            <Paperclip size={14} />
                            View Resume
                          </a>
                        ) : (
                          '--'
                        )}
                      </TableData>
                      <TableData className="text-[#4A4949] text-xs">{item?.status || '--'}</TableData>
                      {hasAnyActionPermission && (
                        <TableData className="p-2 sticky right-0 bg-white group-hover:bg-[#f2f2f2]">
                          <div className="flex gap-2 justify-end pr-5">
                            {hasPermission('applications', 'get') && (
                              <Button size={'sm'} onClick={() => navigate(Paths.APPLICATIONS + '/' + item?.id)}>
                                View
                              </Button>
                            )}
                            {hasPermission('applications', 'update') && (
                              <Button
                                size={'sm'}
                                variant={'outline'}
                                onClick={() => editApplications(item)}
                                className="border-primary"
                              >
                                <Edit size={16} />
                              </Button>
                            )}
                            {hasPermission('applications', 'delete') && (
                              <Button
                                size={'sm'}
                                variant={'outline'}
                                className="border-red-500 text-red-500"
                                onClick={() => applicationsDelete(item?.id)}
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
                  <TableData colSpan={8}>
                    <EntitiesNotFound name="Applications" />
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
      {dialogs['add-edit-applications'] && <AddEditApplications refetch={fetch} dialogKey="add-edit-applications" />}
      {dialogs['delete-applications'] && <DeleteApplications refetch={fetch} dialogKey="delete-applications" />}
    </Fragment>
  );
};

export default Applications;
