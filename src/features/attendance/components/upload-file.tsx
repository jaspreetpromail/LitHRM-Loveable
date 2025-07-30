import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import { Typography } from '@/components/common/typography';
import { Form } from '@/components/ui/form';
import { upload } from '@/http/generic-api';
import { useDialogStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useRef, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';

interface UploadFileProps {
  dialogKey: string;
  refetch: () => void;
}

const UploadFileSchema = z.object({
  name: z.string(),
});

export type UploadFileInput = z.TypeOf<typeof UploadFileSchema>;

const UploadFile: React.FC<UploadFileProps> = ({ dialogKey, refetch }) => {
  const { dialogs, onDialogChange, data } = useDialogStore();
  const [loading, setLoading] = useState<boolean>(false);
  const [files, setFiles] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
      const { hasPermission } = useUserPermissionsStore();

  const form = useForm<UploadFileInput>({
    resolver: zodResolver(UploadFileSchema),
    defaultValues: {
      name: '',
    },
  });

  const setMediaFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFiles(selectedFile);
    }
    console.log('object');
  };

  const onSubmit: SubmitHandler<UploadFileInput> = async (values) => {
    console.log('dd');
    if (!files) {
      console.log('Please select a file to upload');
      return;
    }

    const formData = new FormData();

    formData.append('attendanceFile', files);

    try {
      if (!hasPermission('attendances', 'importAttendance')) {
        return;
      }
      setLoading(true);

      const response = await upload('/attendances/import/attendance', formData);
      if (response) {
        onDialogChange(dialogKey, false);
        setFiles(null);
        refetch();
      }
    } catch (error) {
      toast.error('Unable to upload documents');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    return () => {
      form.reset(), setFiles(null);
    };
  }, [dialogs[dialogKey]]);

  return (
    <CustomDialog title="Upload File" className="max-w-[500px]" dialogKey={dialogKey}>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-4" noValidate>
          <div
            className="w-full h-20 flex items-center justify-center border-2 border-dashed rounded-lg"
            onClick={() => fileInputRef.current?.click()}
          >
            <input type="file" hidden={true} ref={fileInputRef} onChange={setMediaFile} />
            <Typography variant="body-small" className="text-gray-400">
              Select File
            </Typography>
          </div>
          <Typography variant="small">{files?.name}</Typography>
          <div className="flex items-center justify-center">
            <LoadingButton isLoading={loading}>Submit</LoadingButton>
          </div>
        </form>
      </Form>
    </CustomDialog>
  );
};

export default UploadFile;
