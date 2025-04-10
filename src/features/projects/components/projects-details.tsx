import { Button } from '@/components/ui/button';
import Header, { HeaderPageTitle } from '@/features/shared/header';
import { useDialogStore, useProjectsStore, useSidebarStore } from '@/stores';
import { Policy } from '@/types/policies';
import cn from '@/utils/cn';
import { Fragment, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import AddTask from './add-edit-task';
import { useActionStore } from './toggle-store';
import { Typography } from '@/components/common/typography';
import { Edit, Trash } from 'lucide-react';
import FilterSelect from '@/components/common/filter-select';
import { PRIORITY, PROJECT_STATUS } from '@/constants/select-options';
import AddEditTask from './add-edit-task';
import DeleteTask from './delete-task';

const ProjectsDetails = () => {
  const { expanded } = useSidebarStore();
  const [loading, setLoading] = useState(false);
  const { id } = useParams();
  const [policies, setPolicies] = useState<Policy | null>(null);
  const { onDialogChange } = useDialogStore();
  const { action, setAction } = useActionStore();
  const {
    entities,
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
  } = useProjectsStore();

  const actionToggle = (value: string) => {
    setAction(value);
    setFilters({ projectsType: value });
  };

  const fetchAgain = () => {
    fetchAgain();
  };

  const onPeroritySelectChange = (value: string) => {
    if (value === 'all') {
      setFilters({});
      return;
    }
    setFilters({ departmentName: value });
  };

  const onSelectChange = (value: string) => {
    if (value === 'All') {
      setFilters({});
      return;
    }
    setFilters({ status: value });
  };

  const projectTask = [
    {
      id: 1,
      taskId: '001',
      taskName: 'Initial Setup',
      priority: 'High',
      status: 'In Progress',
      dueDate: '2025-04-15',
      category: 'Feature',
      createdOn: '2025-04-01',
    },
    {
      id: 2,
      taskId: '002',
      taskName: 'Fix Login Bug',
      priority: 'Critical',
      status: 'To Do',
      dueDate: '2025-04-12',
      category: 'Bug',
      createdOn: '2025-04-03',
    },
    {
      id: 3,
      taskId: '003',
      taskName: 'Update Docs',
      priority: 'Medium',
      status: 'Completed',
      dueDate: '2025-04-08',
      category: 'Improvement',
      createdOn: '2025-04-02',
    },
  ];

  //   useEffect(() => {
  //     // fetch();
  //   }, [pageNo, pageSize, filters]);

  const currentProject = entities.find((p: any) => String(p.id) === id);

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>
          {action === 'project-details' ? 'Project Details' : `${currentProject?.name || 'GardenStead'}`}
        </HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-4 2xl:grid-cols-4 justify-items-center gap-4 rounded-t-md px-4 py-3 bg-[#E3E5E7]">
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
              onChange={onPeroritySelectChange}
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

      {action !== 'project-task' && (
        <div
          className={cn(
            'bg-white shadow-lg h-[calc(100dvh-190px)] sm:h-[calc(100dvh-233px)] md:h-[calc(100dvh-170px)] lg:h-[calc(100dvh-172px)] overflow-y-scroll overflow-x-scroll duration-500 transition-all no-scrollbar',
            expanded ? 'w-[calc(100dvw-304px)]' : 'w-[calc(100dvw-129px)]',
          )}
        ></div>
      )}

      {action !== 'project-details' && (
        <div
          className={cn(
            'bg-white shadow-lg h-[calc(100dvh-330px)] sm:h-[calc(100dvh-233px)] md:h-[calc(100dvh-220px)] lg:h-[calc(100dvh-172px)] overflow-y-scroll overflow-x-scroll duration-500 transition-all no-scrollbar',
            expanded ? 'w-[calc(100dvw-304px)]' : 'w-[calc(100dvw-129px)]',
          )}
        >
          <table className="md:w-full w-max text-left">
            <thead className="text-[#a9abac] text-xs">
              <tr className="h-12 border-b w-max">
                <th className="pl-5 p-2 font-thin">Task Id</th>
                <th className="p-2 font-thin">Task Name</th>
                <th className="p-2 font-thin">Priority</th>
                <th className="p-2 font-thin">Status</th>
                <th className="p-2 font-thin">Due Date</th>
                <th className="p-2 font-thin">Category</th>
                <th className="p-2 font-thin">Created On</th>
              </tr>
            </thead>
            <tbody className="w-max">
              {projectTask.map((task) => (
                <tr key={task.id} className="hover:bg-[#F2F2F2] ">
                  <td className="pl-5 p-2">
                    <Typography variant="table">{task?.taskId}</Typography>
                  </td>
                  <td className="p-2">
                    <Typography variant="table">{task?.taskName}</Typography>
                  </td>
                  <td className="p-2">
                    <Typography variant="table">{task?.priority}</Typography>
                  </td>
                  <td className="p-2">
                    <Typography variant="table">{task?.status}</Typography>
                  </td>
                  <td className="p-2">
                    <Typography variant="table">{task?.dueDate}</Typography>
                  </td>
                  <td className="p-2">
                    <Typography variant="table">{task?.category}</Typography>
                  </td>
                  <td className="p-2">
                    <Typography variant="table">{task?.createdOn}</Typography>
                  </td>
                  <td align="right" className="pr-4 p-2">
                    <div className="flex justify-end w-full gap-2 md:flex-col lg:flex-row">
                      <Button size={'sm'} variant={'outline'} className="border-orange-400">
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
        </div>
      )}

      <AddEditTask fetchAgain={fetchAgain} dialogKey="add-edit-task" />
      <DeleteTask fetchAgain={fetchAgain} dialogKey='delete-task' />
    </Fragment>
  );
};

export default ProjectsDetails;
