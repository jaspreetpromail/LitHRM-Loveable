import LoadingButton from '@/components/common/loading-button';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { remove, update, upload } from '@/http/generic-api';
import { useAuthStore } from '@/stores';
import { useDialogStore } from '@/stores/dialog';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';

interface ActiveClientProps {
  dialogKey: string;
  fetch: () => void;
}

const ActiveClient: React.FC<ActiveClientProps> = ({ dialogKey, fetch }) => {
  const { dialogs, onDialogChange, data } = useDialogStore();
  const [loading, setLoading] = useState<boolean>(false);

 const ActiveStatus = async () => {
  try {
    setLoading(true);
    const organizationId = data?.id;
    if (organizationId) {
      await update('organizations/update/status',organizationId, {});
      onDialogChange(dialogKey,false)
      fetch()
    } else {
      toast.error('Organization ID not found');
    }
  } catch (error) {
    toast.error('Failed to update status');
  } finally {
    setLoading(false);
  }
};

  useEffect(() => {
    ActiveStatus();
  }, []);

  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
      <DialogContent className="md:max-w-[450px] max-w-[350px] rounded-md">
        <DialogHeader>
          <DialogTitle>Activate Client</DialogTitle>
        </DialogHeader>
        <div className="flex items-center gap-2">
          <DialogDescription>Are you sure you want to activate this client?</DialogDescription>
          <LoadingButton isLoading={loading} onClick={ActiveStatus}>
            Yes
          </LoadingButton>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ActiveClient;
