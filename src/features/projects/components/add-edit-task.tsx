import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import DateField from '@/components/form/date-field';
import TextAreaField from '@/components/form/form-text-area';
import SelectField from '@/components/form/select-field';
import MultiSelectTags from '@/components/form/tags-input/select-tag';
import TextField from '@/components/form/text-field';
import { Form } from '@/components/ui/form';
import { CATEGORY, PRIORITY, PROJECT_STATUS } from '@/constants/select-options';
import { useDialogStore } from '@/stores';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { z } from 'zod';

interface AddTaskProps {
  dialogKey: string;
  fetchAgain: () => void;
}

const Schema = z.object({
  name: z.string(),
  priority: z.string(),
  status: z.string(),
  dueDate: z.string(),
  category: z.string(),
  createdOn: z.string(),
  description: z.string(),
});

export type TaskDetailsInput = z.TypeOf<typeof Schema>;

const AddEditTask: React.FC<AddTaskProps> = ({ dialogKey, fetchAgain }) => {
  const { data, dialogs, onDialogChange } = useDialogStore();
  const [loading, setLoading] = useState(false);
  const isEditTrue = Object.keys(data || {}).length > 0 ? true : false;

  const form = useForm({
    resolver: zodResolver(Schema),
    defaultValues: {
      name: '',
      priority: '',
      status: '',
      dueDate: '',
      projectMembers: '',
      category: '',
      createdOn: '',
      description: '',
    },
  });

  const onSubmit: SubmitHandler<TaskDetailsInput> = async (values) => {
    const payload = {
      name: values.name,
      // description: values.description,
      priority: values.priority,
      status: values.status,
      dueDate: values.dueDate,
      category: values.category,
      createdOn: values.createdOn,
    };

    // try {
    //   setLoading(true);
    //   await create<IAddDepartment, IDepartment>('departments', payload);
    //   onDialogChange('addDepartment', false);
    //   fetchAgain();
    // } catch (error) {
    //   toast.error('Unable to add department');
    // } finally {
    //   setLoading(false);
    // }
  };

  useEffect(() => {
    return () => form.reset();
  }, [dialogs[dialogKey]]);

  const prjctmbrsOptions = [
    { label: 'Jashan', value: 'jashan' },
    { label: 'Balwinder', value: 'balwinder' },
    { label: 'Mohit', value: 'mohit' },
    { label: 'Hardeep', value: 'hardeep' },
    { label: 'Sakshi', value: 'sakshi' },
  ];

  return (
    <CustomDialog
      className="max-h-[520px] md:max-h-[100%] max-w-[500px] overflow-auto no-scrollbar"
      dialogKey={dialogKey}
      title={isEditTrue ? 'Edit Task' : 'Add Task'}
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col justify-between" noValidate>
          <div className="space-y-1">
            <TextField
              name="name"
              control={form.control}
              type="text"
              placeholder="Task name"
              label="Task Name"
              className="w-full mt-4"
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-1 md:gap-4">
              <div className="w-full">
                <SelectField
                  isMandatory={true}
                  name="priority"
                  control={form.control}
                  options={PRIORITY}
                  label="priority"
                  placeholder="eg.Jhone"
                />
              </div>
              <div className="w-full">
                <SelectField
                  isMandatory={true}
                  name="status"
                  control={form.control}
                  options={PROJECT_STATUS}
                  label="Status"
                  placeholder="eg.Jhone"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-1 md:gap-4">
              <div className="w-full">
                <MultiSelectTags
                  name="projectMembers"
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
                  placeholder="eg.Jhone"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-1 md:gap-4">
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
              <div className="w-full">
                <DateField
                  isMandatory={true}
                  disabledDates={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                  formClass="w-full"
                  name="createdOn"
                  control={form.control}
                  label="Created On"
                />
              </div>
            </div>

            <div className="w-full">
              <TextAreaField name="description" type='text' control={form.control} rows={5} placeholder="Description" label='Description'/>
            </div>

          </div>
          <div className=" flex justify-center ml-1 gap-3 mt-4">
            <LoadingButton
              isLoading={loading}
              className="bg-orange-400 py-2 px-8 text-white font-bold rounded hover:bg-orange-400"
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
