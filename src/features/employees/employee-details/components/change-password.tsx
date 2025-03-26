import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import { Typography } from '@/components/common/typography';
import TextField from '@/components/form/text-field';
import { DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Form } from '@/components/ui/form';
import { useDialogStore } from '@/stores';
import { zodResolver } from '@hookform/resolvers/zod';
import { Dialog } from '@radix-ui/react-dialog';
import { SubmitHandler, useForm } from 'react-hook-form';
import { z } from 'zod';

interface ChangePasswordProps {
  dialogKey: string;
}

const ChangePasswordSchema = z
  .object({
    newPassword: z.string().min(6, 'Password should be at least 6 characters long.'),
    confirmPassword: z.string().min(6, 'Password should be at least 6 characters long.'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords don't match.",
    path: ['confirmPassword'],
  });

export type ChangePasswordInput = z.TypeOf<typeof ChangePasswordSchema>;

interface changePasswordPayload {
  password: string;
  userId: string;
}

const ChangePassword: React.FC<ChangePasswordProps> = ({ dialogKey }) => {
  const { dialogs, onDialogChange } = useDialogStore();

  const form = useForm<ChangePasswordInput>({
    resolver: zodResolver(ChangePasswordSchema),
    defaultValues: {
      newPassword: '',
      confirmPassword: '',
    },
  });

  const onSubmit: SubmitHandler<ChangePasswordInput> = async (values) => {};

  return (
    <CustomDialog title="Reset Password" className="max-w-[500px]" dialogKey={dialogKey}>
      <Typography variant="table">Enter the details below to reset the employee's password.</Typography>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-4" noValidate>
          <TextField
            type="password"
            label="New Password"
            name="newPassword"
            control={form.control}
            placeholder="New Password"
          />
          <TextField
            type="password"
            name="confirmPassword"
            control={form.control}
            placeholder="Confirm New Password"
            label="Confirm New Password"
          />
          <div className="flex items-center justify-center">
            <LoadingButton>Reset Password</LoadingButton>
          </div>
        </form>
      </Form>
    </CustomDialog>
  );
};

export default ChangePassword;
