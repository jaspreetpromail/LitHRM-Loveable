import LoadingButton from '@/components/common/loading-button';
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
    oldPassword: z. string().min(6, 'Password should be at least 6 character long.'),
    newPassword: z.string().min(6, 'Password should be at least 6 characters long.'),
    confirmPassword: z.string().min(6, 'Password should be at least 6 characters long.'),
  })
  .refine((data) => data.newPassword  === data.confirmPassword, {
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
      oldPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  const onSubmit: SubmitHandler<ChangePasswordInput> = async (data) => {
    onDialogChange('changePassword', false);
  };

  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
      <DialogContent>
        <DialogTitle>Change Password</DialogTitle>
        <div className="items-center">
          {/* <h2 className="text-[#F59E38] text-sm mb-2">Change Password</h2> */}
          <h2 className="text-[#747272] text-xs mb-10">Update your password details below</h2>
          <div>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5" noValidate>
                <TextField
                  type="password"
                  name="oldPassword"
                  control={form.control}
                  placeholder="Old Password"
                />
                <TextField
                  type="password"
                  name="newPassword"
                  control={form.control}
                  placeholder="New Password"
                />
                <TextField
                  type="password"
                  name="confirmPassword"
                  control={form.control}
                  placeholder="Retype New Password"
                />

                <div className="flex items-center justify-center">
                  <LoadingButton>Change password</LoadingButton>
                </div>
              </form>
            </Form>
          </div>
          {/* <Button>Yes</Button> */}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ChangePassword;
