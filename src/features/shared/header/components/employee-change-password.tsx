import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import { Typography } from '@/components/common/typography';
import TextField from '@/components/form/text-field';
import { Form } from '@/components/ui/form';
import { useDialogStore } from '@/stores';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { z } from 'zod';

interface ChangePasswordProps {
  dialogKey: string;
}

const ChangePasswordSchema = z
  .object({
    oldPassword: z.string().min(6, 'Password should be at least 6 character long.'),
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

const EmployeeChangePassword: React.FC<ChangePasswordProps> = ({ dialogKey }) => {
  const { dialogs, onDialogChange } = useDialogStore();

  const form = useForm<ChangePasswordInput>({
    resolver: zodResolver(ChangePasswordSchema),
    defaultValues: {
      oldPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  const onSubmit: SubmitHandler<ChangePasswordInput> = async (data) => {
    onDialogChange(dialogKey, false);
  };

  useEffect(() => {
    return () => form.reset();
  }, []);

  return (
    <CustomDialog title="Change Password" className="max-w-[500px]" dialogKey={dialogKey}>
      <div className="items-center">
        <Typography variant="table">Update your password details below.</Typography>
        <div>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-4" noValidate>
              {/* Old Password Field */}
              <TextField
                type="password"
                name="oldPassword"
                control={form.control}
                placeholder="Enter old password"
                label="Old Password"
              />

              {/* New Password Field */}
              <TextField
                type="password"
                name="newPassword"
                control={form.control}
                placeholder="Enter new password"
                label="New Password"
              />

              {/* Confirm New Password Field */}
              <TextField
                type="password"
                name="confirmPassword"
                control={form.control}
                placeholder="Re-enter new password"
                label="Confirm New Password"
              />

              {/* Submit Button */}
              <div className="flex items-center justify-center">
                <LoadingButton>Change Password</LoadingButton>
              </div>
            </form>
          </Form>
        </div>
      </div>
    </CustomDialog>
  );
};

export default EmployeeChangePassword;
