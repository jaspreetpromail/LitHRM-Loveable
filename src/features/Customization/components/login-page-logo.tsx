import { Typography } from '@/components/common/typography';
import { useLoginPageLogoStore } from '@/stores/login-page-logo';
import { X } from 'lucide-react';
import { useEffect, useRef, useState, Fragment } from 'react';
import toast from 'react-hot-toast';

interface LoginPageLogoProps {
  onFilesChange: (files: File[]) => void;
}

const LoginPageLogo = ({ onFilesChange }: LoginPageLogoProps) => {
  const [previewFiles, setPreviewFiles] = useState<{ file: File; url: string }[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const {loginPageLogoUrl, setLoginPageLogoUrl} = useLoginPageLogoStore()
  
  

  const setMediaFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const selected = Array.from(e.target.files);
    const validFiles: { file: File; url: string }[] = [];

    const checkDimensions = (file: File): Promise<boolean> => {
      return new Promise((resolve) => {
        if (file.type.includes('image')) {
          const img = new Image();
          const objectURL = URL.createObjectURL(file);
          img.onload = () => {
            if (img.width !== 228 || img.height !== 78) {
              toast.error(`Image "${file.name}" must be exactly 228x78px pixels.`);
              URL.revokeObjectURL(objectURL);
              resolve(false);
            } else {
              resolve(true);
            }
          };
          img.onerror = () => {
            URL.revokeObjectURL(objectURL);
            resolve(false);
          };
          img.src = objectURL;
        } else {
          resolve(true);
        }
      });
    };

    Promise.all(selected.map(checkDimensions)).then((results) => {
      results.forEach((isValid, index) => {
        if (isValid) {
          const file = selected[index];
          const url = URL.createObjectURL(file);
          validFiles.push({ file, url });
        }
      });
      setPreviewFiles(validFiles);
      onFilesChange(validFiles.map(({ file }) => file));
      e.target.value = '';
    });
  };

  const removeMedia = (index: number) => {
    const updated = previewFiles.filter((_, i) => i !== index);
    const removed = previewFiles[index];
    URL.revokeObjectURL(removed.url);
    setPreviewFiles(updated);
    onFilesChange(updated.map(({ file }) => file));
  };

  useEffect(() => {
    return () => {
      previewFiles.forEach(({ url }) => URL.revokeObjectURL(url));
    };
  }, [previewFiles]);

  return (
    <Fragment>
      <div className="space-y-2 w-max md:px-10 flex flex-col items-center justify-center py-2 mb:mb-6">
        <Typography variant="body-small" className="flex flex-col justify-center items-center">
          Login Page Logo
        </Typography>
        <div
          className="w-[228px] h-[78px] flex items-center justify-center border-2 border-dashed rounded-lg relative"
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            type="file"
            hidden
            ref={fileInputRef}
            onClick={(e) => (e.currentTarget.value = '')}
            onChange={setMediaFile}
            multiple
            accept=".png, .jpeg, .jpg, .heic, .heif, .pdf, .webp"
          />
          <div className="flex justify-center items-center">
            {previewFiles.map(({ file, url }, i) => (
              <div
                key={i}
                className="relative w-[228px] h-[78px] bg-gray-100 rounded-lg border group"
              >
                {file.type.includes('image') && (
                  <img
                    src={url}
                    alt=""
                    className="w-[228px] h-[78px] object-contain"
                  />
                )}
                {file.type.includes('pdf') && (
                  <iframe
                    src={url}
                    height="78px"
                    width="228px"
                    className="rounded-lg"
                  />
                )}
                <div className="absolute right-[-40px] top-1 flex flex-col gap-1">
                  <div
                    onClick={(e) => {
                      e.stopPropagation();
                      removeMedia(i);
                    }}
                    className="w-8 h-8 flex items-center rounded-full bg-gray-300 justify-center"
                  >
                    <X size={16} />
                  </div>
                  <div
                    onClick={(e) => {
                      e.stopPropagation();
                      e.preventDefault();
                      fileInputRef.current?.click();
                    }}
                    className="h-8 w-8 flex items-center rounded-full bg-gray-300 justify-center"
                  >
                    <img src="/images/upload-ic.svg" className="h-8 w-8" />
                  </div>
                </div>
              </div>
            ))}
          </div>
          {previewFiles.length === 0 && (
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

