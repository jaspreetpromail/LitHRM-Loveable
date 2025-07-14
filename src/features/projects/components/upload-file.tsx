import { Typography } from '@/components/common/typography';
import { Form } from '@/components/ui/form';
import { useDialogStore } from '@/stores';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRef, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';
import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';

interface UploadFileProps {
  dialogKey: string;
  refetch: (data?: { imageUrl: string; taskId?: string }) => void;
  taskId?: string;
}

const UploadFileSchema = z.object({
  name: z.string().min(1, 'File name is required'),
});

export type UploadFileInput = z.infer<typeof UploadFileSchema>;

const UploadFile: React.FC<UploadFileProps> = ({ dialogKey, refetch, taskId }) => {
  const { onDialogChange } = useDialogStore();
  const [loading, setLoading] = useState<boolean>(false);
  const [file, setFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const form = useForm<UploadFileInput>({
    resolver: zodResolver(UploadFileSchema),
    // defaultValues: { name: '' },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      form.setValue('name', selectedFile.name);
    }
  };

  const onSubmit: SubmitHandler<UploadFileInput> = async () => {
    if (!file) {
      toast.error('Please select a file to upload');
      return;
    }

    setLoading(true);
    try {
      const imageUrl = URL.createObjectURL(file);
      toast.success('');
      refetch({ imageUrl, taskId }); 
      onDialogChange(dialogKey, false);
    } catch (error) {
      toast.error('');
    } finally {
      setLoading(false);
    }
  };

  return (
    <CustomDialog title="Image" className="max-w-[500px]" dialogKey={dialogKey}>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-4" noValidate>
          <div
            className="w-full h-20 flex items-center justify-center border-2 border-dashed rounded-lg cursor-pointer"
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              type="file"
              hidden
              ref={fileInputRef}
              onChange={handleFileChange}
              
            />
            <Typography variant="body-small" className="text-gray-400">
              {file ? file.name : 'Select Image'}
            </Typography>
          </div>
          <div className="flex justify-center">
            <LoadingButton isLoading={loading}>Submit</LoadingButton>
          </div>
        </form>
      </Form>
    </CustomDialog>
  );
};

export default UploadFile;