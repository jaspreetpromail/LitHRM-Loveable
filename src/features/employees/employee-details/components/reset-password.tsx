import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import { Typography } from '@/components/common/typography';
import PasswordField from '@/components/form/password-field';
import { Form } from '@/components/ui/form';
import { update } from '@/http/generic-api';
import { useDialogStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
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
}

const ChangePassword: React.FC<ChangePasswordProps> = ({ dialogKey }) => {
  const { dialogs, onDialogChange, data } = useDialogStore();
  const [loading, setLoading] = useState<boolean>(false);
    const { hasPermission } = useUserPermissionsStore();


  const form = useForm<ChangePasswordInput>({
    resolver: zodResolver(ChangePasswordSchema),
    defaultValues: {
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit: SubmitHandler<ChangePasswordInput> = async (values) => {
    const payload = removeKey(values, ['confirmPassword']);
    try {
       if (!hasPermission('users', 'resetPassword')) {
        return;
      }
      setLoading(true);
      const response = await update<IResetPassword, IResetPassword>(
        'users/resetPassword',
        data?.id,
        payload,
      );
      if (response) {
        onDialogChange(dialogKey, false);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    return () => form.reset();
  }, [dialogs[dialogKey]]);

  return (
    <CustomDialog title="Reset Password" className="max-w-[500px]" dialogKey={dialogKey}>
      <Typography variant="table">Enter the details below to reset the employee's password.</Typography>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-4" noValidate>
          <PasswordField
            type="password"
            label="New Password"
            name="password"
            control={form.control}
            placeholder="New Password"
          />
          <PasswordField
            type="password"
            name="confirmPassword"
            control={form.control}
            placeholder="Confirm New Password"
            label="Confirm New Password"
          />
          <div className="flex items-center justify-center">
            <LoadingButton isLoading={loading}>Reset Password</LoadingButton>
          </div>
        </form>
      </Form>
    </CustomDialog>
  );
};

export default ChangePassword;
