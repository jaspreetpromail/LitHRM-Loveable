import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import { Button } from '@/components/ui/button';
import { DialogDescription } from '@/components/ui/dialog';
import { Paths } from '@/constants';
import { remove } from '@/http/generic-api';
import { useDialogStore } from '@/stores/dialog';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

interface DeletePolicyProps {
  dialogKey: string;
  fetchAgain: () => void;
}

const DeletePolicy: React.FC<DeletePolicyProps> = ({ dialogKey, fetchAgain }) => {
  const { data, dialogs, onDialogChange } = useDialogStore();
  const navigate = useNavigate();
    const [isLoading, setLoading] = useState(false);


  const deletePolicy = async () => {
    setLoading(true)
    await remove('policies', data);
    setLoading(false)
    navigate(Paths.POLICIES);
    onDialogChange(dialogKey, false);
    fetchAgain();
  };

  return (
    <CustomDialog dialogKey={dialogKey} className="md:max-w-[440px] max-w-[340px] rounded-md" title="Delete Policy">
      <div className="flex items-center gap-2">
        <DialogDescription>Are you sure you really wanna Delete Policy ?</DialogDescription>
        <LoadingButton isLoading={isLoading} onClick={deletePolicy}>Yes</LoadingButton>
      </div>
    </CustomDialog>
  );
};

export default DeletePolicy;
