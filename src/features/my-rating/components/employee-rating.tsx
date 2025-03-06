import CustomDialog from '@/components/common/dialog';
import { Typography } from '@/components/common/typography';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useDialogStore } from '@/stores';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

interface EmployeeRatingProps {
  dialogKey: string;
}


const EmployeeRating: React.FC<EmployeeRatingProps> = ({ dialogKey }) => {
  const { dialogs } = useDialogStore();

  const factors = [
    { name: 'Team Player' },
    { name: 'Quality of Work' },
    { name: 'Timelines' },
    { name: 'Commitment' },
    { name: 'Punctuality' },
  ];


  // useEffect(() => {
  //   return () => form.reset();
  // }, [dialogs[dialogKey]]);

  return (
    <CustomDialog className="max-w-[400px]" dialogKey={dialogKey} title="Employee Rating">
      <div className="flex justify-between mt-5 mb-2">
        <div className="flex items-center space-x-4">
          <Avatar className="border border-theme-border">
            <AvatarFallback>
              <img className="p-2" src="/images/sidebar-inactive/Employees.svg" />
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col">
            <Typography variant="small" className="font-bold">
              6600311
            </Typography>
            <Typography variant="table">Johnson Swiss</Typography>
          </div>
        </div>
        <div>
          <Typography variant="table" className="text-[#DC6465]">
            Designer
          </Typography>
        </div>
      </div>

      <Typography variant="small" className="font-bold">
        Current Rating
      </Typography>

      <div className="box-shadow rounded-lg p-5 overflow-auto no-scrollbar max-h-[250px] mb-10">
        <div className="flex items-center gap-2 py-2">
          <img src="/images/ic_star.svg" alt="star" />
          <Typography variant="small" className="font-semibold">
            4.3
          </Typography>
        </div>
        <Typography variant="table">
          Lorem ipsum dolor sit amet, consetetur sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore et
          dolore magna aliquyam erat, sed diam voluptua. At vero eos et
        </Typography>
        <div className="mt-3">
          {factors.map((factors, index) => (
            <div key={index} className="space-y-2">
              <div className="relative flex items-center justify-center bg-gray-400 px-3 py-2 w-32 rounded-2xl">
                <Typography variant="table" className="white">
                  {factors.name}
                </Typography>
              </div>
              <div className="flex items-center bg-white box-shadow rounded-2xl gap-2 p-1 w-16">
                <img src="/images/ic_star.svg" alt="star" />
                <Typography variant="small" className="font-semibold">
                  4.3
                </Typography>
              </div>
            </div>
          ))}
        </div>
      </div>
    </CustomDialog>
  );
};

export default EmployeeRating;
