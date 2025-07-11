import { Typography } from '@/components/common/typography';
import { DOTS_COLOR } from '@/constants/select-options';
import { initial } from 'lodash';
import { useState } from 'react';

interface ProgressDotsProps {
  progress: number;
  totalDots?: number;
  colorIndex?: number;
  onChange?: (value: number) => void;
}

const ProgressDots = ({ progress: initialProgress, totalDots = 10, colorIndex, onChange }: ProgressDotsProps) => {
  const [progress, setProgress] = useState(initialProgress);
  const color = DOTS_COLOR[(colorIndex ?? 0) % DOTS_COLOR.length];
  const filledDots = Math.round((progress / 100) * totalDots);

  const handleDotClick = (index: number) => {
    const newProgress = Math.round(((index + 1) / totalDots) * 100);
    setProgress(newProgress);
    onChange?.(newProgress);
  };

  return (
    <div className="flex flex-col gap-2 mt-4">
      <div className="flex justify-between">
        <Typography variant="body-small" className={`${color.text}`}>
          Progress
        </Typography>
        <Typography variant="body-small" className={`${color.text}`}>
          {progress}%
        </Typography>
      </div>
      <div className="flex gap-1">
        {Array.from({ length: totalDots }).map((_, index) => (
          <span
            key={index}
            onClick={() => handleDotClick(index)}
            className={`w-4 h-4 rounded-full ${index < filledDots ? color.bg : 'bg-white'}`}
          />
        ))}
      </div>
    </div>
  );
};

export default ProgressDots;
