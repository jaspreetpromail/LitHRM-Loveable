import { useAuthStore } from '@/stores/auth';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useDialogStore } from '@/stores/dialog';
import { create } from '@/http/generic-api';
import { User } from '@/types/employee';
import { useState } from 'react';
import LoadingButton from '@/components/common/loading-button';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import toast from 'react-hot-toast';

interface LogoutProps {
  dialogKey: string;
}

const Logout: React.FC<LogoutProps> = ({ dialogKey }) => {
  const store = useAuthStore();
  const { dialogs, onDialogChange } = useDialogStore();
  const [loading, setLoading] = useState(false);
  const { reset } = useUserPermissionsStore();

  const logout = async () => {
    try {
      setLoading(true); 
      await create<any, User>('auths/logout', {});
      store.logout();
      reset();
      onDialogChange(dialogKey, false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Logout</DialogTitle>
        </DialogHeader>
        <div className="flex items-center gap-2">
          <DialogDescription>Are you sure you really wanna logout ?</DialogDescription>
          <LoadingButton isLoading={loading} onClick={logout}>
            Yes
          </LoadingButton>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default Logout;
