import Uploader from '@/components/common/uploader/uploader';
import { Typography } from '@/components/common/typography';
import { useThemeStore } from '@/stores/theme';
import { Upload, X } from 'lucide-react';
import { Fragment, useState } from 'react';

interface SidebarLogoProps {
  onFilesChange: (files: File[]) => void;
}

const SidebarLogo = ({ onFilesChange }: SidebarLogoProps) => {
  const { sideBarLogo, updateTheme } = useThemeStore();
  const [openUploader, setOpenUploader] = useState(false);

  const handleSetImgUrl = (url: string) => {
    updateTheme({ sideBarLogo: url });
  };

  const removeMedia = () => {
    updateTheme({ sideBarLogo: null });
    onFilesChange([]);
  };

  return (
    <Fragment>
      <div className="space-y-4 w-full pt-4 py-2 px-10 flex flex-col items-center justify-center text-center">
        <Typography variant="body-small" className="flex flex-col justify-center items-center">
          Sidebar Logo
        </Typography>
        <div
          className="w-[128px] h-[44px] flex justify-center border-2 border-dashed rounded-lg relative cursor-pointer"
          onClick={() => setOpenUploader(true)}
        >
          <div className="flex justify-center items-center">
            {sideBarLogo ? (
              <div className="relative w-[129px] h-[44px] bg-gray-100 rounded-lg border group">
                <img
                  src={sideBarLogo}
                  alt="Sidebar Logo"
                  className="w-[129px] h-[44px] object-contain"
                />
                <div className="absolute right-[-30px] top-0 flex flex-col gap-1">
                  <div
                    onClick={(e) => {
                      e.stopPropagation();
                      removeMedia();
                    }}
                    className="w-5 h-5 flex items-center rounded-full bg-gray-300 justify-center"
                  >
                    <X size={16} />
                  </div>
                  <div
                    onClick={(e) => {
                      e.stopPropagation();
                      setOpenUploader(true);
                    }}
                    className="h-5 w-5 flex items-center rounded-full bg-gray-300 justify-center"
                  >
                    <Upload size={14} className="text-gray-800" />
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </div>
        <Typography variant="small" className="text-gray-400">
          Upload file with dimensions 129x44px, in JPG or PNG formats.
        </Typography>
      </div>

      <Uploader
        openUpload={openUploader}
        setOpenUpload={setOpenUploader}
        setImgUrl={handleSetImgUrl}
        accept="image"
        targetSize={{ width: 129, height: 44 }}
        onFileGenerate={(file) => onFilesChange([file])}
      />
    </Fragment>
  );
};

export default SidebarLogo;
