import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import { Typography } from '@/components/common/typography';
import PasswordField from '@/components/form/password-field';
import { Form } from '@/components/ui/form';
import { update } from '@/http/generic-api';
import { useAuthStore, useDialogStore } from '@/stores';
import { removeKey } from '@/utils/helpers';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';

interface ChangePasswordProps {
  dialogKey: string;
}

const ChangePasswordSchema = z
  .object({
    oldPassword: z.string().min(6, 'Password should be at least 6 character long.'),
    password: z.string().min(6, 'Password should be at least 6 characters long.'),
    confirmPassword: z.string().min(6, 'Password should be at least 6 characters long.'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match.",
    path: ['confirmPassword'],
  });

export type ChangePasswordInput = z.TypeOf<typeof ChangePasswordSchema>;

interface IResetPassword {
  password: string;
  oldPassword: string;
}

const ChangePassword: React.FC<ChangePasswordProps> = ({ dialogKey }) => {
  const { dialogs, onDialogChange, data } = useDialogStore();
  const [loading, setLoading] = useState<boolean>(false);
  const { user, update: updateUser } = useAuthStore();

  const form = useForm<ChangePasswordInput>({
    resolver: zodResolver(ChangePasswordSchema),
    defaultValues: {
      oldPassword: '',
      password: '',
      confirmPassword: '',
    },
  });
  const onSubmit: SubmitHandler<ChangePasswordInput> = async (values) => {
    const payload = removeKey(values, ['confirmPassword']);
    try {
      setLoading(true);
      const response = await update<IResetPassword, any>('users/resetPassword', data?.id, payload);
      if (response) {
        if (user) {
          updateUser({
            ...user,
            updatedAt: new Date().toISOString(),
          } as any);
        }
        onDialogChange(dialogKey, false);
      }
    } catch (error) {
      toast.error('Unable to change password');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    return () => form.reset();
  }, [dialogs[dialogKey]]);

  return (
    <CustomDialog title="Change Password" className="max-w-[500px]" dialogKey={dialogKey}>
      <div className="items-center">
        <Typography variant="table">Update your password details below.</Typography>
        <div>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-4" noValidate>
              {/* Old Password Field */}
              <PasswordField
                type="password"
                name="oldPassword"
                control={form.control}
                placeholder="Enter old password"
                label="Old Password"
              />

              {/* New Password Field */}
              <PasswordField
                type="password"
                name="password"
                control={form.control}
                placeholder="Enter new password"
                label="New Password"
              />

              {/* Confirm New Password Field */}
              <PasswordField
                type="password"
                name="confirmPassword"
                control={form.control}
                placeholder="Re-enter new password"
                label="Confirm New Password"
              />

              {/* Submit Button */}
              <div
                className="flex items-center justify-center"
              >
                <LoadingButton isLoading={loading}>Change Password</LoadingButton>
              </div>
            </form>
          </Form>
        </div>
      </div>
    </CustomDialog>
  );
};

export default ChangePassword;
