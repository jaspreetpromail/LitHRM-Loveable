import LoadingButton from '@/components/common/loading-button';
import { Typography } from '@/components/common/typography';
import { useSidebarStore } from '@/stores';
import { X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { Fragment } from 'react/jsx-runtime';

const LoginPageLogo = () => {
  const { expanded } = useSidebarStore();
  const [files, setFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const setMediaFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const selected = Array.from(e.target.files);
    const combined = [...files, ...selected];

    if (combined.length > 5) {
      toast.error('You can select a maximum of 5 files.');
      return;
    }

    setFiles(combined);
    e.target.value = '';
  };

  const removeMedia = (index: number) => {
    const filesData = files.filter((_, i) => i !== index);
    setFiles(filesData);
  };

  useEffect(() => {
    return () => {
      files.forEach((file) => URL.revokeObjectURL(file as any));
    };
  }, [files]);

  return (
    <Fragment>
        <div className="space-y-4 w-full lg:w-full pt-4 px-4 flex flex-col items-center justify-center">
          <Typography variant="small" className="flex flex-col font-bold justify-center items-center">
            Login Page Logo
          </Typography>
          <div
            className="w-full h-28 flex justify-center border-2 border-dashed rounded-lg relative"
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              type="file"
              hidden={true}
              maxLength={5}
              ref={fileInputRef}
              onClick={(e) => (e.currentTarget.value = '')}
              onChange={setMediaFile}
              multiple
              accept=".png, .jpeg, .jpg, .heic, .heif, .pdf, .webp"
            />

            <div className="grid grid-cols-4 gap-3 md:flex md:justify-center md:items-center">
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
                    {/* <div
                      onClick={() => removeMedia(i)}
                      className="bg-gray-300 rounded-full w-5 h-5 flex justify-center items-center -right-1 -top-2 absolute"
                    >
                      <X size={16} />
                    </div> */}
                  </div>
                );
              })}
            </div>

              <>
                {files.map((file, i) => (
                  <div key={i} className="flex justify pt-1">
                    <div
                      onClick={(e) => {
                        e.stopPropagation();
                        removeMedia(i);
                      }}
                      className="w-8 h-8 flex items-center rounded-full bg-gray-300 justify-center absolute right-12"
                    >
                      <X size={16} />
                    </div>
                  </div>
                ))}
              </>

              {files.map((file, i) => (
                <div
                  key={i}
                  onClick={(e) => {
                    fileInputRef.current?.click(), e.stopPropagation(), e.preventDefault();
                  }}
                  className="h-8 w-8 flex items-center rounded-full bg-gray-300 justify-center absolute right-2 top-1"
                >
                  <img src="/images/upload-ic.svg" className="h-8 w-8" />
                </div>
              ))}

            {files.length === 0 && (
              <Typography
                variant="body-small"
                className="absolute inset-0 flex items-center justify-center text-gray-400 pointer-events-none"
              >
                Select Image
              </Typography>
            )}
          </div>

          {/* <div className="flex items-center justify-center">
            <LoadingButton isLoading={loading}>Submit</LoadingButton>
          </div> */}
        </div>
    </Fragment>
  );
};
export default LoginPageLogo;
