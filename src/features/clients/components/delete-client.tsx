import LoadingButton from '@/components/common/loading-button';
import CustomDialog from '@/components/common/dialog';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { remove } from '@/http/generic-api';
import { useDialogStore } from '@/stores/dialog';
import { useState } from 'react';
import toast from 'react-hot-toast';

interface DeleteClientProps {
  dialogKey: string;
  fetch?: () => void;
}

const DeleteClient: React.FC<DeleteClientProps> = ({ dialogKey, fetch }) => {
  const { dialogs, onDialogChange, data } = useDialogStore();
  const [loading, setLoading] = useState<boolean>(false);

  const DeleteClient = async () => {
    try {
      setLoading(true);

      const response = await remove('organizations', data.id);
      if (response) {
        onDialogChange(dialogKey, false);
        if (fetch) fetch();
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  return (
     <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
      <DialogContent className="md:max-w-[450px] max-w-[350px] rounded-md">
        <DialogHeader>
          <DialogTitle>Delete Client</DialogTitle>
        </DialogHeader>
        <div className="flex items-center gap-2">
          <DialogDescription>Are you sure you really wanna Delete Client ?</DialogDescription>
          <LoadingButton isLoading={loading} onClick={DeleteClient}>
            Yes
          </LoadingButton>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DeleteClient;
