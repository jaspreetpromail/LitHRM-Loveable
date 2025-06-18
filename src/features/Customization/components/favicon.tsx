import { Typography } from '@/components/common/typography';
import { useFaviconStore } from '@/stores/favicon';
import { X } from 'lucide-react';
import { Fragment, forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import toast from 'react-hot-toast';

interface FaviconProps {
  onFilesChange: (files: File[]) => void;
}

const Favicon = forwardRef(({ onFilesChange }: FaviconProps, ref) => {
  const [files, setFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const { faviconUrl, setFaviconUrl } = useFaviconStore();

  const checkDimensions = (file: File): Promise<boolean> => {
    return new Promise((resolve) => {
      if (file.type.includes('image')) {
        const img = new Image();
        const objectURL = URL.createObjectURL(file);
        img.onload = () => {
          URL.revokeObjectURL(objectURL);
          if (img.width !== 68 || img.height !== 68) {
            toast.error(`Image "${file.name}" must be 68x68 pixels.`);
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

  const setMediaFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const selected = Array.from(e.target.files).slice(0, 1);
    const validFiles: File[] = [];

    Promise.all(selected.map(checkDimensions)).then((results) => {
      selected.forEach((file, index) => {
        if (results[index]) {
          validFiles.push(file);
        }
      });

      setFiles(validFiles);
      onFilesChange(validFiles);

      if (validFiles[0]) {
        const objectURL = URL.createObjectURL(validFiles[0]);
        setFaviconUrl(objectURL);
      }

      e.target.value = '';
    });
  };

  const removeMedia = (index: number) => {
    const filesData = files.filter((_, i) => i !== index);
    setFiles(filesData);
    onFilesChange(filesData);

    if (filesData.length === 0) {
      setFaviconUrl(null);
    }
  };

  const triggerFileInput = () => fileInputRef.current?.click();

  useEffect(() => {
    return () => {
      files.forEach((file) => URL.revokeObjectURL(file as any));
      if (faviconUrl) URL.revokeObjectURL(faviconUrl);
    };
  }, [files, faviconUrl]);

  useImperativeHandle(ref, () => ({
    commitFavicon: () => {
      if (faviconUrl) {
        document.querySelectorAll('link[rel="icon"]').forEach((el) => el.remove());

        const link = Object.assign(document.createElement('link'), {
          rel: 'icon',
          href: faviconUrl,
          type: files[0]?.type || 'image/png',
        });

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

export default Favicon;
