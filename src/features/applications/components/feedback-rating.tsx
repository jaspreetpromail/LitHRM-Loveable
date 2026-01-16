import { Controller, Control, FieldValues, Path } from 'react-hook-form';
import { Star } from 'lucide-react';

interface FeedbackRatingProps<TFieldValues extends FieldValues = FieldValues> {
  control?: Control<TFieldValues>;
  name?: Path<TFieldValues>;
  value?: number;           
  readOnly?: boolean; 
}

const FeedbackRating = <TFieldValues extends FieldValues = FieldValues>({
  control,
  name,
  value,
  readOnly,
}: FeedbackRatingProps<TFieldValues>) => {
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
