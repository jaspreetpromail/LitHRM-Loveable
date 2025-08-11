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
import { Project } from '@/types/project';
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
  dueDate: z.union([z.date(), z.string()]).optional(),
  category: z.string().optional(),
  createdOn: z.union([z.date(), z.string()]).optional(),
  description: z.string().optional(),
  members: z.array(z.string()).optional(),
});

export type TaskDetailsInput = z.TypeOf<typeof Schema>;

const AddEditTask: React.FC<AddTaskProps> = ({ dialogKey, fetchAgain }) => {
  const { data, dialogs, onDialogChange } = useDialogStore();
  const [loading, setLoading] = useState(false);
  const isEditTrue = Object.keys(data || {}).length > 0 ? true : false;
  const isEdit = !!data?.id;
  const [project, setProject] = useState<Project | null>(null);
  const { id } = useParams();
  const { entities, setEntities, pageNo, pageSize, filters, setFilters } = useCardsStore();
  const { hasPermission } = useUserPermissionsStore();

  const form = useForm<TaskDetailsInput>({
    resolver: zodResolver(Schema),
    defaultValues: {
      name: '',
      priority: '',
      status: '',
      cardList: '',
      dueDate: '',
      members: [],
      category: '',
      createdOn: '',
      description: '',
    },
  });

  const onSubmit: SubmitHandler<TaskDetailsInput> = async (values) => {
    const payload = {
      ...values,
      projectId: id,
      members: values.members,
    };

    Object.entries(payload).forEach(([k, v]: any) => {
      if ((Array.isArray(v) && !v?.length) || !v) {
        delete (payload as any)[k];
      }
    });

    try {
      // if (!hasPermission('projectTasks', 'update')) {
      //   return;
      // }
      setLoading(true);
      if (isEdit) {
        await update<TaskDetailsInput, any>('projectTasks', data.id, payload);
        console.log(data);
        toast.success('Project task updated successfully');
      } else {
        if (!hasPermission('projectTasks', 'create')) {
          return;
        }
        await create<TaskDetailsInput, any>('projectTasks', payload);
        toast.success('Project task created successfully');
      }
      form.reset();
      fetchAgain();
      onDialogChange(dialogKey, false);
    } catch (error) {
      toast.error('Failed to save project task. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const prjctmbrsOptions =
    project?.members?.map((user) => ({
      value: user.id,
      label: user.fullName,
    })) || [];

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

  const statusOptions = entities
    .filter((i) => i?.id)
    .map((item) => ({
      value: item.id,
      label: item.name,
    }));

  const fetchCards = async () => {
    if (entities.length > 0) return;
    try {
      if (!hasPermission('cardLists', 'search')) {
        return;
      }
      setLoading(true);
      const projectId = id as string;
      const response = await search<any>('cardLists', { query: { projectId } });
      if (response) setEntities(response);

      // if (response) {

      //   setEntities({
      //     ...response,
      //     items: [{ name: "Default" }, ...response.items]
      //   });
      // }
    } catch (err) {
      toast.error('Unable to get card Lists');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCards();
  }, [pageNo, pageSize, filters]);

  const fillForm = (data: Partial<any> & { id?: string }) => {
    form.reset({
      ...data,
      members: data?.members?.map((m: Employee) => m.id),
      status: typeof data?.status === 'object' ? data.status : (data?.status ?? ''),
      cardList: typeof data?.cardList === 'object' ? data.cardList.id : (data?.cardList ?? ''),
    });
  };

  useEffect(() => {
    if (data) {
      fillForm(data);
    }
  }, [data]);

  useEffect(() => {
    fetchProjects();
  }, [id]);

  useEffect(() => {
    return () => {
      form.reset(), fillForm({});
    };
  }, [dialogs[dialogKey]]);

  return (
    <CustomDialog
      className="max-h-[520px] md:max-h-[100%] max-w-[500px] overflow-auto no-scrollbar"
      dialogKey={dialogKey}
      title={isEditTrue ? 'Edit Task' : 'Add Task'}
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col justify-between" noValidate>
          <div className="space-y-1">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-1 md:gap-4">
              <TextField
                name="name"
                control={form.control}
                type="text"
                placeholder="Task name"
                label="Task Name"
                className="w-full mt-4"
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
                  options={statusOptions}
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
                  items={prjctmbrsOptions}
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
