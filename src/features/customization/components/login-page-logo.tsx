import { Typography } from '@/components/common/typography';
import { useThemeStore } from '@/stores/theme';
import { Upload, X } from 'lucide-react';
import { useEffect, useRef, useState, Fragment } from 'react';
import toast from 'react-hot-toast';
import ImageCropperDialog from '@/components/common/image-cropper-dialog';

interface LoginPageLogoProps {
  onFilesChange: (files: File[]) => void;
}

const LoginPageLogo = ({ onFilesChange }: LoginPageLogoProps) => {
  const [files, setFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const { loginPageLogo, updateTheme } = useThemeStore();

  const [isCropDialogOpen, setIsCropDialogOpen] = useState(false);
  const [imageToCrop, setImageToCrop] = useState<string | null>(null);

  const setMediaFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) {
      toast.error('No files selected');
      return;
    }

    const selected = Array.from(e.target.files);
    if (selected.length > 1) {
      toast.error('Please select only one image at a time');
      return;
    }

    const file = selected[0];
    if (!file.type.includes('image')) {
      toast.error(`File "${file.name}" must be an image`);
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setImageToCrop(reader.result as string);
      setIsCropDialogOpen(true);
    };
    reader.readAsDataURL(file);

    e.target.value = '';
  };

  const handleCropComplete = (blob: Blob) => {
    const croppedFile = new File([blob], 'login-logo-cropped.png', { type: 'image/png' });
    const validFiles = [croppedFile];

    setFiles(validFiles);
    onFilesChange(validFiles);
    const newLogoUrl = URL.createObjectURL(croppedFile);
    updateTheme({ loginPageLogo: newLogoUrl });

    setImageToCrop(null);
  };

  const removeMedia = (index: number) => {
    const filesData = files.filter((_, i) => i !== index);
    setFiles(filesData);
    onFilesChange(filesData);

    if (filesData.length === 0) {
      updateTheme({ loginPageLogo: null });
    }
  };

  const triggerFileInput = () => fileInputRef.current?.click();

  useEffect(() => {
    return () => {
      files.forEach((file) => URL.revokeObjectURL(URL.createObjectURL(file)));
    };
  }, [files]);

  return (
    <Fragment>
      <div className="space-y-4 w-full pt-4 py-2 px-10 flex flex-col items-center justify-center text-center">
        <Typography variant="body-small" className="flex flex-col justify-center items-center">
          Login Page Logo
        </Typography>
        <div
          className="w-[160px] h-[64px] flex justify-center border-2 border-dashed rounded-lg relative cursor-pointer"
          onClick={triggerFileInput}
        >
          <input
            type="file"
            hidden={true}
            ref={fileInputRef}
            onClick={(e) => (e.currentTarget.value = '')}
            onChange={setMediaFile}
            accept=".png, .jpeg, .jpg, .heic, .heif, .webp"
          />
          <div className="flex justify-center items-center">
            {files.length > 0
              ? files.map((file, i) => {
                const objectURL = URL.createObjectURL(file);
                return (
                  <div key={i} className="relative w-[160px] h-[64px] bg-gray-100 rounded-lg border group">
                    {file.type.includes('image') && (
                      <img src={objectURL} alt="" className="w-[160px] h-[64px] object-contain" />
                    )}
                    <div className="absolute right-[-30px] top-0 flex flex-col gap-1">
                      <div
                        onClick={(e) => {
                          e.stopPropagation();
                          removeMedia(i);
                        }}
                        className="w-6 h-6 flex items-center rounded-full bg-gray-300 justify-center"
                      >
                        <X size={16} />
                      </div>
                      <div
                        onClick={(e) => {
                          e.stopPropagation();
                          triggerFileInput();
                        }}
                        className="h-6 w-6 flex items-center rounded-full bg-gray-300 justify-center"
                      >
                        <Upload size={14} className="text-gray-800" />
                      </div>
                    </div>
                  </div>
                );
              })
              : loginPageLogo && (
                <div className="relative w-[160px] h-[64px] bg-gray-100 rounded-lg border group">
                  <img src={loginPageLogo} alt="" className="w-[160px] h-[64px] object-contain" />
                  <div className="absolute right-[-30px] top-0 flex flex-col gap-1">
                    <div
                      onClick={(e) => {
                        e.stopPropagation();
                        updateTheme({ loginPageLogo: null });
                      }}
                      className="w-6 h-6 flex items-center rounded-full bg-gray-300 justify-center"
                    >
                      <X size={16} />
                    </div>
                    <div
                      onClick={(e) => {
                        e.stopPropagation();
                        triggerFileInput();
                      }}
                      className="h-6 w-6 flex items-center rounded-full bg-gray-300 justify-center"
                    >
                      <Upload size={14} className="text-gray-800" />
                    </div>
                  </div>
                </div>
              )}
          </div>
          {files.length === 0 && !loginPageLogo && (
            <Typography
              variant="body-small"
              className="absolute inset-0 flex items-center justify-center text-gray-400 pointer-events-none"
            >
              Select Image
            </Typography>
          )}
        </div>
        <Typography variant="small" className="text-gray-400">
          Upload file to crop to 160x64px.
        </Typography>
      </div>

      <ImageCropperDialog
        open={isCropDialogOpen}
        setOpen={setIsCropDialogOpen}
        imageSrc={imageToCrop}
        onCropComplete={handleCropComplete}
        aspectRatio={160 / 64}
        width={160}
        height={64}
      />
    </Fragment>
  );
};

export default LoginPageLogo;
