import { Typography } from '@/components/common/typography';
import { X } from 'lucide-react';
import { Fragment, forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import toast from 'react-hot-toast';

interface FaviconProps {
  onFilesChange: (files: File[]) => void;
}

export interface FaviconHandle {
  commitFavicon: () => void;
}

const Favicon = forwardRef<FaviconHandle, FaviconProps>(({ onFilesChange }, ref) => {
  const [files, setFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const setMediaFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const selected = Array.from(e.target.files);
    const validFiles: File[] = [];

    const checkDimensions = (file: File): Promise<boolean> => new Promise((resolve) => {
      if (!file.type.startsWith('image')) {
        toast.error(`"${file.name}" is not an image.`);
        return resolve(false);
      }
      const img = new Image();
      const objectURL = URL.createObjectURL(file);
      img.onload = () => {
        URL.revokeObjectURL(objectURL);
        resolve(img.width === 68 && img.height === 68);
      };
      img.onerror = () => {
        URL.revokeObjectURL(objectURL);
        toast.error(`Could not load "${file.name}".`);
        resolve(false);
      };
      img.src = objectURL;
    });

    Promise.all(selected.map(checkDimensions)).then((results) => {
      selected.forEach((file, i) => {
        if (results[i]) validFiles.push(file);
        else toast.error(`"${file.name}" must be 68x68px.`);
      });
      if (validFiles.length) {
        setFiles(validFiles);
        onFilesChange(validFiles);
      }
      e.target.value = '';
    });
  };

  const commitFavicon = () => {
    if (!files.length) return toast.error('No favicon selected.');
    const faviconUrl = URL.createObjectURL(files[0]);
    document.querySelectorAll('link[rel="icon"]').forEach((el) => el.remove());
    const link = Object.assign(document.createElement('link'), {
      rel: 'icon',
      href: faviconUrl,
      type: files[0].type,
    });
    document.head.appendChild(link);
    toast.success('Favicon updated!');
  };

  useImperativeHandle(ref, () => ({ commitFavicon }));

  const removeMedia = (index: number) => {
    const updatedFiles = files.filter((_, i) => i !== index);
    setFiles(updatedFiles);
    onFilesChange(updatedFiles);
  };

  useEffect(() => () => files.forEach((file) => URL.revokeObjectURL(file as any)), [files]);

  return (
    <Fragment>
      <div className="space-y-4 w-max md:px-10 flex flex-col items-center justify-center py-2 mb:mb-6">
        <Typography variant="body-small">Change Favicon</Typography>
        <div
          className="w-[68px] h-[68px] flex items-center justify-center border-2 border-dashed rounded-lg relative"
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            type="file"
            hidden
            ref={fileInputRef}
            onClick={(e) => (e.currentTarget.value = '')}
            onChange={setMediaFile}
            multiple={false}
            accept=".png,.jpeg"
          />
          <div className="flex justify-center items-center">
            {files.map((file, i) => {
              const objectURL = URL.createObjectURL(file);
              return (
                <div key={i} className="relative w-[68px] h-[68px] bg-gray-100 rounded-lg border">
                  <img src={objectURL} alt="favicon" className="w-[68px] h-[68px] object-contain" />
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
          {!files.length && (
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

Favicon.displayName = 'Favicon';

export default Favicon;