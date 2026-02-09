import { Typography } from '@/components/common/typography';
import Uploader from '@/components/common/uploader/uploader';
import { useThemeStore } from '@/stores/theme';
import { Upload, X } from 'lucide-react';
import { Fragment, forwardRef, useState } from 'react';

interface LoginPageLogoProps {
  onFilesChange: (files: File[]) => void;
}

export interface LoginPageLogoHandle {
  commit: () => void;
}

const LoginPageLogo = forwardRef<LoginPageLogoHandle, LoginPageLogoProps>(({ onFilesChange }, ref) => {
  const { loginPageLogo, updateTheme } = useThemeStore();
  const [openUploader, setOpenUploader] = useState(false);

  const handleSetImgUrl = (url: string) => {
    updateTheme({ loginPageLogo: url });
  };

  const removeMedia = () => {
    updateTheme({ loginPageLogo: null });
    onFilesChange([]);
  };

  return (
    <Fragment>
      <div className="space-y-4 w-full pt-4 py-2 px-10 flex flex-col items-center justify-center text-center">
        <Typography variant="body-small" className="flex flex-col justify-center items-center">
          Login Page Logo
        </Typography>
        <div
          className="w-[160px] h-[64px] flex justify-center border-2 border-dashed rounded-lg relative cursor-pointer"
          onClick={() => setOpenUploader(true)}
        >
          <div className="flex justify-center items-center">
            {loginPageLogo ? (
              <div className="relative w-[160px] h-[64px] bg-gray-100 rounded-lg border group">
                <img src={loginPageLogo} alt="Login Page Logo" className="w-[160px] h-[64px] object-contain" />
                <div className="absolute right-[-30px] top-0 flex flex-col gap-1">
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
                variant="body-small"
                className="absolute inset-0 flex items-center justify-center text-gray-400 pointer-events-none"
              >
                Select Image
              </Typography>
            )}
          </div>
        </div>
        <Typography variant="small" className="text-gray-400">
          Upload file to crop to 160x64px.
        </Typography>
      </div>

      <Uploader
        openUpload={openUploader}
        setOpenUpload={setOpenUploader}
        setImgUrl={handleSetImgUrl}
        accept="image"
        targetSize={{ width: 160, height: 64 }}
        onFileGenerate={(file) => onFilesChange([file])}
      />
    </Fragment>
  );

});

LoginPageLogo.displayName = 'LoginPageLogo';

export default LoginPageLogo;
