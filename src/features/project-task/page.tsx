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
import AddEditTask from '@/features/projects/components/add-edit-task';
import DeleteTask from '@/features/projects/components/delete-task';
import EntitiesNotFound from '@/features/shared/entities-not-found';
import Header, { HeaderPageTitle } from '@/features/shared/header';
import useMultiSelect from '@/hooks/useMultiSelect';
import { search } from '@/http/generic-api';
import { useDialogStore, useTaskStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { ITask } from '@/types/project';
import cn from '@/utils/cn';
import { dateUtil } from '@/utils/date';
import { Fragment, useEffect, useState } from 'react';
import toast from 'react-hot-toast';

const ProjectTask = () => {
  const {
    entities: projectTasks,
    filters,
    pageNo,
    pageSize,
    setEntities: setTasks,
    setFilters,
    reset,
  } = useTaskStore();
  const { onDialogChange, dialogs } = useDialogStore();
  const { hasPermission } = useUserPermissionsStore();
  const [loading, setLoading] = useState(false);
  const multiSelect = useMultiSelect(projectTasks);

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

  const fetchTask = async (loading?: boolean) => {
    try {
      if (!hasPermission('projectTasks', 'search')) {
        return;
      }
      setLoading(loading ?? true);
      const response = await search<ITask>('projectTasks', {
        pageNo,
        pageSize,
        query: { ...filters },
      });
      if (response) setTasks(response);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTask();
  }, [pageNo, pageSize, filters]);

  useEffect(() => {
    return () => {
      reset();
      setFilters({});
    };
  }, []);

  const showActionColumn = hasPermission('projectTasks', 'update') || hasPermission('projectTasks', 'delete');

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Project Tasks</HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>

      {/* Filters and View Toggle */}
      {multiSelect.selectedCount === 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 justify-items-center  gap-4 rounded-t-md px-4 py-3 bg-[#E3E5E7]">
          <FilterSelect
            title="Priority"
            className="w-full"
            placeholder="Filter By Priority"
            options={PRIORITY}
            onChange={(value) => handleFilterChange('priority', value)}
          />

          <FilterSelect
            title="Status"
            className="w-full"
            placeholder="Filter By Status"
            options={PROJECT_STATUS}
            onChange={(value) => handleFilterChange('status', value)}
          />

          <div className="flex justify-center items-center md:justify-end w-full md:items-end xl:col-start-5">
            {hasPermission('projectTasks', 'create') && (
              <Button variant="primary" className="w-max" onClick={() => onDialogChange('add-edit-task', true)}>
                + Add Task
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Bulk Delete */}
      {multiSelect.selectedCount > 0 && hasPermission('projectTasks', 'bulkDelete') && (
        <div className="grid grid-cols-1 justify-items-end rounded-t-md h-16 px-4 py-3 bg-[#E3E5E7]">
          <Button
            variant="destructive"
            className="w-max text-sm"
          >
            Delete Selected Project Task ({multiSelect.selectedCount})
          </Button>
        </div>
      )}

      <Container pagination={true}>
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
      </Container>

      {dialogs['add-edit-task'] && <AddEditTask dialogKey="add-edit-task" fetchAgain={fetchTask} />}
      {dialogs['delete-task'] && <DeleteTask dialogKey="delete-task" fetch={fetchTask} />}
    </Fragment>
  );
};

export default ProjectTask;