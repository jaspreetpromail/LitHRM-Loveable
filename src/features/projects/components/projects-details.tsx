import FilterSelect from '@/components/common/filter-select';
import Loader from '@/components/common/loaders/loader';
import MultiSelectCheckbox from '@/components/common/multi-select-checkbox';
import { Table, TableBody, TableData, TableHead, TableHeader, TableRow } from '@/components/common/table';
import { Typography } from '@/components/common/typography';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { PRIORITY, PROJECT_STATUS } from '@/constants/select-options';
import Container from '@/features/layouts/container';
import EntitiesNotFound from '@/features/shared/entities-not-found';
import Header, { HeaderPageTitle } from '@/features/shared/header';
import useMultiSelect from '@/hooks/useMultiSelect';
import { getById, search } from '@/http/generic-api';
import { useCardsStore, useDialogStore, useTaskStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { ICardList, IProject, ITask } from '@/types/project';
import cn from '@/utils/cn';
import { dateUtil } from '@/utils/date';
import { Fragment, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate, useParams } from 'react-router-dom';
import AddTaskList from './add-card-list';
import AddEditProjects from './add-edit-projects';
import AddEditTask from './add-edit-task';
import DeleteCard from './delete-card';
import DeleteProjects from './delete-projects';
import DeleteTask from './delete-task';
import TaskCard from './task-card';
import { useActionStore } from './toggle-store';
import { ArrowLeft } from 'lucide-react';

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
  const [loading, setLoading] = useState(false);
  const { id } = useParams();
  const [project, setProject] = useState<IProject | null>(null);
  const { onDialogChange, dialogs } = useDialogStore();
  const { action, setAction } = useActionStore();
  const projectId = useParams<{ id: string }>().id!;
  const [viewType, setViewType] = useState<'list' | 'card'>('list');
  const { hasPermission } = useUserPermissionsStore();
  const navigate = useNavigate();
  const multiSelect = useMultiSelect(projectTasks);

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
      const response = await getById<IProject>('projects', projectId);
      if (response) setProject(response);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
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
      const response = await search<ITask>('projectTasks', {
        pageNo,
        pageSize,
        query: { projectId, ...filters },
      });
      if (response) setTasks(response);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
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
      const response = await search<ICardList>('cardLists', { query: { projectId } });
      if (response) setCardList(response);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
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
        <div className="flex items-center justify-center">
          <Button variant="ghost" className="text-black hover:text-[var(--primary-color)]" size="sm" onClick={() => navigate(-1)}>
            <ArrowLeft />
          </Button>
          <HeaderPageTitle>
            {action === 'project-details' ? 'Project Details' : `${project?.name || '--'}`}
          </HeaderPageTitle>
        </div>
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
          </div>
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
          <Button
            variant="destructive"
            className="w-max text-sm"
          // onClick={deleteSelectedItems}
          >
            Delete Selected Project Task ({multiSelect.selectedCount})
          </Button>
        </div>
      )}


        <div className="flex gap-14 md:gap-0 overflow-auto no-scrollbar">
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
      <Container pagination={true} className={viewType === 'card' ? 'w-max' : 'w-full'}>

        {action === 'project-task' && viewType === 'list' && (
          <div className="no-scrollbar h-full w-full overflow-auto rounded-b-xl">
            <Table className={cn('w-full hxl:w-full', loading && 'w-full', projectTasks?.length <= 0 && 'w-full')}>
              <TableHead>
                <TableRow className="text-xs border-b h-12">
                  {hasPermission('projectTasks', 'bulkDelete') && (
                    <TableHeader className="pl-8 min-w-20">
                      <MultiSelectCheckbox
                        checked={multiSelect.isAllSelected}
                        onCheckedChange={multiSelect.toggleAll}
                        disabled={!hasPermission('projectTasks', 'delete')}
                      />
                    </TableHeader>
                  )}
                  <TableHeader
                    className={cn('min-w-32', !hasPermission('projectTasks', 'bulkDelete') && 'pl-8')}
                  > Task Name</TableHeader>
                  <TableHeader className="min-w-32">Priority</TableHeader>
                  <TableHeader className="min-w-32">Status</TableHeader>
                  <TableHeader className="min-w-32">Category</TableHeader>
                  <TableHeader className="min-w-32">Created On</TableHeader>
                  <TableHeader className="min-w-32">Due Date</TableHeader>
                  {showActionColumn && <TableHeader className="min-w-10 text-end pr-8">Action</TableHeader>}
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
                  projectTasks?.map((task) => {
                    return (
                      <TableRow key={task.id} className="hover:bg-[#F2F2F2]">
                        {hasPermission('projectTasks', 'bulkDelete') && (
                          <TableData className="pl-8 text-[#4A4949] text-xs capitalize">
                            <MultiSelectCheckbox
                              checked={multiSelect.isSelected(task)}
                              onCheckedChange={() => multiSelect.toggleItem(task)}
                              disabled={!hasPermission('projectTasks', 'delete')}
                            />
                          </TableData>
                        )}
                        <TableData
                          className={cn('text-[#4A4949] text-xs', !hasPermission('projectTasks', 'bulkDelete') && 'pl-8')}
                        >
                          {task?.name || '--'}</TableData>
                        <TableData className="text-[#4A4949] text-xs">{task?.priority || '--'}</TableData>
                        <TableData className="text-[#4A4949] text-xs">{task?.status || '--'}</TableData>
                        <TableData className="text-[#4A4949] text-xs">{task?.category || '--'}</TableData>
                        <TableData className="text-[#4A4949] text-xs">
                          <div className="flex gap-2">
                            {task?.createdOn && (
                              <img className="w-4 h-4" src="/images/sidebar-inactive/Calendar.svg" />
                            )}
                            <Typography variant="table">
                              {task?.createdOn ? dateUtil(task?.createdOn).format('dd-MM-yyyy') : '--'}
                            </Typography>
                          </div>
                        </TableData>
                        <TableData className="text-[#4A4949] text-xs">
                          <div
                            className={`py-1 w-28 rounded-lg ${task?.dueDate && isPastDate(task.dueDate) ? 'bg-red-200' : 'border-transparent'
                              }`}
                          >
                            <div className="flex gap-2 items-center justify-center">
                              {task?.dueDate && (
                                <div
                                  className={cn(
                                    'w-4 h-4',
                                    task?.dueDate && isPastDate(task.dueDate) ? 'bg-[#F75636]' : 'bg-[#B3B8BD]'
                                  )}
                                  style={{
                                    maskImage: 'url("/images/sidebar-inactive/Calendar.svg")',
                                    WebkitMaskImage: 'url("/images/sidebar-inactive/Calendar.svg")',
                                    maskSize: 'contain',
                                    WebkitMaskSize: 'contain',
                                    maskRepeat: 'no-repeat',
                                    WebkitMaskRepeat: 'no-repeat',
                                  }}
                                />
                              )}
                              <Typography
                                variant="table"
                                className={task?.dueDate && isPastDate(task.dueDate) ? 'text-red-600' : ''}
                              >
                                {task?.dueDate ? dateUtil(task.dueDate).format('dd-MM-yyyy') : '--'}
                              </Typography>
                            </div>
                          </div>
                        </TableData>
                        {showActionColumn && (
                          <TableData className="p-2 pr-8 text-end">
                            <DropdownMenu modal={false}>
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
                          </TableData>
                        )}
                      </TableRow>
                    );
                  })
                )}

                {projectTasks.length === 0 && !loading && (
                  <TableRow>
                    <TableData colSpan={8}>
                      <EntitiesNotFound name="Project Task" />
                    </TableData>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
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
      </Container>

      {dialogs['add-edit-projects'] && <AddEditProjects dialogKey="add-edit-projects" fetchAgain={fetchProjects} />}
      {dialogs['add-edit-task'] && <AddEditTask dialogKey="add-edit-task" fetchAgain={fetchTask} />}
      {dialogs['delete-task'] && <DeleteTask dialogKey="delete-task" fetch={fetchTask} />}
      {dialogs['deleteProjects'] && <DeleteProjects dialogKey="deleteProjects" fetchAgain={fetchProjects} />}
      {dialogs['delete-card'] && <DeleteCard dialogKey="delete-card" fetch={fetchCards} />}
    </Fragment>
  );
};

export default ProjectsDetails;
