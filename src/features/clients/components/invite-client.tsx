import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import TextField from '@/components/form/text-field';
import { Form } from '@/components/ui/form';
import { create } from '@/http/generic-api';
import { useDialogStore } from '@/stores';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';

interface InviteClientProps {
  dialogKey: string;
}

const Schema = z.object({
  email: z.string().email('Invalid email address'),
});

export type ClientDetailsInput = z.infer<typeof Schema>;

const InviteClient: React.FC<InviteClientProps> = ({ dialogKey }) => {
  const { onDialogChange } = useDialogStore();

  const form = useForm<ClientDetailsInput>({
    resolver: zodResolver(Schema),
    defaultValues: {
      email: '',
    },
  });

  const onSubmit: SubmitHandler<ClientDetailsInput> = async (values) => {
    try {
      const response = await create<{ email: string }, unknown>('organizations/invite', values);
      if (response) {
        onDialogChange(dialogKey, false);
        form.reset();
        toast.success('Client invited successfully');
      }
    } catch (error: unknown) {
      let message = 'Something went wrong';
      if (typeof error === 'string') {
        message = error;
      } else if (error instanceof Error) {
        message = error.message;
      }
      toast.error(message);
    }
  };

  return (
    <CustomDialog
      className="max-h-[470px] md:max-h-[100%] max-w-[500px] rounded-lg overflow-auto no-scrollbar"
      dialogKey={dialogKey}
      title="Invite Client"
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col justify-between gap-2" noValidate>
          <TextField
            name="email"
            label="Email"
            placeholder="Enter company email"
            isMandatory
            control={form.control}
            type="email"
          />

          <div className="flex justify-center mt-4">
            <LoadingButton
              isLoading={form.formState.isSubmitting}
              className="bg-primary py-2 px-8 text-white font-bold rounded hover:bg-primary"
            >
              Invite
            </LoadingButton>
          </div>
        </form>
      </Form>
    </CustomDialog>
  );
};

export default InviteClient;
