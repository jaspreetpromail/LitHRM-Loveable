import { Fragment } from 'react/jsx-runtime';
import Header, { HeaderPageTitle } from '../shared/header';
import cn from '@/utils/cn';
import { useSidebarStore } from '@/stores';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Typography } from '@/components/common/typography';
import { useState } from 'react';

const Policies: React.FC = () => {
  const { expanded } = useSidebarStore();
  const [activeTab, setActiveTab] = useState('Asset');

  const tabs = ['Asset', 'Leave', 'HR', 'Increment', 'Relieving'];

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
      <Header>
        <HeaderPageTitle>Policies</HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>
      <div className="grid grid-cols-1 sm:grid-cols-1 lg:grid-cols-1 xl:grid-cols-1 justify-items-center  gap-4 rounded-t-md px-4 py-3 bg-[#E3E5E7]">
        <div className="flex justify-end w-full col-span-1 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-2 items-center ">
          <Button variant="primary" className="w-max">
            + New Policy
          </Button>
        </div>
      </div>

      <Fragment>
        <div className="flex">
          {tabs.map((tab) => (
            <div
              key={tab}
              className={`h-10 w-20 text-xs flex justify-center items-center rounded-md cursor-pointer ${
                tab === activeTab ? 'bg-white text-blue-500' : 'bg-gray-200 text-gray-700'
              }`}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </div>
          ))}
        </div>
        {activeTab === "Asset" && 
        <div
          className={cn(
            'bg-white shadow-lg h-[calc(100dvh-289px)] sm:h-[calc(100dvh-233px)] md:h-[calc(100dvh-233px)] lg:h-[calc(100dvh-182px)] overflow-y-scroll overflow-x-scroll duration-500 transition-all no-scrollbar',
            expanded ? 'w-[calc(100dvw-304px)]' : 'w-[calc(100dvw-129px)]',
          )}
        >
          {feedData.map((item,index) => (
            <div key={index} className="px-5 pb-2 hover:bg-[#F2F2F2]">
              <div className="flex items-center mb-3 gap-2 pt-7">
                <img className="w-4 h-4" src="/images/sidebar-inactive/Calendar.svg" />
                <div className="mr-3">
                  <h2 className="text-[#39393a] text-xs">{item.date}</h2>
                </div>
                <div className="border-l border-[#39393a]">
                  <h3 className="text-[#39393a] text-xs ml-3">{item.time}</h3>
                </div>
              </div>

              <div className="flex mb-3">
                <div className="mr-8">
                  <p className="text-[#6f6e6e] text-xs mb-1">{item.content}</p>
                  <p className="text-[#1961D5] text-xs">{item.link}</p>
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
        }
      </Fragment>
    </Fragment>
  );
};

export default Policies;
