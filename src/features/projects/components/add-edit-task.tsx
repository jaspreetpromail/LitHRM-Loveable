import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import DateField from '@/components/form/date-field';
import TextAreaField from '@/components/form/form-text-area';
import SelectField from '@/components/form/select-field';
import MultiSelectTags from '@/components/form/tags-input/select-tag';
import TextField from '@/components/form/text-field';
import { Form } from '@/components/ui/form';
import { CATEGORY, PRIORITY, PROJECT_STATUS } from '@/constants/select-options';
import { create, getById, search, update } from '@/http/generic-api';
import { useCardsStore, useDialogStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { Employee } from '@/types/employee';
import { ICardList, IProject, ITask } from '@/types/project';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { useParams } from 'react-router-dom';
import { z } from 'zod';

interface AddTaskProps {
  dialogKey: string;
  fetchAgain: () => void;
}

const Schema = z.object({
  name: z.preprocess(
    (val) => (typeof val === 'number' ? String(val) : val),
    z.string().min(1, 'Task name is required').max(150, 'Task name must be at most 150 characters')
  ),
  priority: z.string().optional(),
  status: z.string().optional(),
  cardList: z.string().optional(),
  projectId: z.string().optional(),
  dueDate: z.date({
    required_error: 'Due date is required',
    invalid_type_error: 'Due date must be a valid date',
  }),
  category: z.string().optional(),
  createdOn: z.date({
    required_error: 'Created on is required',
    invalid_type_error: 'Created on must be a valid date',
  }),
  description: z.string().optional(),
  members: z.array(z.string()).optional(),
});

export type TaskDetailsInput = z.TypeOf<typeof Schema>;

const AddEditTask: React.FC<AddTaskProps> = ({ dialogKey, fetchAgain }) => {
  const { data, dialogs, onDialogChange } = useDialogStore();
  const [loading, setLoading] = useState(false);
  const isEditTrue = Object.keys(data || {}).length > 0 ? true : false;
  const isEdit = !!data?.id;
  const [project, setProject] = useState<IProject | null>(null);
  const [projectsList, setProjectsList] = useState<IProject[]>([]);
  const { id } = useParams();
  const { entities, setEntities, pageNo, pageSize, filters, setFilters, reset } = useCardsStore();
  const { hasPermission } = useUserPermissionsStore();

  const form = useForm<TaskDetailsInput>({
    resolver: zodResolver(Schema),
    defaultValues: {
      name: '',
      priority: '',
      status: '',
      cardList: '',
      projectId: '',
      dueDate: undefined,
      members: [],
      category: '',
      createdOn: undefined,
      description: '',
    },
  });

  const watchProjectId = form.watch('projectId');
  const activeProjectId = id || watchProjectId;

  type ProjectTaskPayload = TaskDetailsInput & { projectId?: string };

  const onSubmit: SubmitHandler<TaskDetailsInput> = async (values) => {
    const payload: ProjectTaskPayload = {
      ...values,
      projectId: activeProjectId,
      members: values.members,
    };

    if (!payload.projectId) {
      toast.error('Project is required');
      return;
    }

    try {
      setLoading(true);
      if (isEdit) {
        await update<TaskDetailsInput, ITask>('projectTasks', data.id, payload);
        toast.success('Project task updated successfully');
      } else {
        if (!hasPermission('projectTasks', 'create')) {
          return;
        }
        await create<TaskDetailsInput, ITask>('projectTasks', payload);
        toast.success('Project task created successfully');
      }
      form.reset();
      fetchAgain();
      onDialogChange(dialogKey, false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  const membersOptions =
    project?.members?.map((user) => ({
      value: user.id,
      label: user.fullName,
    })) || [];

  const fetchProjectDetails = async (projectId: string) => {
    try {
      if (!hasPermission('projects', 'get')) {
        return;
      }
      setLoading(true);
      const response = await getById<IProject>('projects', projectId);
      if (response) setProject(response);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  const fetchProjectsList = async () => {
    try {
      const response = await search<IProject>('projects', { pageNo: 1, pageSize: 100, query: {} });
      if (response) setProjectsList(response.items);
    } catch (error) {
      // toast.error(error instanceof Error ? error.message : String(error));
    }
  };

  const cardListOptions = entities
    .filter((i) => i?.id)
    .map((item) => ({
      value: item.id,
      label: item.name,
    }));

  const fetchCards = async () => {
    if (!activeProjectId) return;
    // if (entities.length > 0) return; // Force refresh might be better if project changes, but keeping basic check
    try {
      if (!hasPermission('cardLists', 'search')) {
        return;
      }
      // setLoading(true); // Avoid spinner flicker on multi-fetches
      const response = await search<ICardList>('cardLists', { query: { projectId: activeProjectId } });
      if (response) setEntities(response);
    } catch (error) {
      // toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      // setLoading(false);
    }
  };

  useEffect(() => {
    fetchCards();
  }, [activeProjectId]);

  useEffect(() => {
    if (activeProjectId) {
      fetchProjectDetails(activeProjectId);
    } else {
      setProject(null);
    }
  }, [activeProjectId]);

  useEffect(() => {
    if (!id) {
      fetchProjectsList();
    }
  }, [id]);


  const fillForm = (task: Partial<ITask> & { id?: string }) => {
    form.reset({
      ...task,
      projectId: task.projectId || (id ?? ''),
      dueDate: task.dueDate ? new Date(task.dueDate) : undefined,
      createdOn: task.createdOn ? new Date(task.createdOn) : undefined,
      members:
        task?.members?.map((member: Employee | string) => (typeof member === 'string' ? member : member?.id ?? '')) ?? [],
      status: typeof task?.status === 'object' ? task.status : task?.status ?? '',
      cardList: typeof task?.cardList === 'object' ? task.cardList.id : task?.cardList ?? '',
    });
  };

  useEffect(() => {
    if (data) {
      fillForm(data);
    } else {
      // Reset if no data (add mode)
      if (id) {
        form.setValue('projectId', id);
      }
    }
  }, [data, id]);

  useEffect(() => {
    return () => {
      form.reset();
      setProject(null);
      reset();
    };
  }, [dialogs[dialogKey]]);

  const projectOptions = projectsList.map(p => ({
    label: p.name,
    value: p.id
  }));

  return (
    <CustomDialog
      className="max-h-[520px] md:max-h-[100%] max-w-[500px] overflow-auto no-scrollbar"
      dialogKey={dialogKey}
      title={isEditTrue ? 'Edit Task' : 'Add Task'}
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col justify-between" noValidate>
          <div className="space-y-1">
            {!id && (
              <div className="w-full mt-4">
                <SelectField
                  isMandatory={true}
                  name="projectId"
                  control={form.control}
                  options={projectOptions}
                  label="Project"
                  placeholder="Select Project"
                />
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-1 md:gap-4">
              <TextField
                name="name"
                control={form.control}
                type="text"
                placeholder="Task name"
                label="Task Name"
                className={!id ? "w-full" : "w-full mt-4"}
                maxLength={150}
              />
              <SelectField
                isMandatory={true}
                name="priority"
                control={form.control}
                options={PRIORITY}
                label="Priority"
                placeholder="Priority"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-1 md:gap-4">
              <div className="w-full">
                <SelectField
                  isMandatory={true}
                  name="status"
                  control={form.control}
                  options={PROJECT_STATUS}
                  label="Status"
                  placeholder="Status"
                />
              </div>
              <div className="w-full">
                <SelectField
                  isMandatory={true}
                  name="cardList"
                  control={form.control}
                  options={cardListOptions}
                  label="CardList"
                  placeholder="CardList"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-1 md:gap-4">
              <div className="w-full">
                <MultiSelectTags
                  name="members"
                  control={form.control}
                  items={membersOptions}
                  placeholder="Project Members"
                  label="Project Members"
                />
              </div>
              <div className="w-full">
                <SelectField
                  isMandatory={true}
                  name="category"
                  control={form.control}
                  options={CATEGORY}
                  label="Category"
                  placeholder="Category"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-1 md:gap-4">
              <div className="w-full">
                <DateField
                  isMandatory={true}
                  formClass="w-full"
                  name="createdOn"
                  control={form.control}
                  label="Created On"
                />
              </div>
              <div className="w-full">
                <DateField
                  isMandatory={true}
                  disabledDates={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                  formClass="w-full"
                  name="dueDate"
                  control={form.control}
                  label="Due Date"
                />
              </div>
            </div>

            <div className="w-full">
              <TextAreaField
                name="description"
                type="text"
                control={form.control}
                rows={5}
                placeholder="Description"
                label="Description"
              />
            </div>
          </div>
          <div className=" flex justify-center ml-1 gap-3 mt-4">
            <LoadingButton
              isLoading={loading}
              className="bg-primary py-2 px-8 text-white font-bold rounded hover:bg-primary"
            >
              Save
            </LoadingButton>
          </div>
        </form>
      </Form>
    </CustomDialog>
  );
};

export default AddEditTask;
