import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import { Typography } from '@/components/common/typography';
import { remove } from '@/http/generic-api';
import { useDialogStore } from '@/stores/dialog';
import { useState } from 'react';
import toast from 'react-hot-toast';

interface DeleteDocumentProps {
  dialogKey: string;
  refetch: () => void;
}

const DeleteDocument: React.FC<DeleteDocumentProps> = ({ dialogKey, refetch }) => {
  const { onDialogChange, data } = useDialogStore();
  const [loading, setLoading] = useState(false);

  const deleteDoc = async () => {
    try {
      setLoading(true);
      const response = await remove('documents', data?.id);
      if (response) {
        onDialogChange(dialogKey, false);
        if (refetch) refetch();
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <CustomDialog dialogKey={dialogKey} title="Delete Documents" className="md:max-w-[430px] max-w-[350px] rounded-md">
      <div className="flex items-center gap-2">
        <Typography variant="table">Are you sure you really wanna Delete Documents?</Typography>
        <LoadingButton isLoading={loading} onClick={() => deleteDoc()}>
          Yes
        </LoadingButton>
      </div>
    </CustomDialog>
  );
};

export default DeleteDocument;
