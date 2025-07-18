import { Typography } from '@/components/common/typography';
import { useThemeStore } from '@/stores/theme';
import { X } from 'lucide-react';
import { useEffect, useRef, useState, Fragment } from 'react';
import toast from 'react-hot-toast';

interface LoginPageLogoProps {
  onFilesChange: (files: File[]) => void;
}

const LoginPageLogo = ({ onFilesChange }: LoginPageLogoProps) => {
  const [files, setFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const { loginPageLogo, updateTheme } = useThemeStore(); 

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

    const validFiles: File[] = [];

    const checkDimensions = (file: File): Promise<boolean> => {
      return new Promise((resolve) => {
        if (!file.type.includes('image')) {
          toast.error(`File "${file.name}" must be an image`);
          resolve(false);
          return;
        }

        const img = new Image();
        const objectURL = URL.createObjectURL(file);
        img.onload = () => {
          URL.revokeObjectURL(objectURL);
          if (img.width !== 228 || img.height !== 78) {
            toast.error(`Image "${file.name}" must be exactly 228x78 pixels`);
            resolve(false);
          } else {
            resolve(true);
          }
        };
        img.onerror = () => {
          URL.revokeObjectURL(objectURL);
          toast.error(`Failed to load image "${file.name}"`);
          resolve(false);
        };
        img.src = objectURL;
      });
    };

    const results = await Promise.all(selected.map(checkDimensions));
    selected.forEach((file, index) => {
      if (results[index]) {
        validFiles.push(file);
      }
    });

    if (validFiles.length > 0) {
      setFiles(validFiles);
      onFilesChange(validFiles);
      const loginPageLogo = URL.createObjectURL(validFiles[0]);
      updateTheme({ loginPageLogo });
    }

    e.target.value = '';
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
      if (loginPageLogo) URL.revokeObjectURL(loginPageLogo);
    };
  }, [files, loginPageLogo]);

  return (
    <Fragment>
      <div className="space-y-4 w-full pt-4 py-2 px-10 flex flex-col items-center justify-center text-center">
        <Typography variant="body-small" className="flex flex-col justify-center items-center">
          Login Page Logo
        </Typography>
        <div
          className="w-[228px] h-[78px] flex justify-center border-2 border-dashed rounded-lg relative cursor-pointer"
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
            {files.map((file, i) => {
              const objectURL = URL.createObjectURL(file);
              return (
                <div key={i} className="relative w-[228px] h-[78px] bg-gray-100 rounded-lg border group">
                  {file.type.includes('image') && (
                    <img src={objectURL} alt="" className="w-[228px] h-[78px] object-contain" />
                  )}
                  <div className="absolute right-[-30px] top-0 flex flex-col gap-1">
                    <div
                      onClick={(e) => {
                        e.stopPropagation();
                        removeMedia(i);
                      }}
                      className="w-5 h-5 flex items-center rounded-full bg-gray-300 justify-center"
                    >
                      <X size={16} />
                    </div>
                    <div
                      onClick={(e) => {
                        e.stopPropagation();
                        triggerFileInput();
                      }}
                      className="h-5 w-5 flex items-center rounded-full bg-gray-300 justify-center"
                    >
                      <img src="/images/upload-ic.svg" className="h-6 w-6" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          {files.length === 0 && (
            <Typography
              variant="body-small"
              className="absolute inset-0 flex items-center justify-center text-gray-400 pointer-events-none"
            >
              Select Image
            </Typography>
          )}
        </div>
        <Typography variant="small" className="text-gray-400">
          Upload file with dimensions 228x78px, in JPG or PNG formats.
        </Typography>
      </div>
    </Fragment>
  );
};

export default LoginPageLogo;