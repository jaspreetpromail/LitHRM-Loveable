import CustomDialog from '@/components/common/dialog';
import { Typography } from '@/components/common/typography';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { getById } from '@/http/generic-api';
import { useDialogStore } from '@/stores';
import { IAssignRating, IRMyRating } from '@/types/my-rating';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';

interface RatingDetailProps {
  dialogKey: string;
}

const RatingDetail: React.FC<RatingDetailProps> = ({ dialogKey }) => {
  const { dialogs, data } = useDialogStore();
  const { id } = useParams();
  const [item, setItem] = useState<IAssignRating | null>(null);

  const fetchRatingDetails = async () => {
    const Id = data as string;
    try {
      const response = await getById<IAssignRating>('assignedRatings', Id);
      if (response) {
        const data = response as IAssignRating
        setItem(data);
      }
    } catch (error) {
      console.error('Error fetching rating details:', error);
    }
  };

  useEffect(() => {
    fetchRatingDetails();
  }, [dialogs[dialogKey], id]);

  return (
    <CustomDialog className="max-w-[500px]" dialogKey={dialogKey} title="Employee Rating">
      <div>
        <div className="flex justify-between mt-5 mb-4">
          <div className="flex items-center space-x-4">
            <div className="border w-16 h-16 rounded-full relative">
              <img
                className="object-cover w-16 h-16 rounded-full object-top"
                src={item?.ratingTo?.imgUrl ? item?.ratingTo?.imgUrl : '/images/sidebar-inactive/Employees.svg'}
              />
            </div>
            {/* <Avatar className="border border-primary">
              <AvatarImage className="object-cover object-top" src={item?.ratingTo?.imgUrl} />
              <AvatarFallback>
                <img className="p-2" src="/images/sidebar-inactive/Employees.svg" alt="fallback" />
              </AvatarFallback>
            </Avatar> */}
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

        <div className="box-shadow rounded-lg p-4 overflow-auto no-scrollbar max-h-[250px] mb-10 mt-2">
          <div className="flex items-center gap-2 mb-2">
            <img src="/images/ic_star.svg" alt="star" />
            <Typography variant="small" className="font-semibold">
              {item?.averageRating ? item.averageRating.toFixed(1) : 'N/A'}
            </Typography>
          </div>
          <Typography variant="table" className="mb-2">
            {item?.comment}
          </Typography>

          {item?.ratingFactors && item.ratingFactors.length > 0 && (
            <div className="mt-3 grid gap-x-4 gap-y-2 grid-cols-1">
              {item.ratingFactors.map((ratingFactor, index) => (
                <div key={index} className="flex gap-2 items-center justify-start rounded-2xl">
                  <div className="flex items-center box-shadow rounded-2xl gap-1 px-2 py-1">
                    <div className='w-7 h-6'>
                      <img src="/images/ic_star.svg" alt="star" />
                    </div>
                    <Typography variant="small" className="font-semibold pr-2">
                      {ratingFactor.ratingValues?.[0]?.ratingValue || 'N/A'}
                    </Typography>
                  </div>
                  <Typography variant="table" className="w-full">
                    {ratingFactor.factor?.name || 'N/A'}
                  </Typography>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </CustomDialog>
  );
};

export default RatingDetail;
