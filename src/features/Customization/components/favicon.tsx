import { Typography } from '@/components/common/typography';
import { X } from 'lucide-react';
import { Fragment, useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';

interface faviconProps {
  onFilesChange: (files: File[]) => void;
} 

const Favicon = ({ onFilesChange }: faviconProps) => {
  const [files, setFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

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
            if (img.width !== 68 || img.height !== 68) {
              toast.error(`Icon "${file.name}" must be exactly 68x68px pixels.`);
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
      e.target.value = '';
    });
  };

  const removeMedia = (index: number) => {
    const filesData = files.filter((_, i) => i !== index);
    setFiles(filesData);
    onFilesChange(filesData);
  };

  useEffect(() => {
    return () => {
      files.forEach((file) => URL.revokeObjectURL(file as any));
    };
  }, [files]);

  return (
    <Fragment>
      <div className="space-y-4 w-max md:px-10 flex flex-col items-center justify-center py-2 mb:mb-6">
        <Typography variant="body-small" className="flex flex-col justify-center items-center">
        Change Favicon
        </Typography>
        <div
          className="w-[68px] h-[68px] flex items-center justify-center border-2 border-dashed rounded-lg relative"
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
          <div className="flex justify-center items-center">
            {files.map((file, i) => {
              const objectURL = URL.createObjectURL(file);
              return (
                <div
                  key={i}
                  className="relative w-[68px] h-[68px] bg-gray-100 rounded-lg border group"
                >
                  {file.type.includes('image') && (
                    <img
                      src={objectURL}
                      alt=""
                      className="w-[68px] h-[68px] object-contain"
                    />
                  )}
                  {file.type.includes('pdf') && (
                    <iframe
                      src={objectURL}
                      height="16px"
                      width="16px"
                      className="rounded-lg"
                    ></iframe>
                  )}
                  <div className="absolute right-[-36px] top-1 flex flex-col gap-2">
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
                        fileInputRef.current?.click();
                        e.stopPropagation();
                        e.preventDefault();
                      }}
                      className="h-6 w-6 flex items-center rounded-full bg-gray-300 justify-center"
                    >
                      <img src="/images/upload-ic.svg" className="h-8 w-8" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          {files.length === 0 && (
            <Typography
              variant="small"
              className="absolute inset-0 pl-3 flex items-center justify-center text-gray-400 pointer-events-none"
            >
              Select Image
            </Typography>
          )}
        </div>
        <Typography variant="small" className="text-gray-400">
          Upload file with dimensions 68x68px, in JPG or PNG formats.
        </Typography>
      </div>
    </Fragment>
  );
};

export default Favicon;