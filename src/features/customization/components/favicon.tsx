import { Typography } from '@/components/common/typography';
import Uploader from '@/components/common/uploader/uploader';
import { useThemeStore } from '@/stores/theme';
import { Upload, X } from 'lucide-react';
import { Fragment, forwardRef, useState } from 'react';

interface FaviconProps {
  onFilesChange: (files: File[]) => void;
}

export interface FaviconHandle {
  commitFavicon: () => void;
}

const Favicon = forwardRef<FaviconHandle, FaviconProps>(({ onFilesChange }, ref) => {
  const { favicon, updateTheme } = useThemeStore();
  const [openUploader, setOpenUploader] = useState(false);

  const handleSetImgUrl = (url: string) => {
    updateTheme({ favicon: url });
    document.querySelectorAll('link[rel="icon"]').forEach((el) => el.remove());
    const link = document.createElement('link');
    link.rel = 'icon';
    link.href = url;
    document.head.appendChild(link);
  };

  const removeMedia = () => {
    updateTheme({ favicon: null });
    onFilesChange([]);
    document.querySelectorAll('link[rel="icon"]').forEach((el) => el.remove());
  };

  return (
    <Fragment>
      <div className="space-y-4 w-max md:px-10 flex flex-col items-center justify-center py-2 mb:mb-6">
        <Typography variant="body-small">Change Favicon</Typography>

        <div
          className="w-[68px] h-[68px] flex items-center justify-center border-2 border-dashed rounded-lg relative cursor-pointer"
          onClick={() => setOpenUploader(true)}
        >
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
                    e.stopPropagation();
                    setOpenUploader(true);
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

      <Uploader
        openUpload={openUploader}
        setOpenUpload={setOpenUploader}
        setImgUrl={handleSetImgUrl}
        accept="image"
        targetSize={{ width: 68, height: 68 }}
        onFileGenerate={(file) => onFilesChange([file])}
      />
    </Fragment>
  );
});

Favicon.displayName = 'Favicon';

export default Favicon;
