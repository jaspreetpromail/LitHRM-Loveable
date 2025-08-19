import DebouncedSearchInput from '@/components/common/debounced-input';
import Loader from '@/components/common/loaders/loader';
import SEO from '@/components/common/seo';
import { Typography } from '@/components/common/typography';
import { Button } from '@/components/ui/button';
import Header, { HeaderPageTitle } from '@/features/shared/header';
import Pagination from '@/features/shared/pagination';
import { removeBulk, search } from '@/http/generic-api';
import { useApplicationsStore, useDialogStore, useSidebarStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { ApplicationsType } from '@/types/applications';
import cn from '@/utils/cn';
import { Edit, Trash } from 'lucide-react';
import { Fragment, useEffect, useState } from 'react';
import AddEditApplications from './components/add-edit-applications';
import DeleteApplications from './components/delete-applications';
import { dateUtil } from '@/utils/date';
import { Paperclip } from 'lucide-react';
import useMultiSelect from '@/hooks/useMultiSelect';
import toast from 'react-hot-toast';
import MultiSelectCheckbox from '@/components/common/multi-select-checkbox';
import { useNavigate } from 'react-router-dom';
import { Paths } from '@/constants';

const Applications = () => {
  const { expanded } = useSidebarStore();
  const { onDialogChange } = useDialogStore();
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
  const [isLoading, setLoading] = useState<boolean>(false);

  const deleteSelectedItems = async () => {
    if (!multiSelect.selectedCount) {
      toast.error('No applications selected');
      return;
    }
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
      toast.error('Failed to delete applications');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  // const deleteSelectedItems = () => {
  //   if (!multiSelect.selectedCount) {
  //     toast.error('No Item selected');
  //     return;
  //   }

  //   const Ids = multiSelect.getSelectedData().map((item) => item.id);
  //   multiSelect.clearSelection();
  // };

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
      const response = await search<ApplicationsType>('applications', {
        pageNo,
        pageSize,
        query: { ...filters },
      });
      console.log(items);
      if (response) {
        setEntities(response);
      }
    } catch (error) {
      console.log('error', error);
    } finally {
      setRequestLoading(false);
    }
  };

  const applicationsDelete = (id?: string) => {
    onDialogChange('delete-applications', true, id);
  };

  const editApplications = (item: ApplicationsType) => {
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
      {!requestLoading ? (
        <Fragment>
          <div
            className={cn(
              'bg-white shadow-lg h-[calc(100dvh-289px)] sm:h-[calc(100dvh-233px)] md:h-[calc(100dvh-233px)] lg:h-[calc(100dvh-183px)] overflow-y-scroll overflow-x-scroll duration-500 transition-all no-scrollbar',
              expanded ? 'w-[calc(100dvw-304px)]' : 'w-[calc(100dvw-129px)]',
            )}
          >
            <table className="md:w-full w-max text-left">
              <thead className="text-[#a9abac] text-xs">
                <tr className="h-12 border-b">
                  {hasPermission('applications', 'bulkDelete') && (
                    <th className="pl-5 font-thin">
                      <MultiSelectCheckbox
                        checked={multiSelect.isAllSelected}
                        onCheckedChange={multiSelect.toggleAll}
                      />
                    </th>
                  )}
                  <th className="pl-6 p-2 font-thin">Name</th>
                  <th className="p-2 font-thin">Email</th>
                  <th className="p-2 font-thin">Job Name</th>
                  <th className="p-2 font-thin">Applied Date</th>
                  <th className="p-2 font-thin">Resume</th>
                  <th className="p-2 font-thin">Status</th>
                  {hasAnyActionPermission && (
                    <th align="right" className="pr-6 p-2 font-thin">
                      Actions
                    </th>
                  )}
                </tr>
              </thead>
              <tbody>
                {items?.map((item) => (
                  <tr key={item.id} className="hover:bg-[#F2F2F2]">
                    {hasPermission('applications', 'bulkDelete') && (
                      <td className="pl-5 p-2">
                        <MultiSelectCheckbox
                          checked={multiSelect.isSelected(item)}
                          onCheckedChange={() => multiSelect.toggleItem(item)}
                        />
                      </td>
                    )}
                    <td className="p-2 pl-6">
                      <Typography variant="table">{item?.candidateName || '--'}</Typography>
                    </td>
                    <td className="p-2">
                      <Typography variant="table">{item?.email || '--'}</Typography>
                    </td>
                    <td className="p-2">
                      <Typography variant="table">{item?.job?.title || '--'}</Typography>
                    </td>
                    <td className="flex items-center gap-2 p-2">
                      <img className="w-4 h-4" src="/images/sidebar-inactive/Calendar.svg" />
                      <Typography variant="table" className="pt-1">
                        {dateUtil(item?.createdAt).format('dd-MM-yyyy')}
                      </Typography>
                    </td>
                    <td className="p-2">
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
                    </td>
                    <td className="p-2">
                      <Typography variant="table"> {item?.status || '--'}</Typography>
                    </td>
                    {hasAnyActionPermission && (
                      <td align="right" className="p-2 pr-6 text-end">
                        <div className="flex gap-2 justify-end">
                          {hasPermission('applications', 'get') && (
                            <Button
                              size={'sm'}
                              onClick={() => navigate(Paths.APPLICATIONS + '/' + item?.id)}
                            >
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
                        {/* // )} */}
                      </td>
                    )}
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
      <AddEditApplications refetch={fetch} dialogKey="add-edit-applications" />
      <DeleteApplications refetch={fetch} dialogKey="delete-applications" />
    </Fragment>
  );
};

export default Applications;
