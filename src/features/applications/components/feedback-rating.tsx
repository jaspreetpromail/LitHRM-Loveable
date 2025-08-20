import { Controller, Control } from 'react-hook-form';
import { Star } from 'lucide-react';

interface FeedbackRatingProps {
  control?: Control<any>; 
  name?: string;           
  value?: number;           
  readOnly?: boolean; 
}

const FeedbackRating: React.FC<FeedbackRatingProps> = ({ control, name, value, readOnly }) => {
  if (readOnly || !control || !name) {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-5 w-5 ${
              value && star <= value ? 'fill-primary text-primary' : 'text-gray-400'
            }`} 
          />
        ))}
      </div>
    );
  }

  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <Star
              key={star}
              onClick={() => field.onChange(star)}
              className={`h-6 w-6 cursor-pointer ${
                star <= field.value ? 'fill-primary text-primary' : 'text-gray-400'
              }`}
            />
          ))}
        </div>
      )}
    />
  );
};

export default FeedbackRating;
