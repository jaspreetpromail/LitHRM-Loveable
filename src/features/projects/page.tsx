import DebouncedSearchInput from '@/components/common/debounced-input';
import Loader from '@/components/common/loaders/loader';
import SEO from '@/components/common/seo';
import { Typography } from '@/components/common/typography';
import { Button } from '@/components/ui/button';
import { Paths } from '@/constants';
import { removeBulk, search } from '@/http/generic-api';
import { useDialogStore, useProjectsStore, useSidebarStore } from '@/stores';
import cn from '@/utils/cn';
import { dateUtil } from '@/utils/date';
import { Edit, Trash } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { Fragment } from 'react/jsx-runtime';
import Header, { HeaderPageTitle } from '../shared/header';
import Pagination from '../shared/pagination';
import AddEditProjects from './components/add-edit-projects';
import DeleteProjects from './components/delete-projects';
import { Project } from '@/types/project';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import useMultiSelect from '@/hooks/useMultiSelect';
import MultiSelectCheckbox from '@/components/common/multi-select-checkbox';

const Projects = () => {
  const { expanded } = useSidebarStore();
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
    if (!multiSelect.selectedCount) {
      toast.error('No projects selected');
      return;
    }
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
      toast.error('Failed to projects rating');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  // const deleteSelectedItems = () => {
  //   if (!multiSelect.selectedCount) {
  //     toast.error('No Project selected');
  //     return;
  //   }

  //   const Ids = multiSelect.getSelectedData().map((item) => item.id);
  //   multiSelect.clearSelection();
  // };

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
      const response = await search<Project>('projects', {
        pageNo,
        pageSize,
        ...filters,
      });
      if (response) setEntities(response);
    } catch (err) {
      toast.error('Unable to get projects');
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
      <div
        className={cn(
          'bg-white shadow-lg h-[calc(100dvh-210px)] sm:h-[calc(100dvh-233px)] md:h-[calc(100dvh-170px)] lg:h-[calc(100dvh-172px)] overflow-y-scroll overflow-x-scroll duration-500 transition-all no-scrollbar',
          expanded ? 'w-[calc(100dvw-304px)]' : 'w-[calc(100dvw-129px)]',
        )}
      >
        <table className="md:w-full w-max text-left">
          <thead className="text-[#a9abac] text-xs">
            <tr className="h-12 border-b w-max">
              {hasPermission('projects', 'bulkDelete') && (
                <th className="pl-5 font-thin">
                  <MultiSelectCheckbox checked={multiSelect.isAllSelected} onCheckedChange={multiSelect.toggleAll} />
                </th>
              )}
              <th className="pl-5 p-2 font-thin">Project Code</th>
              <th className="p-2 font-thin">Project Name</th>
              <th className="p-2 font-thin">Status</th>
              <th className="p-2 font-thin">Created At</th>
              {showActionColumn && <th className="text-end pr-5 font-thin">Action</th>}
            </tr>
          </thead>
          <tbody className="w-max">
            {loading ? (
              <tr>
                <td colSpan={5}>
                  <div className="h-96 flex justify-center items-center">
                    <Loader />
                  </div>
                </td>
              </tr>
            ) : (
              entities.map((item, index) => (
                <tr key={index} className="hover:bg-[#F2F2F2] ">
                  {hasPermission('projects', 'bulkDelete') && (
                    <td className="pl-5 p-2">
                      <MultiSelectCheckbox
                        checked={multiSelect.isSelected(item)}
                        onCheckedChange={() => multiSelect.toggleItem(item)}
                      />
                    </td>
                  )}
                  <td className="pl-5 p-2">
                    <Typography variant="table">{item?.code}</Typography>
                  </td>

                  <td className="p-2">
                    <Typography variant="table">{item?.name}</Typography>
                  </td>
                  <td className="p-2">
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
                  </td>
                  <td className="p-2">
                    <div className="flex gap-2">
                      <img className="w-4 h-4" src="/images/sidebar-inactive/Calendar.svg" />
                      <Typography variant="table">
                        {item?.createdAt ? dateUtil(item?.createdAt).format('dd-MM-yyyy') : '--'}
                      </Typography>
                    </div>
                  </td>
                  {showActionColumn && (
                    <td className="p-2 pr-3">
                      <div className="flex justify-end gap-2">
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
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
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
