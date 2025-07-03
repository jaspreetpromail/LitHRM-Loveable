import FilterSelect from '@/components/common/filter-select';
import { Typography } from '@/components/common/typography';
import { Button } from '@/components/ui/button';
import { PRIORITY, PROJECT_STATUS } from '@/constants/select-options';
import Header, { HeaderPageTitle } from '@/features/shared/header';
import { getById, search } from '@/http/generic-api';
import { useDialogStore, useProjectsStore, useSidebarStore, useTaskStore } from '@/stores';
import { Project } from '@/types/project';
import cn from '@/utils/cn';
import { dateUtil } from '@/utils/date';
import { Edit, Trash } from 'lucide-react';
import { Fragment, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate, useParams } from 'react-router-dom';
import AddEditProjects from './add-edit-projects';
import AddEditTask from './add-edit-task';
import DeleteProjects from './delete-projects';
import DeleteTask from './delete-task';
import { useActionStore } from './toggle-store';

const ProjectsDetails = () => {
  const { expanded } = useSidebarStore();
  const [loading, setLoading] = useState(false);
  const { id } = useParams();
  const [project, setProject] = useState<Project | null>(null);
  const { onDialogChange } = useDialogStore();
  const { action, setAction } = useActionStore();
  const navigate = useNavigate();
  const { entities: projectTask, filters, pageNo, pageSize, setEntities, setFilters, reset } = useTaskStore();
  const { entities: projects, setEntities: setProjects } = useProjectsStore();
  const projectId = useParams<{ id: string }>().id!;

  const actionToggle = (value: string) => {
    setAction(value);
  };

  const onPrioritySelectChange = (value: string) => {
    if (value === 'all') {
      setFilters({});
      return;
    }
    setFilters({ priority: value });
  };

  const onSelectChange = (value: string) => {
    if (value === 'All') {
      setFilters({});
      return;
    }
    setFilters({ status: value });
  };

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const projectId = id as string;
      const response = await getById<Project>('projects', projectId);
      if (response) setProject(response);
      console.log(response);
    } catch (error) {
      console.log(error);
      toast.error('Unable to get projects');
    } finally {
      setLoading(false);
    }
  };

  // const fetchProject = async () => {
  //   try {
  //     setLoading(true);
  //     const response = await search<Project>('projects', {
  //       pageNo,
  //       pageSize,
  //       ...filters,
  //     });
  //     if (response) setProjects(response);
  //   } catch (err) {
  //     toast.error('Unable to get projects');
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  const fetchTask = async () => {
    if (!projectId) return;
    try {
      setLoading(true);
      const response = await search<any>('projectTasks', {
        pageNo,
        pageSize,
        query: { projectId, ...filters },
      });
      if (response) setEntities(response);
    } catch (err) {
      toast.error('Unable to get task');
    } finally {
      setLoading(false);
    }
  };

  // useEffect(() => {
  //   fetchProject();
  // }, [pageNo, pageSize, filters]);

  useEffect(() => {
    fetchTask();
  }, [projectId, pageNo, pageSize, filters]);

  useEffect(() => {
    fetchProjects();
  }, [id]);

  useEffect(() => {
    return () => {
      reset();
      setFilters({});
      setAction('project-details');
    };
  }, []);

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!project) {
    return <div>Project not found</div>;
  }

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>
          {action === 'project-details' ? 'Project Details' : `${project?.name || 'GardenStead'}`}
        </HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-4 justify-items-center gap-4 rounded-t-md px-4 p-3 bg-[#E3E5E7]">
        <div className="w-full h-10 flex bg-white gap-1 rounded-full relative p-1">
          <span
            className={cn(
              'h-8 z-10 absolute w-[48.5%] duration-300 bg-primary transition-all rounded-full',
              action !== 'project-task' ? '' : 'translate-x-full',
            )}
          ></span>

          <label className="flex z-20 text-sm w-full justify-center items-center">
            <input
              onChange={() => actionToggle('project-details')}
              type="radio"
              name="status"
              className="hidden peer"
              defaultChecked={action === 'project-details'}
            />
            <span className={cn('transition-colors', action === 'project-details' ? 'text-white' : 'text-gray-400')}>
              Project Details
            </span>
          </label>
          <label className="flex text-sm z-20 w-full justify-center items-center">
            <input
              onChange={() => actionToggle('project-task')}
              type="radio"
              name="status"
              className="hidden peer"
              defaultChecked={action === 'project-task'}
            />
            <span className={cn(action === 'project-task' ? 'text-white' : 'text-gray-400', 'transition-colors')}>
              Project Task
            </span>
          </label>
        </div>
        {action !== 'project-details' && (
          <>
            <FilterSelect
              title="Priority"
              className="w-full"
              placeholder="Filter By Priority"
              options={PRIORITY}
              onChange={onPrioritySelectChange}
            />
            <FilterSelect
              title="Status"
              className="w-full"
              placeholder="Filter By Status"
              options={PROJECT_STATUS}
              onChange={onSelectChange}
            />
          </>
        )}
        <div className="flex justify-end w-full items-end">
          {/* {action !== 'project-task' && (
          <Button variant="primary" className="w-max">
            + Add Details
          </Button>
          )} */}
          {action !== 'project-details' && (
            <Button variant="primary" className="w-max" onClick={() => onDialogChange('add-edit-task', true)}>
              + Add Task
            </Button>
          )}
        </div>
      </div>

      <div
        className={cn(
          'bg-white  overflow-y-scroll overflow-x-scroll duration-500 transition-all no-scrollbar',
          expanded ? 'w-[calc(100dvw-304px)]' : 'w-[calc(100dvw-129px)]',
          action !== 'project-details'
            ? 'shadow-lg h-[calc(100dvh-330px)] sm:h-[calc(100dvh-233px)] md:h-[calc(100dvh-220px)] lg:h-[calc(100dvh-172px)]'
            : 'shadow-lg h-[calc(100dvh-180px)] sm:h-[calc(100dvh-233px)] md:h-[calc(100dvh-170px)] lg:h-[calc(100dvh-172px)]',
        )}
      >
        {action !== 'project-details' && (
          <table className="md:w-full w-max text-left">
            <thead className="text-[#a9abac] text-xs">
              <tr className="h-12 border-b w-max">
                {/* <th className="pl-5 p-2 font-thin">Task Id</th> */}
                <th className="pl-5 p-2 font-thin">Task Name</th>
                <th className="p-2 font-thin">Priority</th>
                <th className="p-2 font-thin">Status</th>
                <th className="p-2 font-thin">Created On</th>
                <th className="p-2 font-thin">Category</th>
                <th className="p-2 font-thin">Due Date</th>
              </tr>
            </thead>
            <tbody className="w-max">
              {(projectTask ?? []).map((task) => (
                <tr key={task.id} className="hover:bg-[#F2F2F2] ">
                  {/* <td className="pl-5 p-2">
                    <Typography variant="table">{task?.code}</Typography>
                  </td> */}
                  <td className="pl-5 p-2">
                    <Typography variant="table">{task?.name}</Typography>
                  </td>
                  <td className="p-2">
                    <Typography variant="table">{task?.priority}</Typography>
                  </td>
                  <td className="p-2">
                    <Typography variant="table">{task?.status}</Typography>
                  </td>
                  <td className="p-2">
                    <Typography variant="table">
                      {task?.createdOn ? dateUtil(task?.createdOn).format('dd-MM-yyyy') : '--'}
                    </Typography>
                  </td>
                  <td className="p-2">
                    <Typography variant="table">{task?.category}</Typography>
                  </td>
                  <td className="p-2">
                    <Typography variant="table">
                      {task?.dueDate ? dateUtil(task?.dueDate).format('dd-MM-yyyy') : '--'}
                    </Typography>
                  </td>
                  <td align="right" className="pr-4 p-2">
                    <div className="flex justify-end w-full gap-2 md:flex-col lg:flex-row">
                      <Button size={'sm'} variant={'outline'} className="border-primary">
                        <Edit size={16} onClick={() => onDialogChange('add-edit-task', true, task)} />
                      </Button>
                      <Button size={'sm'} variant={'outline'} className="border-red-500 text-red-500">
                        <Trash size={16} onClick={() => onDialogChange('delete-task', true, { id: task?.id })} />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {action !== 'project-task' && (
          <div>
            <div className="py-6 px-10 pb-8">
              <Typography variant="body">{project?.name || 'N/A'}</Typography>
            </div>
            <div className="pt-4 py-2 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-y-16 gap-x-4 px-10">
              <div>
                <Typography variant="body-small" className="text-[#8a8a8b] mb-2">
                  Project Code
                </Typography>
                <Typography variant="small">{project?.code || 'N/A'}</Typography>
              </div>
              <div>
                <Typography variant="body-small" className="text-[#8a8a8b] mb-2">
                  Project Name
                </Typography>
                <Typography variant="small">{project?.name || 'N/A'}</Typography>
              </div>
              <div>
                <Typography variant="body-small" className="text-[#8a8a8b] mb-2">
                  Client Name
                </Typography>
                <Typography variant="small">{project?.clientName || 'N/A'}</Typography>
              </div>
              <div>
                <Typography variant="body-small" className="text-[#8a8a8b] mb-2">
                  Start Date
                </Typography>
                <Typography variant="small">
                  {project?.startDate ? dateUtil(project?.startDate).format('dd-MM-yyyy') : '--'}
                </Typography>
              </div>
              <div>
                <Typography variant="body-small" className="text-[#8a8a8b] mb-2">
                  Last Updated
                </Typography>
                <Typography variant="small">
                  {project?.endDate ? dateUtil(project?.endDate).format('dd-MM-yyyy') : '--'}
                </Typography>
              </div>
              <div>
                <Typography variant="body-small" className="text-[#8a8a8b] mb-2">
                  Project Incharge
                </Typography>
                <Typography variant="small">
                  {project?.incharge && typeof project.incharge === 'object' && project.incharge.fullName
                    ? project?.incharge?.fullName
                    : 'N/A'}
                </Typography>
              </div>
              <div>
                <Typography variant="body-small" className="text-[#8a8a8b] mb-2">
                  Project Members
                </Typography>
                <Typography variant="small">
                  {Array.isArray(project?.members) && project.members.length > 0
                    ? project.members.map((member) => member.fullName).join(', ')
                    : 'N/A'}
                </Typography>
              </div>
              <div>
                <Typography variant="body-small" className="text-[#8a8a8b] mb-2">
                  Project Description
                </Typography>
                <Typography variant="small">{project?.description || 'N/A'}</Typography>
              </div>
              <div className="w-28">
                <Typography variant="body-small" className="text-[#8a8a8b] mb-2">
                  Documents
                </Typography>
                <Typography variant="small">
                  {Array.isArray(project?.document) && project.document.length > 0
                    ? project.document.join(', ')
                    : 'No documents'}
                </Typography>
              </div>
              <div>
                <Typography variant="body-small" className="text-[#8a8a8b] mb-2">
                  Project Status
                </Typography>
                <div
                  className={`py-1 px-4 w-max  text-xs rounded-2xl font-medium ${
                    project.status === 'Active'
                      ? 'bg-green-100 text-green-500'
                      : project.status === 'Inactive'
                        ? 'bg-gray-200 text-gray-500'
                        : 'bg-yellow-100 text-yellow-500'
                  }`}
                >
                  {project.status}
                </div>
              </div>
              <div>
                <Typography variant="body-small" className="text-[#8a8a8b] mb-2">
                  Priority
                </Typography>
                <Typography variant="small">{project?.priority || 'N/A'}</Typography>
              </div>

              {/* <div>
                <Typography variant="body-small" className="text-[#8a8a8b] mb-2">
                  Is Active
                </Typography>
                <div
                  className={`px-3 py-1 w-max flex justify-center text-xs rounded-2xl font-medium ${
                    project?.status === 'Active' ? 'bg-green-200 text-green-700' : 'bg-red-200 text-red-700'
                  }`}
                >
                  {project?.status === 'Active' ? 'Active' : 'Inactive'}
                </div>
              </div> */}
            </div>
          </div>
        )}
      </div>

      <AddEditProjects fetchAgain={fetchProjects} dialogKey="add-edit-projects" />
      <AddEditTask fetchAgain={fetchTask} dialogKey="add-edit-task" />
      <DeleteTask fetchAgain={fetchTask} dialogKey="delete-task" />
      <DeleteProjects fetchAgain={fetchProjects} dialogKey="deleteProjects" />
    </Fragment>
  );
};

export default ProjectsDetails;
