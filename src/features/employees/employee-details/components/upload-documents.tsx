import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import { Typography } from '@/components/common/typography';
import ImgVidUploader from '@/components/common/uploader';
import PasswordField from '@/components/form/password-field';
import TextField from '@/components/form/text-field';
import { Form } from '@/components/ui/form';
import { update } from '@/http/generic-api';
import { useDialogStore } from '@/stores';
import { getImgFromFile, removeKey } from '@/utils/helpers';
import { zodResolver } from '@hookform/resolvers/zod';
import { X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';

interface UploadDocumentsProps {
  dialogKey: string;
}

const UploadDocumentsSchema = z.object({
  name: z.string().min(1, 'Name is required'),
});

export type UploadDocumentsInput = z.TypeOf<typeof UploadDocumentsSchema>;

interface IResetPassword {
  password: string;
  oldPassword: string;
}

const UploadDocuments: React.FC<UploadDocumentsProps> = ({ dialogKey }) => {
  const { dialogs, onDialogChange, data } = useDialogStore();
  const [loading, setLoading] = useState<boolean>(false);
  const [files, setFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const form = useForm<UploadDocumentsInput>({
    resolver: zodResolver(UploadDocumentsSchema),
    defaultValues: {
      name: '',
    },
  });

  const setMediaFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = e.target.files;

    if (selectedFiles) {
      const fileArray = Array.from(selectedFiles); // Convert FileList to Array
      setFiles([...files, ...fileArray]); // Append new files to existing files
    }
  };

  const removeMedia = (index: number) => {
    const filesData = files.filter((_, i) => i !== index);
    setFiles(filesData);
  };

  const onSubmit: SubmitHandler<UploadDocumentsInput> = async (values) => {
    const formData = new FormData();

    files.forEach((file) => {
      formData.append('media', file);
    });

    formData.append('postData', JSON.stringify(values));
    try {
      setLoading(true);

      for (const pair of formData.entries()) {
        console.log(`${pair[0]}:`, pair[1]);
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
    <CustomDialog title="Upload Documents" className="max-w-[500px]" dialogKey={dialogKey}>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-4" noValidate>
          {/* Old Password Field */}
          <TextField name="name" control={form.control} placeholder="Enter Document Name" label="Document Name" />

          {/* Submit Button */}
          <div
            className="w-full h-20 flex items-center justify-center border-2 border-dashed rounded-lg"
            onClick={() => fileInputRef.current?.click()}
          >
            <input type="file" hidden={true} ref={fileInputRef} onChange={setMediaFile} multiple />
            <Typography variant="body-small" className="text-gray-400">
              Select Documents
            </Typography>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {files.map((file, i) => (
              <div key={i} className="relative w-28 h-28 bg-gray-100 rounded-lg border ">
                <img src={URL.createObjectURL(file)} alt="" className="w-full h-full object-contain" />
                <div
                  onClick={() => removeMedia(i)}
                  className="bg-gray-300 rounded-full w-5 h-5 flex justify-center items-center -right-1 -top-2 absolute"
                >
                  <X size={16} />
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-center">
            <LoadingButton isLoading={loading}>Submit</LoadingButton>
          </div>
        </form>
      </Form>
    </CustomDialog>
  );
};

export default UploadDocuments;
