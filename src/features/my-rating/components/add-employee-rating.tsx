import DebouncedSearchInput from '@/components/common/debounced-input';
import LoadingButton from '@/components/common/loading-button';
import FormTextArea from '@/components/form/form-text-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogHeader } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/taxarea';
import { useDialogStore, useEmployeeStore } from '@/stores';
import { zodResolver } from '@hookform/resolvers/zod';
import { Star } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

interface AddEmployeeRatingProps {
  dialogKey: string;
  fetchAgain: () => void;
}

const schema = z.object({
    reviews: z.string().min(1, "Review cannot be empty"),
});
  
export type AddEmployyeRatingInput = z.infer<typeof schema>;

const AddEmployeeRating: React.FC<AddEmployeeRatingProps> = ({ dialogKey, fetchAgain }) => {
  const { dialogs, onDialogChange } = useDialogStore();
  const { filters, setFilters } = useEmployeeStore();

  const form = useForm<AddEmployyeRatingInput>({
      resolver: zodResolver(schema),
      defaultValues: {
        reviews: '',
      },
    });

    const [ratingsState, setRatingsState] = useState<{[key:string]:number}>({
      'Team Player':0, 
      'Quality Of work':0,
       Timelines:0,
        Commitment:0, 
        Punctuality:0,
    })

    const handleRatingClick = (skill: string, rating: number) => {
      setRatingsState((prev) => ({
        ...prev,
        [skill]: rating,
      }));
    };

  const addEmployeeRating = async () => {
    onDialogChange(dialogKey, false);
  };

  const onSearch = (value: string) => {
    setFilters({ search: value });
  };

  const renderStars = (skill: string, rating: number) => {
    return (
      <div className="flex gap-2 shadow-md rounded-lg px-2 mb-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-5 w-4 cursor-pointer ${
              star <= rating ? 'text-yellow-400' : 'text-gray-300'
            }`}
            onClick={() => handleRatingClick(skill, star)}
          />
        ))}
        <span className="ml-2 text-gray-600">{rating}.0</span>
      </div>
    );
  };

  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
      <DialogContent className="max-w-[500px] h-[95%] overflow-auto no-scrollbar">
        <DialogHeader>
          <div className="text-base font-semibold text-[#36393c]"></div>
        </DialogHeader>
        <h4 className="text-sm font-semibold">Add Employee Rating</h4>
        <p className="text-xs text-[#222431]">Search Employee ID below to add rating.</p>
        <div className="flex flex-col items-center rounded-t-sm py-2">
          <DebouncedSearchInput
            className="w-full border border-gray-300 mb-5"
            onSearch={onSearch}
            value={filters?.search}
            placeholder="Search..."
          />
          <div className='w-full h-[75%] overflow-auto no-scrollbar mb-8'>
            <div className="shadow-lg rounded-lg w-full mb-5 px-3">
              <div className="flex justify-between mb-5">
                <div className="flex gap-3">
                  <Avatar className="border border-primary">
                    <AvatarFallback>
                      <img className="p-2" src="/images/sidebar-inactive/Employees.svg" />
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col">
                    <span className="text-xs font-bold w-max">6600311</span>
                    <span className="text-xs text-[#5c5b5b] w-max">Johnson Swiss</span>
                  </div>
                </div>
                <span className="text-xs text-[#F35162] bg-[#fedde1] rounded-2xl h-8 px-4 pt-2 text-center">
                  Active
                </span>
              </div>

              <div className='pb-2'>
                <p className="text-xs font-semibold mb-3">Add employee skills rating</p>
                {Object.keys(ratingsState).map((skill, index) => (
                  <div key={index} className="flex items-center justify-between py-1 last:border-none">
                    <p className="text-gray-700 text-xs">
                      {index + 1}. {skill}
                    </p>
                    {renderStars(skill, ratingsState[skill])}
                  </div>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold mb-2">Comments/reviews</p>
              <Textarea rows={5} name="reviews" placeholder="comments" className='text-xs mb-6' />
            </div>

          </div>

          <LoadingButton
            onClick={addEmployeeRating}
            className="bg-orange-400 py-2 px-8 text-white font-bold rounded hover:bg-orange-400"
          >
            Add Rating
          </LoadingButton>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AddEmployeeRating;
