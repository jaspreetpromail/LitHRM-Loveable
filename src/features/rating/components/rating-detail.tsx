import CustomDialog from '@/components/common/dialog';
import Loader from '@/components/common/loaders/loader';
import { Typography } from '@/components/common/typography';
import { getById } from '@/http/generic-api';
import { useDialogStore } from '@/stores';
import { IRAssignRating } from '@/types/my-rating';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useParams } from 'react-router-dom';

interface RatingDetailProps {
  dialogKey: string;
}

const RatingDetail: React.FC<RatingDetailProps> = ({ dialogKey }) => {
  const { dialogs, data } = useDialogStore();
  const { id } = useParams();
  const [item, setItem] = useState<IRAssignRating | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const fetchRatingDetails = async () => {
    const Id = data as string;
    try {
      setLoading(true);
      const response = await getById<IRAssignRating>('assignedRatings', Id);
      if (response) {
        const data = response as IRAssignRating;
        setItem(data);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRatingDetails();
  }, [dialogs[dialogKey], id]);

  return (
    <CustomDialog className="max-w-[500px]" dialogKey={dialogKey} title="Employee Rating">
      {loading ? (
        <div className="h-96 flex justify-center items-center">
          <Loader />{' '}
        </div>
      ) : (
        <div>
          <div className="flex justify-between mt-5 mb-4">
            <div className="flex items-center space-x-4">
              <div className="border w-16 h-16 rounded-full relative">
                <img
                  className="object-cover w-16 h-16 rounded-full object-top"
                  src={item?.ratingTo?.imgUrl ? item?.ratingTo?.imgUrl : '/images/sidebar-inactive/Employees.svg'}
                />
              </div>

              <div className="flex flex-col">
                <Typography variant="small" className="font-bold">
                  {item?.ratingTo?.employeeId || 'N/A'}
                </Typography>
                <Typography variant="table"> {item?.ratingTo?.fullName || 'N/A'}</Typography>
              </div>
            </div>
            <Typography variant="table" className="text-[#DC6465] mt-4">
              {item?.ratingTo?.designation?.name || 'N/A'}
            </Typography>
          </div>

          <Typography variant="small" className="font-bold">
            Current Rating
          </Typography>

          <div className="box-shadow rounded-lg p-4 overflow-auto no-scrollbar max-h-[250px] mb-10 mt-2 max-w-[450px]">
            <div className="flex items-center gap-2 mb-2">
              <img src="/images/ic_star.svg" alt="star" />
              <Typography variant="small" className="font-semibold">
                {item?.averageRating ? item.averageRating.toFixed(1) : 'N/A'}
              </Typography>
            </div>
            <div className='max-w-4xl break-words'>
            <Typography variant="table" className="mb-2">
              {item?.comment}
            </Typography>
            </div>

            {item?.ratingFactors && item.ratingFactors.length > 0 && (
              <div className="mt-3 grid gap-x-4 gap-y-2 grid-cols-1">
                {item.ratingFactors.map((ratingFactor, index) => (
                  <div key={index} className="flex gap-2 items-center justify-start rounded-2xl">
                    <div className="flex items-center box-shadow rounded-2xl gap-1 px-2 py-1">
                      <div className="w-7 h-6">
                        <img src="/images/ic_star.svg" alt="star" />
                      </div>
                      <Typography variant="small" className="font-semibold pr-2">
                        {ratingFactor?.value?.ratingValue || 'N/A'}
                      </Typography>
                    </div>
                    <Typography variant="table" className="w-full">
                      {ratingFactor?.factor?.name || 'N/A'}
                    </Typography>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </CustomDialog>
  );
};

export default RatingDetail;
