import FilterSelect from '@/components/common/filter-select';
import { Typography } from '@/components/common/typography';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { PRIORITY, PROJECT_STATUS } from '@/constants/select-options';
import Header, { HeaderPageTitle } from '@/features/shared/header';
import { getById, search } from '@/http/generic-api';
import { useCardsStore, useDialogStore, useSidebarStore, useTaskStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { Project } from '@/types/project';
import cn from '@/utils/cn';
import { dateUtil } from '@/utils/date';
import { Fragment, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useParams } from 'react-router-dom';
import AddTaskList from './add-card-list';
import AddEditProjects from './add-edit-projects';
import AddEditTask from './add-edit-task';
import DeleteCard from './delete-card';
import DeleteProjects from './delete-projects';
import DeleteTask from './delete-task';
import TaskCard from './task-card';
import { useActionStore } from './toggle-store';
import useMultiSelect from '@/hooks/useMultiSelect';
import MultiSelectCheckbox from '@/components/common/multi-select-checkbox';
import EntitiesNotFound from '@/features/shared/entities-not-found';

const ProjectsDetails = () => {
  const {
    entities: projectTasks,
    filters,
    pageNo,
    pageSize,
    setEntities: setTasks,
    setFilters,
    reset,
  } = useTaskStore();
  const { entities: cards, setEntities: setCardList } = useCardsStore();
  const { expanded } = useSidebarStore();
  const [loading, setLoading] = useState(false);
  const { id } = useParams();
  const [project, setProject] = useState<Project | null>(null);
  const { onDialogChange, dialogs } = useDialogStore();
  const { action, setAction } = useActionStore();
  const projectId = useParams<{ id: string }>().id!;
  const [viewType, setViewType] = useState<'list' | 'card'>('list');
  const pickId = (item: any) => item._id ?? item.id ?? '';
  const { hasPermission } = useUserPermissionsStore();

  const multiSelect = useMultiSelect(projectTasks);

  const deleteSelectedItems = () => {
    if (!multiSelect.selectedCount) {
      toast.error('No Item selected');
      return;
    }

    const Ids = multiSelect.getSelectedData().map((item) => item.id);
    multiSelect.clearSelection();
  };

  const actionToggle = (value: string) => {
    setAction(value);
    if (value === 'project-details') {
      setFilters({});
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

  const isPastDate = (date: string | Date) => {
    const today = new Date();
    const due = new Date(date);
    today.setHours(0, 0, 0, 0);
    due.setHours(0, 0, 0, 0);
    return due < today;
  };

  const fetchProjects = async () => {
    try {
      if (!hasPermission('projects', 'get')) {
        return;
      }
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

  const fetchTask = async (loading?: boolean) => {
    if (!projectId) return;
    try {
      if (!hasPermission('projectTasks', 'search')) {
        return;
      }
      setLoading(loading ?? true);
      const response = await search('projectTasks', {
        pageNo,
        pageSize,
        query: { projectId, ...filters },
      });
      if (response) setTasks(response);
    } catch (err) {
      toast.error('Unable to get task');
    } finally {
      setLoading(false);
    }
  };
  const fetchCards = async () => {
    try {
      if (!hasPermission('cardLists', 'search')) {
        return;
      }
      setLoading(loading ?? true);
      const response = await search<any>('cardLists', { query: { projectId } });
      if (response) setCardList(response);
    } catch (err) {
      toast.error('Unable to get card Lists');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTask();
  }, [projectId, pageNo, pageSize, filters]);

  useEffect(() => {
    fetchProjects();
    fetchCards();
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

  const showActionColumn = hasPermission('projectTasks', 'update') || hasPermission('projectTasks', 'delete');

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>
          {action === 'project-details' ? 'Project Details' : `${project?.name || 'GardenStead'}`}
        </HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>
      {multiSelect.selectedCount === 0 && (
        <div
          className={cn(
            action === 'project-task'
              ? 'grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 2xl:grid-cols-5 justify-items-center gap-3 md:gap-2 xl:gap-0 rounded-t-md px-4 p-3 bg-[#E3E5E7]'
              : 'grid sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 w-full px-2 py-3 bg-[#E3E5E7]',
          )}
        >
          <div className="w-full h-10 flex bg-white gap- rounded-full relative p-1">
            <span
              className={cn(
                'h-8 z-10 absolute w-[48.5%] duration-300 bg-primary transition-all rounded-full',
                action !== 'project-task' ? '' : 'translate-x-full',
              )}
            ></span>

            <label className="flex z-20 text-sm w-full justify-center items-center sm:pl-4 lg:pl-0">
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
            <label className="flex text-sm z-20 w-full justify-center items-center sm:pl-6 lg:pl-0">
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
            {/* )} */}
          </div>
          {/* )} */}
          {action === 'project-task' && viewType === 'list' && (
            <>
              <FilterSelect
                title="Priority"
                className="w-[90%]"
                placeholder="Filter By Priority"
                options={PRIORITY}
                onChange={(value) => handleFilterChange('priority', value)}
              />
              <FilterSelect
                title="Status"
                className="w-[90%]"
                placeholder="Filter By Status"
                options={PROJECT_STATUS}
                onChange={(value) => handleFilterChange('status', value)}
              />
            </>
          )}
          <div className="flex justify-end w-[80%] items-end gap-3">
            {action === 'project-task' && (
              <>
                <div className="w-full h-10 flex bg-white gap-1 rounded-full relative p-1">
                  <span
                    className={cn(
                      'h-8 z-10 absolute w-[48.5%] duration-300 bg-primary transition-all rounded-full',
                      viewType === 'card' && 'translate-x-full',
                    )}
                  ></span>

                  <label className="flex text-sm z-20 w-full justify-center items-center">
                    <input
                      onChange={() => setViewType('list')}
                      type="radio"
                      name="view"
                      className="hidden peer"
                      checked={viewType === 'list'}
                    />
                    <span className={cn('transition-colors', viewType === 'list' ? 'text-white' : 'text-gray-400')}>
                      List
                    </span>
                  </label>
                  <label className="flex text-sm z-20 w-full justify-center items-center">
                    <input
                      onChange={() => setViewType('card')}
                      type="radio"
                      name="view"
                      className="hidden peer"
                      checked={viewType === 'card'}
                    />
                    <span className={cn('transition-colors', viewType === 'card' ? 'text-white' : 'text-gray-400')}>
                      Card
                    </span>
                  </label>
                </div>
              </>
            )}
          </div>
          <div className="flex justify-center items-center md:justify-end w-full md:items-end">
            {hasPermission('projectTasks', 'create') && action === 'project-task' && viewType === 'list' && (
              <Button variant="primary" className="w-max" onClick={() => onDialogChange('add-edit-task', true)}>
                + Add Task
              </Button>
            )}
          </div>
        </div>
      )}
      {multiSelect.selectedCount > 0 && hasPermission('projectTasks', 'bulkDelete') && (
        <div className="grid grid-cols-1 justify-items-end rounded-t-md h-16 px-4 py-3 bg-[#E3E5E7]">
          <Button variant="destructive" className="w-max text-sm" onClick={deleteSelectedItems}>
            Delete Selected Project Task ({multiSelect.selectedCount})
          </Button>
        </div>
      )}
      <div
        className={cn(
          'bg-white  overflow-y-scroll overflow-x-scroll duration-500 transition-all no-scrollbar',
          expanded ? 'w-[calc(100dvw-304px)]' : 'w-[calc(100dvw-129px)]',
          action !== 'project-details'
            ? 'shadow-lg h-[calc(100dvh-220px)] sm:h-[calc(100dvh-233px)] md:h-[calc(100dvh-150px)] lg:h-[calc(100dvh-160px)]'
            : 'shadow-lg h-[calc(100dvh-160px)] sm:h-[calc(100dvh-233px)] md:h-[calc(100dvh-160px)] lg:h-[calc(100dvh-160px)]',
        )}
      >
        <div className="flex gap-14 md:gap-0">
          {action === 'project-task' &&
            viewType === 'card' &&
            cards?.map((card: { id: string; name: string; projectId: string }, index: number) => (
              <div key={card.id} className="pl-6 pt-6 w-full">
                <TaskCard
                  card={{
                    ...card,
                    colorIndex: index % 4,
                  }}
                  isPastDate={isPastDate}
                  fetch={fetchTask}
                />
              </div>
            ))}

          {action === 'project-task' && viewType === 'card' && hasPermission('cardLists', 'create') && (
            <AddTaskList listId="data.id" fetch={fetchCards} />
          )}
        </div>

        {action === 'project-task' && viewType === 'list' && (
          <table className="md:w-full w-max text-left">
            <thead className="text-[#a9abac] text-xs">
              <tr className="h-12 border-b w-max">
                {hasPermission('projectTasks', 'bulkDelete') && (
                  <th className="pl-5 font-thin">
                    <MultiSelectCheckbox
                      checked={multiSelect.isAllSelected}
                      onCheckedChange={multiSelect.toggleAll}
                      disabled={!hasPermission('projectTasks', 'delete')}
                    />
                  </th>
                )}
                <th className="pl-5 px-6 font-thin">Task Name</th>
                <th className="p-2 font-thin">Priority</th>
                <th className="p-2 font-thin">Status</th>
                <th className="p-2 font-thin">Category</th>
                <th className="p-2 font-thin">Created On</th>
                <th className="p-2 font-thin">Due Date</th>
                {showActionColumn && <th className="p-2 pr-5 text-end font-thin">Action</th>}
              </tr>
            </thead>
            <tbody className="w-max">
              {projectTasks?.length > 0 &&
                projectTasks?.map((task) => (
                  <tr key={task.id} className="hover:bg-[#F2F2F2] ">
                    {hasPermission('projectTasks', 'bulkDelete') && (
                      <td className="pl-5 p-2">
                        <MultiSelectCheckbox
                          checked={multiSelect.isSelected(task)}
                          onCheckedChange={() => multiSelect.toggleItem(task)}
                          disabled={!hasPermission('projectTasks', 'delete')}
                        />
                      </td>
                    )}
                    <td className="pl-5 px-6 py-2 w-[40%]">
                      <Typography variant="table">{task?.name || '--'}</Typography>
                    </td>
                    <td className="p-2">
                      <Typography variant="table">{task?.priority || '--'}</Typography>
                    </td>
                    <td className="p-2">
                      <Typography variant="table">{task?.status || '--'}</Typography>
                    </td>
                    <td className="p-2">
                      <Typography variant="table">{task?.category || '--'}</Typography>
                    </td>
                    <td className="p-2">
                      <div className="flex gap-2">
                        {task?.createdOn && <img className="w-4 h-4" src="/images/sidebar-inactive/Calendar.svg" />}
                        <Typography variant="table">
                          {task?.createdOn ? dateUtil(task?.createdOn).format('dd-MM-yyyy') : '--'}
                        </Typography>
                      </div>
                    </td>

                    <td className="p-2 w-max">
                      <div
                        className={`pl-2 py-1 rounded-lg ${isPastDate(task?.dueDate) ? 'bg-red-200' : 'border-transparent'
                          }`}
                      >
                        <div className="flex gap-2">
                          {task?.dueDate && <img className="w-4 h-4" src="/images/sidebar-inactive/Calendar.svg" />}
                          <Typography variant="table" className={isPastDate(task?.dueDate) ? 'text-red-600' : ''}>
                            {task?.dueDate ? dateUtil(task.dueDate).format('dd-MM-yyyy') : '--'}
                          </Typography>
                        </div>
                      </div>
                    </td>
                    {showActionColumn && (
                      <td className="text-end pr-10 p-2">
                        <DropdownMenu>
                          <DropdownMenuTrigger className="focus:outline-none">
                            <img src="/images/options.svg" className="w-5 h-5 pt-1" alt="" />
                          </DropdownMenuTrigger>
                          <DropdownMenuContent className="mr-4 bg-white shadow-lg p-2 rounded-md">
                            {hasPermission('projectTasks', 'update') && (
                              <DropdownMenuItem
                                onClick={(e) => {
                                  onDialogChange('add-edit-task', true, task), e.stopPropagation();
                                }}
                              >
                                <Typography variant="small">Edit</Typography>
                              </DropdownMenuItem>
                            )}
                            {hasPermission('projectTasks', 'delete') && (
                              <DropdownMenuItem
                                onClick={(e) => {
                                  onDialogChange('delete-task', true, { id: task?.id }), e.stopPropagation();
                                }}
                              >
                                <Typography variant="small">Delete</Typography>
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>

                        {/* <div className="flex justify-end w-full gap-2 md:flex-col lg:flex-row">
                        <Button size={'sm'} variant={'outline'} className="border-primary">
                          <Edit size={16} onClick={() => onDialogChange('add-edit-task', true, task)} />
                        </Button>
                        <Button size={'sm'} variant={'outline'} className="border-red-500 text-red-500">
                          <Trash size={16} onClick={() => onDialogChange('delete-task', true, { id: task?.id })} />
                        </Button>
                      </div> */}
                      </td>
                    )}
                  </tr>
                ))}
              {projectTasks.length === 0 && (
                <tr>
                  <td align="center" colSpan={8}>
                    <EntitiesNotFound name="Project Tasks" />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}

        {action !== 'project-task' && (
          <div>
            <div className="py-6 px-10 pb-8">
              <Typography variant="body">{project?.name || '--'}</Typography>
            </div>
            <div className="pt-4 py-2 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-y-16 gap-x-4 px-10">
              <div>
                <Typography variant="body-small" className="text-[#8a8a8b] mb-2">
                  Project Code
                </Typography>
                <Typography variant="small">{project?.code || '--'}</Typography>
              </div>
              <div>
                <Typography variant="body-small" className="text-[#8a8a8b] mb-2">
                  Project Name
                </Typography>
                <Typography variant="small">{project?.name || '--'}</Typography>
              </div>
              <div>
                <Typography variant="body-small" className="text-[#8a8a8b] mb-2">
                  Client Name
                </Typography>
                <Typography variant="small">{project?.clientName || '--'}</Typography>
              </div>
              <div>
                <Typography variant="body-small" className="text-[#8a8a8b] mb-3">
                  Start Date
                </Typography>
                <div className="flex gap-2">
                  <img className="w-4 h-4" src="/images/sidebar-inactive/Calendar.svg" />
                  <Typography variant="small">
                    {project?.startDate ? dateUtil(project?.startDate).format('dd-MM-yyyy') : '--'}
                  </Typography>
                </div>
              </div>
              <div>
                <Typography variant="body-small" className="text-[#8a8a8b] mb-3">
                  Last Updated
                </Typography>
                <div className="flex gap-2">
                  <img className="w-4 h-4" src="/images/sidebar-inactive/Calendar.svg" />
                  <Typography variant="small">
                    {project?.endDate ? dateUtil(project?.endDate).format('dd-MM-yyyy') : '--'}
                  </Typography>
                </div>
              </div>
              <div>
                <Typography variant="body-small" className="text-[#8a8a8b] mb-2">
                  Project Incharge
                </Typography>
                <Typography variant="small">
                  {project?.incharge && typeof project.incharge === 'object' && project.incharge.fullName
                    ? project?.incharge?.fullName
                    : '--'}
                </Typography>
              </div>
              <div>
                <Typography variant="body-small" className="text-[#8a8a8b] mb-2">
                  Project Members
                </Typography>
                <Typography variant="small">
                  {Array.isArray(project?.members) && project.members.length > 0
                    ? project.members.map((member) => member.fullName).join(', ')
                    : '--'}
                </Typography>
              </div>
              <div>
                <Typography variant="body-small" className="text-[#8a8a8b] mb-2">
                  Project Description
                </Typography>
                <Typography variant="small">{project?.description || '--'}</Typography>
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
                  className={`py-1 px-4 w-max  text-xs rounded-2xl font-medium ${project.status === 'Active'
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
                <Typography variant="small">{project?.priority || '--'}</Typography>
              </div>
            </div>
          </div>
        )}
      </div>

      {dialogs['add-edit-projects'] && <AddEditProjects dialogKey="add-edit-projects" fetchAgain={fetchProjects} />}
      {dialogs['add-edit-task'] && <AddEditTask dialogKey="add-edit-task" fetchAgain={fetchTask} />}
      {dialogs['delete-task'] && <DeleteTask dialogKey="delete-task" fetch={fetchTask} />}
      {dialogs['deleteProjects'] && <DeleteProjects dialogKey="deleteProjects" fetchAgain={fetchProjects} />}
      {dialogs['delete-card'] && <DeleteCard dialogKey="delete-card" fetch={fetchCards} />}
    </Fragment>
  );
};

export default ProjectsDetails;
