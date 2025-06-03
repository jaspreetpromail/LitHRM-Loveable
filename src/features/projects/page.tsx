import DebouncedSearchInput from '@/components/common/debounced-input';
import SEO from '@/components/common/seo';
import { Button } from '@/components/ui/button';
import { Paths } from '@/constants';
import { useDialogStore, useProjectsStore, useSidebarStore } from '@/stores';
import cn from '@/utils/cn';
import { Edit, Trash } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Fragment } from 'react/jsx-runtime';
import Header, { HeaderPageTitle } from '../shared/header';
import Pagination from '../shared/pagination';
import AddEditProjects from './components/add-edit-projects';
import DeleteProjects from './components/delete-projects';
import { Typography } from '@/components/common/typography';
import { usePermissionService } from '@/services/permisions';

const Projects = () => {
  const { expanded } = useSidebarStore();
  const { onDialogChange } = useDialogStore();
  const navigate = useNavigate();
  const { hasPermission } = usePermissionService('projects');

  const {
    entities: items,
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

  const onSearch = (value: string) => {
    setFilters({ search: value });
  };

  const deleteProjects = () => {
    onDialogChange('deleteProjects', true);
  };

  const fetch = () => {};

  const projects = [
    {
      id: 1,
      srNo: 1,
      projectCode: 'A001',
      startDate: '01-04-2025',
      projectName: 'GardenStead',
      isActive: true,
    },
    {
      id: 2,
      srNo: 2,
      projectCode: 'A002',
      startDate: '02-04-2025',
      projectName: 'Rhea',
      isActive: false,
    },
    {
      id: 3,
      srNo: 3,
      projectCode: 'P003',
      startDate: '03-04-2025',
      projectName: 'ShipdDistrict',
      isActive: true,
    },
  ];

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Projects</HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>
      <SEO title="Projects | Bteam" description="Projects page for Bteam" name="Bteam" type="webapp" />
      <div className="flex flex-col md:flex-row justify-between justify-items-center gap-2 rounded-t-md px-4 py-3 bg-[#E3E5E7]">
        <DebouncedSearchInput
          className="w-full md:w-[70%] lg:w-[35%]"
          onSearch={onSearch}
          value={filters?.search}
          placeholder="Search..."
        />
        <div className="flex justify-end w-full items-end">
          {hasPermission('create') && (
            <Button variant="primary" className="w-max" onClick={() => onDialogChange('add-edit-projects', true)}>
              + Add Project
            </Button>
          )}
        </div>
      </div>

      <div
        className={cn(
          'bg-white shadow-lg h-[calc(100dvh-210px)] sm:h-[calc(100dvh-233px)] md:h-[calc(100dvh-170px)] lg:h-[calc(100dvh-172px)] overflow-y-scroll overflow-x-scroll duration-500 transition-all no-scrollbar',
          expanded ? 'w-[calc(100dvw-304px)]' : 'w-[calc(100dvw-129px)]',
        )}
      >
        <table className="md:w-full w-max text-left">
          <thead className="text-[#a9abac] text-xs">
            <tr className="h-12 border-b w-max">
              <th className="pl-5 font-thin">Sr.No</th>
              <th className="p-2 font-thin">Project Code</th>
              <th className="p-2 font-thin">Start Date</th>
              <th className="p-2 font-thin">Project Name</th>
              <th className="p-2 font-thin">Status</th>
              <th className="text-end pr-5 font-thin">Action</th>
            </tr>
          </thead>
          <tbody className="w-max">
            {projects.map((project) => (
              <tr key={project.id} className="hover:bg-[#F2F2F2] ">
                <td className="p-2 pl-5">
                  <Typography variant="table">{project.srNo}</Typography>
                </td>
                <td className="p-2">
                  <Typography variant="table">{project?.projectCode}</Typography>
                </td>
                <td className="p-2">
                  <Typography variant="table">{project?.startDate}</Typography>
                </td>
                <td className="p-2">
                  <Typography variant="table">{project?.projectName}</Typography>
                </td>

                <td className="p-2">
                  <div
                    className={`py-1 px-3 w-max  text-xs rounded-2xl font-medium ${
                      project.isActive ? 'bg-green-200 text-green-700' : 'bg-red-200 text-red-700'
                    }`}
                  >
                    {project.isActive ? 'Active' : 'Inactive'}
                  </div>
                </td>

                <td className="p-2 pr-3">
                  <div className="flex justify-end gap-2">
                    {hasPermission('get') && (
                      <Button onClick={() => navigate(Paths.PROJECTS + '/' + project?.id)} size={'sm'}>
                        View
                      </Button>
                    )}
                    {hasPermission('update') && (
                      <Button
                        size={'sm'}
                        variant={'outline'}
                        className="border-primary"
                        onClick={() => onDialogChange('add-edit-projects', true, project)}
                      >
                        <Edit size={16} />
                      </Button>
                    )}
                    {hasPermission('delete') && (
                      <Button
                        size={'sm'}
                        variant={'outline'}
                        className="border-red-500 text-red-500"
                        onClick={deleteProjects}
                      >
                        <Trash size={16} />
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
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
      <AddEditProjects fetchAgain={fetch} dialogKey="add-edit-projects" />
      <DeleteProjects fetchAgain={fetch} dialogKey="deleteProjects" />
    </Fragment>
  );
};
export default Projects;
