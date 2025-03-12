import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import FormTextArea from '@/components/form/form-text-area';
import TextField from '@/components/form/text-field';
import { Form } from '@/components/ui/form';
import { update } from '@/http/generic-api';
import { useDialogStore } from '@/stores';
import { IEditPolicy, IPolicies } from '@/types/employee';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { z } from 'zod';

interface EditPolicyProps {
  dialogKey: string;
  fetchAgain: () => void;
}

const Schema = z.object({
  text: z.string(),
  link: z.string(),
});

export type PolicyDetailsInput = z.TypeOf<typeof Schema>;

const EditPolicy: React.FC<EditPolicyProps> = ({ dialogKey, fetchAgain }) => {
  const { dialogs, onDialogChange, data } = useDialogStore();

  const form = useForm({
    resolver: zodResolver(Schema),
    defaultValues: {
      text: '',
      link: '',
    },
  });

  const onSubmit: SubmitHandler<PolicyDetailsInput> = async (values) => {
    const payload = {
      text: values.text,
      link: values.link,
    };

    const id = data.id;

    await update<IEditPolicy, IPolicies>('policies', id, payload);
    onDialogChange(dialogKey, false);
    fetchAgain();
  };

  useEffect(() => {
    if (data) {
      form.setValue('text', data.text);
      form.setValue('link', data.link);
    }
  }, [data]);

  return (
    <CustomDialog dialogKey={dialogKey} className="max-w-[500px] mb-4" title="Edit Policy">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col justify-between" noValidate>
          <div className="mb-6">
            <FormTextArea rows={3} name="text" control={form.control} placeholder="Edit policy details" />
          </div>
          <div className="mb-6">
            <TextField name="link" control={form.control} placeholder="Edit policy link" />
          </div>
          <div className=" flex justify-center ml-1 gap-3 mt-4">
            <LoadingButton className="bg-orange-400 py-2 px-8 text-white font-bold rounded hover:bg-orange-400">
              Save
            </LoadingButton>
          </div>
        </form>
      </Form>
    </CustomDialog>
  );
};

export default EditPolicy;
