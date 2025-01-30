import { Typography } from '@/components/common/typography';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useSidebarStore } from '@/stores';
import cn from '@/utils/cn';
import { Fragment } from 'react/jsx-runtime';

const Asset = () => {
  const { expanded } = useSidebarStore();

  const feedData = [
    {
      id: '1',
      date: '20 sep,2020',
      time: '1:30 pm',
      content:
        'Itaque debitis debitis eum nisi et et delectus aut. Dolores laudantium similique quia eligendi qui. Quis eum vel doloribus illum. Sed eaque illo itaque.',
      link: 'https://smallbusiness.chron.com/examples-company-policies-procedures-10995.html',
    },
    {
      id: '2',
      date: '20 sep,2020',
      time: '1:30 pm',
      content:
        'Itaque debitis debitis eum nisi et et delectus aut. Dolores laudantium similique quia eligendi qui. Quis eum vel doloribus illum. Sed eaque illo itaque.',
      link: 'https://smallbusiness.chron.com/examples-company-policies-procedures-10995.html',
    },
    {
      id: '3',
      date: '20 sep,2020',
      time: '1:30 pm',
      content:
        'Itaque debitis debitis eum nisi et et delectus aut. Dolores laudantium similique quia eligendi qui. Quis eum vel doloribus illum. Sed eaque illo itaque.',
      link: 'https://smallbusiness.chron.com/examples-company-policies-procedures-10995.html',
    },
  ];

  return (
    <Fragment>
    <div
      className={cn(
        'bg-white shadow-lg h-[calc(100dvh-289px)] sm:h-[calc(100dvh-233px)] md:h-[calc(100dvh-233px)] lg:h-[calc(100dvh-182px)] overflow-y-scroll overflow-x-scroll duration-500 transition-all no-scrollbar',
        expanded ? 'w-[calc(100dvw-360px)]' : 'w-[calc(100dvw-129px)]',
      )}
    >
      {feedData?.map((data, index) => (
        <div key={index} className="px-5 pb-2 hover:bg-[#F2F2F2]">
          <div className="flex items-center mb-3 gap-2 pt-7">
            <img className="w-4 h-4" src="/images/sidebar-inactive/Calendar.svg" />
            <div className="mr-3">
              <h2 className="text-[#39393a] text-xs">{data.date}</h2>
            </div>
            <div className="border-l border-[#39393a]">
              <h3 className="text-[#39393a] text-xs ml-3">{data.time}</h3>
            </div>
          </div>

          <div className="flex mb-3">
            <div className="mr-8">
              <p className="text-[#6f6e6e] text-xs mb-1">{data.content}</p>
              <p className="text-[#1961D5] text-xs">{data.link}</p>
            </div>
            <div>
              <DropdownMenu>
                <DropdownMenuTrigger className="focus:outline-none">
                  <img src="/images/options.svg" className="w-5 h-5 pt-1" alt="" />
                </DropdownMenuTrigger>
                <DropdownMenuContent className="bg-white shadow-lg rounded-md">
                  <DropdownMenuItem>
                    <Typography variant="small">Edit</Typography>
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <Typography variant="small">Delete</Typography>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      ))}
    </div>
    </Fragment>
  );
};

export default Asset;
