import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import { Typography } from '@/components/common/typography';
import TextField from '@/components/form/text-field';
import { Form } from '@/components/ui/form';
import { update, upload } from '@/http/generic-api';
import { useDialogStore } from '@/stores';
import { zodResolver } from '@hookform/resolvers/zod';
import { X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';

interface UploadDocumentsProps {
  dialogKey: string;
  refetch: () => void;
}

const UploadDocumentsSchema = z.object({
  name: z.string().min(1, 'Name is required'),
});

export type UploadDocumentsInput = z.TypeOf<typeof UploadDocumentsSchema>;

const UploadDocuments: React.FC<UploadDocumentsProps> = ({ dialogKey, refetch }) => {
  const { dialogs, onDialogChange, data } = useDialogStore();
  const [loading, setLoading] = useState<boolean>(false);
  const [files, setFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const title = data ? 'Edit Documents' : 'Upload Documents';

  const form = useForm<UploadDocumentsInput>({
    resolver: zodResolver(UploadDocumentsSchema),
    defaultValues: {
      name: '',
    },
  });

  const setMediaFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = e.target.files;

    if (selectedFiles && selectedFiles.length > 5) {
      toast.error('You can select a maximum of 5 files.');
      return;
    } else if (selectedFiles) {
      const fileArray = Array.from(selectedFiles); // Convert FileList to Array
      setFiles([...files, ...fileArray]); // Append new files to existing files
    }
    console.log(selectedFiles);
  };

  const removeMedia = (index: number) => {
    const filesData = files.filter((_, i) => i !== index);
    setFiles(filesData);
  };

  const onSubmit: SubmitHandler<UploadDocumentsInput> = async (values) => {
    const formData = new FormData();

    files.forEach((file) => {
      formData.append('documents', file);
    });

    formData.append('employee', data?.id);
    formData.append('name', values.name);
    try {
      setLoading(true);

      const response = await upload('/documents', formData);
      if (response) {
        onDialogChange(dialogKey, false);
        form.reset();
        setFiles([]);
        refetch();
      } else {
        setLoading(true);
        const response = await update<any, any>('/documents', data?.id, formData);
        if (response) {
          onDialogChange(dialogKey, false);
          form.reset();
          refetch();
        }
      }
    } catch (error) {
      toast.error('Unable to upload documents');
    } finally {
      setLoading(false);
    }
  };

  const fillForm = (data: any) => {
    form.reset({
      // documents: data?.name ?? '', 
    });
  };

  useEffect(() => {
    if (data) {
      fillForm(data);
    }
  }, [data]);

  useEffect(() => {
    return () => {
      form.reset(), setFiles([])
    };
  }, [dialogs[dialogKey]]);

  return (
    <CustomDialog title={title} className="max-w-[500px]" dialogKey={dialogKey}>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-4" noValidate>
          {/* Old Password Field */}
          <TextField name="name" control={form.control} placeholder="Enter Document Name" label="Document Name" />

          {/* Submit Button */}
          <div
            className="w-full h-20 flex items-center justify-center border-2 border-dashed rounded-lg"
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              type="file"
              hidden={true}
              maxLength={5}
              ref={fileInputRef}
              onChange={setMediaFile}
              multiple
              accept=".png, .jpeg, .jpg, .heic, .heif, .pdf, .webp"
            />
            <Typography variant="body-small" className="text-gray-400">
              Select Documents
            </Typography>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {files.map((file, i) => {
              const objectURL = URL.createObjectURL(file);
              return (
                <div key={i} className="relative w-28 h-28 bg-gray-100 rounded-lg border ">
                  {file.type.includes('image') && (
                    <img src={URL.createObjectURL(file)} alt="" className="w-full h-full object-contain" />
                  )}
                  {file.type.includes('pdf') && (
                    <iframe src={objectURL} height="112px" width="100%" className="rounded-lg"></iframe>
                  )}
                  <div
                    onClick={() => removeMedia(i)}
                    className="bg-gray-300 rounded-full w-5 h-5 flex justify-center items-center -right-1 -top-2 absolute"
                  >
                    <X size={16} />
                  </div>
                </div>
              );
            })}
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

// const onSubmit: SubmitHandler<UploadDocumentsInput> = async (values) => {
//     const formData = new FormData();
//     files.forEach((file) => {
//       formData.append('documents', file);
//     });
//     formData.append('employee', data?.id);
//     formData.append('name', values.name);

//     const payload = {
//       ...values,
//     };

//     try {
//       setLoading(true);
//       if (isEditTrue) {
//         const response = await update<any, any>('/documents', data?.id, payload);
//         if (response) {
//           onDialogChange(dialogKey, false);
//           form.reset();
//           refetch();
//         }
//       } else {
//         const response = await upload('/documents', formData);
//         if (response) {
//           onDialogChange(dialogKey, false);
//           form.reset();
//           setFiles([]);
//           refetch();
//         }
//       }
//     } catch (error) {
//       toast.error('Unable to upload documents');
//     } finally {
//       setLoading(false);
//     }
//   };
