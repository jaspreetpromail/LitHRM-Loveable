import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import TextAreaField from '@/components/form/form-text-area';
import TextField from '@/components/form/text-field';
import { Form } from '@/components/ui/form';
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
  description: z.string(),
});

export type TaskDetailsInput = z.TypeOf<typeof Schema>;

const AddEditTask: React.FC<AddTaskProps> = ({ dialogKey, fetchAgain }) => {
  const { dialogs, onDialogChange } = useDialogStore();
  const [loading, setLoading] = useState(false);

  const form = useForm({
    resolver: zodResolver(Schema),
    defaultValues: {
      name: '',
      description: '',
    },
  });

  const onSubmit: SubmitHandler<TaskDetailsInput> = async (values) => {
    const payload = {
      name: values.name,
      description: values.description,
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

  return (
    <CustomDialog className="max-w-[500px]" dialogKey={dialogKey} title="Add Task">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col justify-between" noValidate>
          <div className="space-y-2">
            <div className=" w-full mt-4">
              <TextField
                name="name"
                control={form.control}
                type="text"
                placeholder="Task name"
                label="Task Name"
              />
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
