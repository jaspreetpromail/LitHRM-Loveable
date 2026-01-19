import DebouncedSearchInput from '@/components/common/debounced-input';
import Loader from '@/components/common/loaders/loader';
import MultiSelectCheckbox from '@/components/common/multi-select-checkbox';
import SEO from '@/components/common/seo';
import { Table, TableBody, TableData, TableHead, TableHeader, TableRow } from '@/components/common/table';
import { Typography } from '@/components/common/typography';
import { Button } from '@/components/ui/button';
import { Paths } from '@/constants';
import useMultiSelect from '@/hooks/useMultiSelect';
import { removeBulk, search } from '@/http/generic-api';
import { useDialogStore, useProjectsStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { IProject } from '@/types/project';
import cn from '@/utils/cn';
import { dateUtil } from '@/utils/date';
import { Edit, Trash } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { Fragment } from 'react/jsx-runtime';
import Container from '../layouts/container';
import EntitiesNotFound from '../shared/entities-not-found';
import Header, { HeaderPageTitle } from '../shared/header';
import Pagination from '../shared/pagination';
import AddEditProjects from './components/add-edit-projects';
import DeleteProjects from './components/delete-projects';

const Projects = () => {
  const { onDialogChange, dialogs } = useDialogStore();
  const navigate = useNavigate();
  const { hasPermission } = useUserPermissionsStore();
  const [loading, setLoading] = useState<boolean>(false);
  const {
    entities,
    filters,
    setFilters,
    pageNo,
    pageSize,
    setEntities,
    totalRecords,
    setPageNumber,
    setPageSize,
    isNextDisabled,
    isPrevDisabled,
  } = useProjectsStore();

  const multiSelect = useMultiSelect(entities);

  const deleteSelectedItems = async () => {
    if (!multiSelect.selectedCount) return;

    const Ids = multiSelect.getSelectedKeys() as string[];

    try {
      if (!hasPermission('projects', 'bulkDelete')) {
        return;
      }
      setLoading(true);
      const response = await removeBulk('projects/bulk/delete', { ids: Ids });

      if (response) {
        toast.success('Selected projects deleted successfully');
        multiSelect.clearSelection();
        fetch();
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  const onSearch = (value: string) => {
    handleFilterChange('name', value);
    handleFilterChange('name', undefined);
  };

  const handleFilterChange = (key: keyof typeof filters, value: any) => {
    if (filters[key] !== value) {
      setFilters({ ...filters, [key]: value });
    }
  };

  const fetch = async () => {
    try {
      if (!hasPermission('projects', 'search')) {
        return;
      }
      setLoading(true);
      const response = await search<IProject>('projects', {
        pageNo,
        pageSize,
        ...filters,
      });
      if (response) setEntities(response);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetch();
  }, [pageNo, pageSize, filters]);

  useEffect(() => {
    return () => {
      setFilters({});
    };
  }, []);

  const showActionColumn =
    hasPermission('projects', 'get') || hasPermission('projects', 'update') || hasPermission('projects', 'delete');

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Projects</HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>
      <SEO title="Projects | Bteam" description="Projects page for Bteam" name="Bteam" type="webapp" />
      <Container pagination={true}>
        {multiSelect.selectedCount === 0 && (
          <div className="flex flex-col md:flex-row justify-between justify-items-center gap-2 rounded-t-md px-4 py-3 bg-[#E3E5E7]">
            <DebouncedSearchInput
              className="w-full md:w-[70%] lg:w-[35%]"
              onSearch={onSearch}
              value={filters?.search}
              placeholder="Search..."
            />
            <div className="flex justify-end w-full items-end">
              {hasPermission('projects', 'create') && (
                <Button variant="primary" className="w-max" onClick={() => onDialogChange('add-edit-projects', true)}>
                  + Add Project
                </Button>
              )}
            </div>
          </div>
        )}
        {multiSelect.selectedCount > 0 && hasPermission('projects', 'bulkDelete') && (
          <div className="grid grid-cols-1 justify-items-end rounded-t-md h-16 px-4 py-3 bg-[#E3E5E7]">
            <Button variant="destructive" className="w-max text-sm" onClick={deleteSelectedItems}>
              Delete Selected Projects ({multiSelect.selectedCount})
            </Button>
          </div>
        )}

        <div className="no-scrollbar h-full w-full overflow-auto rounded-b-xl">
          <Table className={cn('w-full hxl:w-full', loading && 'w-full', entities?.length <= 0 && 'w-full')}>
            <TableHead>
              <TableRow className="text-xs border-b h-12">
                {hasPermission('projects', 'bulkDelete') && (
                  <TableHeader className="pl-8 min-w-20 sticky left-0 bg-white">
                    <MultiSelectCheckbox checked={multiSelect.isAllSelected} onCheckedChange={multiSelect.toggleAll} />
                  </TableHeader>
                )}
                <TableHeader 
                className={cn('min-w-40', !hasPermission('projects', 'bulkDelete') && 'pl-8')}
                >Project Code</TableHeader>
                <TableHeader className="min-w-40">Project Name</TableHeader>
                <TableHeader className="min-w-40 pl-10">Status</TableHeader>
                <TableHeader className="min-w-40 pl-16">Created At</TableHeader>
                {showActionColumn && <TableHeader className="min-w-20 text-end pr-8 sticky right-0 bg-white">Action</TableHeader>}
              </TableRow>
            </TableHead>

            <TableBody>
              {loading ? (
                <TableRow>
                  <TableData colSpan={6}>
                    <div className="h-96 flex justify-center items-center">
                      <Loader />
                    </div>
                  </TableData>
                </TableRow>
              ) : (
                entities?.map((item) => {
                  return (
                    <TableRow key={item.id} className="hover:bg-[#F2F2F2] group">
                      {hasPermission('projects', 'bulkDelete') && (
                        <TableData className="pl-8 text-[#4A4949] text-xs capitalize sticky left-0 bg-white group-hover:bg-[#f2f2f2]">
                          <MultiSelectCheckbox
                            checked={multiSelect.isSelected(item)}
                            onCheckedChange={() => multiSelect.toggleItem(item)}
                          />
                        </TableData>
                      )}
                      <TableData 
                      className={cn('text-[#4A4949] text-xs', !hasPermission('projects', 'bulkDelete') && 'pl-8')}
                      >{item?.code}</TableData>
                      <TableData className="text-[#4A4949] text-xs">{item?.name}</TableData>
                      <TableData className="text-[#4A4949] text-xs pl-9">
                        <div
                          className={`py-1 px-4 w-max  text-xs rounded-2xl font-medium ${
                            item.status === 'Active'
                              ? 'bg-green-100 text-green-500'
                              : item.status === 'Inactive'
                                ? 'bg-gray-200 text-gray-500'
                                : 'bg-yellow-100 text-yellow-500'
                          }`}
                        >
                          {item.status}
                        </div>
                      </TableData>
                      <TableData className="p-2 pl-16">
                        <div className="flex gap-2">
                          <img className="w-4 h-4" src="/images/sidebar-inactive/Calendar.svg" />
                          <Typography variant="table">
                            {item?.createdAt ? dateUtil(item?.createdAt).format('dd-MM-yyyy') : '--'}
                          </Typography>
                        </div>
                      </TableData>
                      {showActionColumn && (
                        <TableData className="text-[#4A4949] text-xs sticky right-0 bg-white group-hover:bg-[#f2f2f2]">
                          <div className="flex justify-end gap-2 pr-5">
                            {hasPermission('projects', 'get') && (
                              <Button onClick={() => navigate(Paths.PROJECTS + '/' + item?.id)} size={'sm'}>
                                View
                              </Button>
                            )}
                            {hasPermission('projects', 'update') && (
                              <Button
                                size={'sm'}
                                variant={'outline'}
                                className="border-primary"
                                onClick={() => onDialogChange('add-edit-projects', true, item)}
                              >
                                <Edit size={16} />
                              </Button>
                            )}
                            {hasPermission('projects', 'delete') && (
                              <Button
                                size={'sm'}
                                variant={'outline'}
                                className="border-red-500 text-red-500"
                                onClick={() => onDialogChange('delete-projects', true, { id: item?.id })}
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
                  <TableData colSpan={6}>
                    <EntitiesNotFound name="Projects" />
                  </TableData>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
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
      {dialogs['add-edit-projects'] && <AddEditProjects fetchAgain={fetch} dialogKey="add-edit-projects" />}
      {dialogs['delete-projects'] && <DeleteProjects fetchAgain={fetch} dialogKey="delete-projects" />}
    </Fragment>
  );
};
export default Projects;
