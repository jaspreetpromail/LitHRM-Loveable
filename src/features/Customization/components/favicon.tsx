'use client';

import { Typography } from '@/components/common/typography';
import { useThemeStore } from '@/stores/theme';
import { Upload, X } from 'lucide-react';
import { Fragment, forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import toast from 'react-hot-toast';

interface FaviconProps {
  onFilesChange: (files: File[]) => void;
}

const Favicon = forwardRef(({ onFilesChange }: FaviconProps, ref) => {
  const [files, setFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const { favicon, updateTheme } = useThemeStore();

  const setMediaFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;

    const selected = Array.from(e.target.files).slice(0, 1);
    const validFiles: File[] = []; 

    const checkDimensions = (file: File): Promise<boolean> => {
      return new Promise((resolve) => {
        if (file.type.includes('image')) {
          const img = new Image();
          const objectURL = URL.createObjectURL(file);
          img.onload = () => {
            URL.revokeObjectURL(objectURL);
            resolve(true);
          };
          img.onerror = () => {
            URL.revokeObjectURL(objectURL);
            resolve(false);
          };
          img.src = objectURL;
        } else {
          resolve(false);
        }
      });
    };

    Promise.all(selected.map(checkDimensions)).then((results) => {
      selected.forEach((file, index) => {
        if (results[index]) validFiles.push(file);
      });

      if (validFiles[0]) {
        const objectURL = URL.createObjectURL(validFiles[0]);

        // Save favicon in store + localStorage
        updateTheme({ favicon: objectURL });

        // Apply favicon immediately
        document.querySelectorAll('link[rel="icon"]').forEach((el) => el.remove());
        const link = document.createElement('link');
        link.rel = 'icon';
        link.href = objectURL;
        document.head.appendChild(link);
      }

      setFiles(validFiles);
      onFilesChange(validFiles);
      e.target.value = '';
    });
  };

  const removeMedia = () => {
    setFiles([]);
    onFilesChange([]);
    updateTheme({ favicon: null });
    document.querySelectorAll('link[rel="icon"]').forEach((el) => el.remove());
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  useEffect(() => {
    return () => {
      files.forEach((file) => URL.revokeObjectURL(file as any));
      if (favicon?.startsWith('blob:')) URL.revokeObjectURL(favicon);
    };
  }, [files, favicon]);

  useImperativeHandle(ref, () => ({
    commitFavicon: () => {
      if (favicon) {
        document.querySelectorAll('link[rel="icon"]').forEach((el) => el.remove());
        const link = document.createElement('link');
        link.rel = 'icon';
        link.href = favicon;
        document.head.appendChild(link);
        toast.success('Favicon updated!');
      }
    },
  }));

  return (
    <Fragment>
      <div className="space-y-4 w-max md:px-10 flex flex-col items-center justify-center py-2 mb:mb-6">
        <Typography variant="body-small">Change Favicon</Typography>

        <div
          className="w-[68px] h-[68px] flex items-center justify-center border-2 border-dashed rounded-lg relative"
          onClick={triggerFileInput}
        >
          <input
            type="file"
            hidden
            ref={fileInputRef}
            onClick={(e) => (e.currentTarget.value = '')}
            onChange={setMediaFile}
            multiple={false}
            accept=".png,.jpeg,.jpg,.ico,.webp"
          />

          {favicon ? (
            <div className="relative w-[68px] h-[68px] bg-gray-100 rounded-lg border">
              <img src={favicon} alt="favicon" className="w-[68px] h-[68px] object-contain" />
              <div className="absolute right-[-36px] top-1 flex flex-col gap-2">
                <div
                  onClick={(e) => {
                    e.stopPropagation();
                    removeMedia();
                  }}
                  className="w-6 h-6 flex items-center rounded-full bg-gray-300 justify-center"
                >
                  <X size={16} />
                </div>
                <div
                  onClick={(e) => {
                    triggerFileInput();
                    e.stopPropagation();
                  }}
                  className="h-6 w-6 flex items-center rounded-full bg-gray-300 justify-center"
                >
                  <Upload size={14} className="text-gray-800" />
                </div>
              </div>
            </div>
          ) : (
            <Typography
              variant="small"
              className="absolute inset-0 pl-3 flex items-center justify-center text-gray-400 pointer-events-none"
            >
              Select Image
            </Typography>
          )}
        </div>

        <Typography variant="small" className="text-gray-400">
          Upload 68x68px JPG or PNG
        </Typography>
      </div>
    </Fragment>
  );
});

export default Favicon;
