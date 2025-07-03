import { Typography } from '@/components/common/typography';
import { useThemeStore } from '@/stores/theme';
import { X } from 'lucide-react';
import { useEffect, useRef, useState, Fragment } from 'react';
import toast from 'react-hot-toast';

interface SidebarLogoProps {
  onFilesChange: (files: File[]) => void;
}

const SidebarLogo = ({ onFilesChange }: SidebarLogoProps) => {
  const [files, setFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const { sideBarLogo, updateTheme } = useThemeStore();

  const setMediaFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const selected = Array.from(e.target.files);
    const validFiles: File[] = [];

    const checkDimensions = (file: File): Promise<boolean> => {
      return new Promise((resolve) => {
        if (file.type.includes('image')) {
          const img = new Image();
          const objectURL = URL.createObjectURL(file);
          img.onload = () => {
            URL.revokeObjectURL(objectURL);
            if (img.width !== 129 || img.height !== 44) {
              toast.error(`Image "${file.name}" must be 129x44 pixels.`);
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
      selected.forEach((file, index) => {
        if (results[index]) {
          validFiles.push(file);
        }
      });

      setFiles(validFiles);
      onFilesChange(validFiles);

      if (validFiles[0]) {
        const sideBarLogo = URL.createObjectURL(validFiles[0]);
        updateTheme({ sideBarLogo });
      }

      e.target.value = '';
    });
  };

  const removeMedia = (index: number) => {
    const filesData = files.filter((_, i) => i !== index);
    setFiles(filesData);
    onFilesChange(filesData);

    if (filesData.length === 0) {
      updateTheme({ sideBarLogo: null });
    }
  };

  const triggerFileInput = () => fileInputRef.current?.click();

  useEffect(() => {
    return () => {
      files.forEach((file) => URL.revokeObjectURL(file as any));
      if (sideBarLogo) URL.revokeObjectURL(sideBarLogo);
    };
  }, [files, sideBarLogo]);

  return (
    <Fragment>
      <div className="space-y-4 w-full pt-4 py-2 px-10 flex flex-col items-center justify-center text-center">
        <Typography variant="body-small" className="flex flex-col justify-center items-center">
          Sidebar Logo
        </Typography>
        <div
          className="w-[128px] h-[44px] flex justify-center border-2 border-dashed rounded-lg relative cursor-pointer"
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
                <div key={i} className="relative w-[129px] h-[44px] bg-gray-100 rounded-lg border group">
                  {file.type.includes('image') && (
                    <img src={objectURL} alt="" className="w-[129px] h-[44px] object-contain" />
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
          Upload file with dimensions 129x44px, in JPG or PNG formats.
        </Typography>
      </div>
    </Fragment>
  );
};

export default SidebarLogo;
