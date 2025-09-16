import { Typography } from '@/components/common/typography';
import { useThemeStore } from '@/stores/theme';
import { Upload, X } from 'lucide-react';
import React, { Fragment, forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';

interface FaviconProps {
  onFilesChange: (files: File[]) => void;
}

const Favicon = forwardRef<any, FaviconProps>(({ onFilesChange }, ref) => {
  const [files, setFiles] = useState<File[]>([]);
  const [tempFavicon, setTempFavicon] = useState<string | null>(null); // selected but not submitted
  const [committedFavicon, setCommittedFavicon] = useState<string | null>(null); // last submitted
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const { favicon: storeFavicon, updateTheme } = useThemeStore();

  // Initialize committed favicon from the store
  useEffect(() => {
    if (storeFavicon) {
      setCommittedFavicon(storeFavicon);
    }
  }, []);

  // Clean up any created temp object URLs
  useEffect(() => {
    return () => {
      if (tempFavicon && tempFavicon.startsWith('blob:')) {
        try {
          URL.revokeObjectURL(tempFavicon);
        } catch {}
      }
    };
  }, [tempFavicon]);

  const checkDimensions = (file: File): Promise<boolean> => {
    return new Promise((resolve) => {
      if (!file.type.includes('image')) return resolve(false);
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => {
        URL.revokeObjectURL(url);
        resolve(true);
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        resolve(false);
      };
      img.src = url;
    });
  };

  const setMediaFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];

    const ok = await checkDimensions(file);
    if (!ok) {
      e.currentTarget.value = '';
      return;
    }

    const objectURL = URL.createObjectURL(file);

    // Set temp preview
    setTempFavicon(objectURL);
    setFiles([file]);
    onFilesChange([file]);

    // Immediately update the page favicon
    document.querySelectorAll('link[rel="icon"]').forEach((el) => el.remove());
    const link = document.createElement('link');
    link.rel = 'icon';
    link.href = objectURL;
    document.head.appendChild(link);

    e.currentTarget.value = '';
  };

  const removeMedia = () => {
    if (tempFavicon) {
      // Revoke temp favicon
      if (tempFavicon.startsWith('blob:')) {
        try {
          URL.revokeObjectURL(tempFavicon);
        } catch {}
      }
      setTempFavicon(null);
      setFiles([]);
      onFilesChange([]);

      // Revert to last submitted favicon
      if (committedFavicon) {
        document.querySelectorAll('link[rel="icon"]').forEach((el) => el.remove());
        const link = document.createElement('link');
        link.rel = 'icon';
        link.href = committedFavicon;
        document.head.appendChild(link);
        updateTheme({ favicon: committedFavicon });
      }
    } else if (committedFavicon) {
      // Remove committed favicon entirely
      if (committedFavicon.startsWith('blob:')) {
        try {
          URL.revokeObjectURL(committedFavicon);
        } catch {}
      }
      setCommittedFavicon(null);
      setFiles([]);
      onFilesChange([]);
      updateTheme({ favicon: null });
      document.querySelectorAll('link[rel="icon"]').forEach((el) => el.remove());
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  useImperativeHandle(ref, () => ({
    commitFavicon: () => {
      const toCommit = tempFavicon ?? committedFavicon;
      if (!toCommit) return;

      // Commit temp favicon
      updateTheme({ favicon: toCommit });
      setCommittedFavicon(toCommit);

      document.querySelectorAll('link[rel="icon"]').forEach((el) => el.remove());
      const link = document.createElement('link');
      link.rel = 'icon';
      link.href = toCommit;
      document.head.appendChild(link);

      // Clear temp
      if (tempFavicon) setTempFavicon(null);
    },
  }));

  const previewSrc = tempFavicon ?? committedFavicon ?? '';

  return (
    <Fragment>
      <div className="space-y-4 w-max md:px-10 flex flex-col items-center justify-center py-2 mb:mb-6">
        <Typography variant="body-small">Change Favicon</Typography>

        <div
          className="w-[68px] h-[68px] flex items-center justify-center border-2 border-dashed rounded-lg relative cursor-pointer"
          onClick={triggerFileInput}
        >
          <input
            type="file"
            hidden
            ref={fileInputRef}
            onClick={(e) => (e.currentTarget.value = '')}
            onChange={setMediaFile}
            accept=".png,.jpeg,.jpg,.ico,.webp"
          />

          {previewSrc ? (
            <div className="relative w-[68px] h-[68px] bg-gray-100 rounded-lg border">
              <img src={previewSrc} alt="favicon" className="w-[68px] h-[68px] object-contain" />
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
                    e.stopPropagation();
                    triggerFileInput();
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
