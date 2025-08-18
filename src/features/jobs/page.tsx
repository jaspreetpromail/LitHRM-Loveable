import DebouncedSearchInput from '@/components/common/debounced-input';
import Loader from '@/components/common/loaders/loader';
import SEO from '@/components/common/seo';
import { Typography } from '@/components/common/typography';
import { Button } from '@/components/ui/button';
import Header, { HeaderPageTitle } from '@/features/shared/header';
import Pagination from '@/features/shared/pagination';
import { removeBulk, search } from '@/http/generic-api';
import { useDesignationStore, useDialogStore, useJobsStore, useSidebarStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import cn from '@/utils/cn';
import { Edit, Trash } from 'lucide-react';
import { Fragment, useEffect, useState } from 'react';
import AddEditJobs from './component/add-edit-jobs';
import DeleteJobs from './component/delete-jobs';
import { useNavigate } from 'react-router-dom';
import { Paths } from '@/constants';
import { IJobs } from '@/types/applications';
import FilterSelect from '@/components/common/filter-select';
import { JOBS_STATUS } from '@/constants/select-options';
import useMultiSelect from '@/hooks/useMultiSelect';
import toast from 'react-hot-toast';
import MultiSelectCheckbox from '@/components/common/multi-select-checkbox';

const Jobs = () => {
  const { expanded } = useSidebarStore();
  const { onDialogChange } = useDialogStore();
  const { hasPermission } = useUserPermissionsStore();
  const [requestLoading, setRequestLoading] = useState<boolean>(false);
  const [loadingDesignations, setLoadingDesignations] = useState<boolean>(false);
  const { entities: designation, setEntities: setDesignation } = useDesignationStore();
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
  const [isLoading, setLoading] = useState<boolean>(false);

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
      toast.error('Failed to delete jobs');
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
      console.log('error', error);
    } finally {
      setRequestLoading(false);
    }
  };

  // const fetchDesignation = async () => {
  //   try {
  //     setLoadingDesignations(true);
  //     const response = await search<IDesignation>('designations', {
  //       query: { ...filters },
  //     });
  //     if (response) {
  //       setDesignation(response);
  //       console.log(response);
  //     }
  //   } catch (error) {
  //     console.error('Error', error);
  //   } finally {
  //     setLoadingDesignations(false);
  //   }
  // };

  // const designationOptions = [
  //   ...(designation?.map((item) => ({ value: item?.id, label: item?.name })) || []),
  //   { value: 'all', label: 'All' },
  // ];

  const deleteJobs = (id?: string) => {
    onDialogChange('delete-jobs', true, id);
  };

  const editJobs = (item: IJobs) => {
    onDialogChange('add-edit-jobs', true, item);
  };

  // useEffect(() => {
  //   fetchDesignation();
  // }, []);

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
                  {hasPermission('jobs', 'bulkDelete') && (
                    <th className="pl-5 font-thin">
                      <MultiSelectCheckbox
                        checked={multiSelect.isAllSelected}
                        onCheckedChange={multiSelect.toggleAll}
                      />
                    </th>
                  )}
                  <th className="pl-6 p-2 font-thin">Title</th>
                  <th className="p-2 font-thin">Qualification</th>
                  <th className="p-2 font-thin">Skills</th>
                  <th className="p-2 font-thin">Description</th>
                  <th className="p-2 font-thin">Status</th>
                  <th align="right" className="pr-6 p-2 font-thin">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {items?.map((item) => (
                  <tr key={item.id} className="hover:bg-[#F2F2F2]">
                    {hasPermission('jobs', 'bulkDelete') && (
                      <td className="pl-5 p-2">
                        <MultiSelectCheckbox
                          checked={multiSelect.isSelected(item)}
                          onCheckedChange={() => multiSelect.toggleItem(item)}
                        />
                      </td>
                    )}
                    <td className="p-2 pl-6">
                      <Typography variant="table">{item?.title || '--'}</Typography>
                    </td>
                    <td className="p-2 w-48">
                      <Typography variant="table">{item?.qualification || '--'}</Typography>
                    </td>
                    <td className="p-2 w-40">
                      <Typography variant="table">{item?.skills || '--'}</Typography>
                    </td>
                    <td className="p-2 w-1/10">
                      <Typography variant="table">{item?.description || '--'}</Typography>
                    </td>
                    <td className="p-2 w-40">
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
                    </td>

                    {hasAnyActionPermission && (
                      <td align="right" className="p-2 pr-6 text-end">
                        <div className="flex gap-2 justify-end">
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
      <AddEditJobs refetch={fetch} dialogKey="add-edit-jobs" />
      <DeleteJobs refetch={fetch} dialogKey="delete-jobs" />
    </Fragment>
  );
};

export default Jobs;
