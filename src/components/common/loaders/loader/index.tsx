import { Loader2 } from 'lucide-react';
import React from 'react';

const Loader: React.FC = () => {
  return (
    <div className="flex items-center justify-center h-full w-full">
      <Loader2 className="animate-spin text-primary" size={50} />
    </div>
  );
};

export default Loader;
