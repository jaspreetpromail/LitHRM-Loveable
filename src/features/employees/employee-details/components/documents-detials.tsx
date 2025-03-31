import CustomDialog from '@/components/common/dialog';
import Loader from '@/components/common/loaders/loader';
import { getById } from '@/http/generic-api';
import { useDialogStore } from '@/stores';
import { IDocuments } from '@/types/employee';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { z } from 'zod';

interface UploadDocumentsProps {
  dialogKey: string;
  refetch: () => void;
}

const UploadDocumentsSchema = z.object({
  name: z.string().min(1, 'Name is required'),
});

export type UploadDocumentsInput = z.TypeOf<typeof UploadDocumentsSchema>;

const DocumentsDetails: React.FC<UploadDocumentsProps> = ({ dialogKey, refetch }) => {
  const { dialogs, onDialogChange, data } = useDialogStore();
  const [loading, setLoading] = useState<boolean>(false);
  const [docData, setData] = useState<IDocuments>();

  const fetch = async () => {
    try {
      setLoading(true);
      const response = await getById('documents', data.id);
      if (response) setData(response);
    } catch (error) {
      toast.error('Unable to get documents');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (data) {
      fetch();
    }
  }, [data]);

  return (
    <CustomDialog title="Details" className="max-w-[90%] h-[90%] overflow-y-scroll" dialogKey={dialogKey}>
      {loading ? (
        <div className="h-92 flex items-center justify-center">
          <Loader />
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-4 p-4">
          {docData?.documents?.map((doc) => (
            <div key={doc.name} className="col-span-3">
              <h3 className="font-semibold mb-2 text-lg">{doc.name}</h3>
              <div className="grid grid-cols-3 gap-4">
                {doc.media?.map((media) => (
                  <div key={media.name} className="border rounded-lg p-2 shadow-sm hover:shadow-md transition">
                    {media.type?.includes('image') && (
                      <img className="object-contain h-[500px] w-full rounded-lg" src={media.url} alt={media.name} />
                    )}
                    {media.type?.includes('pdf') && (
                      <iframe
                        src={`https://docs.google.com/gview?url=${encodeURIComponent(media?.url || '')}&embedded=true`}
                        height="500px"
                        width="100%"
                        title={media.name}
                        className="rounded-lg"
                      ></iframe>
                    )}
                    {!media.type?.includes('image') && !media.type?.includes('pdf') && (
                      <p className="text-center text-red-500">Unsupported media type</p>
                    )}
                    <p className="text-center text-sm mt-2">{media.name}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </CustomDialog>
  );
};

export default DocumentsDetails;
