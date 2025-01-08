import { Typography } from '@/components/common/typography';

const EntitiesNotFound = ({ name }: { name: string }) => {
  return (
    <span className="h-96 flex items-center justify-center">
      <Typography variant="h4" className="text-basic">
        {name} Not Found
      </Typography>
    </span>
  );
};

export default EntitiesNotFound;
