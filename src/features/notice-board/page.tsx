import { Fragment } from 'react/jsx-runtime';
import DebouncedSearchInput from '@/components/common/debounced-input';
import { Button } from '@/components/ui/button';
import { useDialogStore, useEmployeeStore, useSidebarStore } from '@/stores';
import cn from '@/utils/cn';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Typography } from '@/components/common/typography';
import Header, { HeaderPageTitle } from '@/features/shared/header';
import SEO from '@/components/common/seo';
import AddNotice from './components/add-notice';

const AdminNoticeBoard = () => {
  const { filters, setFilters } = useEmployeeStore();
  const { expanded } = useSidebarStore();
  const { onDialogChange, dialogs } = useDialogStore();

  const onSearch = (value: string) => {
    setFilters({ search: value });
  };

  const posts = [
    {
      id: '1',
      date: '20 sep,2020',
      time: '1:30 pm',
      content:
        'Itaque debitis debitis eum nisi et et delectus aut. Dolores laudantium similique quia eligendi qui. Quis eum vel doloribus illum. Sed eaque illo itaque. Dolor sit quisquam vitae quibusdam rem sed occaecati sint. Lorem ipsum dolor sit amet, consetetur sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore et dolore magna aliquyam erat, sed diam voluptua. At vero eos et accusam et justo duo dolores et ea rebum. Stet clita kasd gubergren, no sea takimata sanctus est',
    },
    {
      id: '2',
      date: '20 sep,2020',
      time: '1:30 pm',
      content:
        'Itaque debitis debitis eum nisi et et delectus aut. Dolores laudantium similique quia eligendi qui. Quis eum vel doloribus illum. Sed eaque illo itaque. Dolor sit quisquam vitae quibusdam rem sed occaecati sint. Lorem ipsum dolor sit amet, consetetur sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore et dolore magna aliquyam erat, sed diam voluptua. At vero eos et accusam et justo duo dolores et ea rebum. Stet clita kasd gubergren, no sea takimata sanctus est',
    },
    {
      id: '3',
      date: '20 sep,2020',
      time: '1:30 pm',
      content:
        'Itaque debitis debitis eum nisi et et delectus aut. Dolores laudantium similique quia eligendi qui. Quis eum vel doloribus illum. Sed eaque illo itaque. Dolor sit quisquam vitae quibusdam rem sed occaecati sint. Lorem ipsum dolor sit amet, consetetur sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore et dolore magna aliquyam erat, sed diam voluptua. At vero eos et accusam et justo duo dolores et ea rebum. Stet clita kasd gubergren, no sea takimata sanctus est',
    },
  ];
  const addNotice = () => {
    onDialogChange('addNotice', true);
  };

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Notice Board</HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>
      <SEO title="Notice Board | Bteam" description="Notice Board page for Bteam" name="Bteam" type="webapp" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 justify-items-center  gap-4 rounded-t-md px-4 py-3 bg-[#E3E5E7]">
        <DebouncedSearchInput className="w-full" onSearch={onSearch} value={filters?.search} placeholder="Search..." />
        <div></div>
        <div className="flex justify-end w-full col-span-1 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-2 items-center ">
          <Button variant="primary" className="w-max" onClick={addNotice}>
            + Notice
          </Button>
        </div>
      </div>

      <div
        className={cn(
          'bg-white shadow-lg h-[calc(100dvh-289px)] sm:h-[calc(100dvh-233px)] md:h-[calc(100dvh-233px)] lg:h-[calc(100dvh-182px)] overflow-y-scroll overflow-x-scroll duration-500 transition-all no-scrollbar',
          expanded ? 'w-[calc(100dvw-304px)]' : 'w-[calc(100dvw-129px)]',
        )}
      >
        {posts.map((posts) => (
          <div key={posts.id} className="border-b p-5 hover:bg-[#F2F2F2]">
            <div className="flex items-center mb-3 gap-2">
              <img className="w-4 h-4" src="/images/sidebar-inactive/Calendar.svg" />
              <div className="mr-3">
                <h2 className="text-[#39393a] text-xs">{posts.date}</h2>
              </div>
              <div className="border-l border-[#39393a]">
                <h3 className="text-[#39393a] text-xs ml-3">{posts.time}</h3>
              </div>
            </div>

            <div className="flex mb-3">
              <div className="mr-9">
                <p className="text-[#6f6e6e] text-xs">{posts.content}</p>
              </div>
              <div className="h-7 w-24 mt-2 rounded-full bg-[#F3901D] text-white shadow-lg shadow-[#F3901D52] mr-7">
                <img src="public/images/ic_pin.svg" className="p-2" />
              </div>
              <div className="">
                <DropdownMenu>
                  <DropdownMenuTrigger className="focus:outline-none">
                    <img src="/images/options.svg" className="w-16 h-10" alt="" />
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

            <div className="flex gap-4">
              <div className="flex items-center justify-between pl-2 rounded-2xl bg-[#F3901D] text-white h-6 w-20 relative">
                <div className="h-3 w-3">
                  <img src="/images/ic-thumbUp.svg" />
                </div>
                <div className="absolute text-xs ml-5">
                  <button type="submit">3 Likes</button>
                </div>
              </div>

              <div className="flex items-center justify-between pl-2 rounded-2xl bg-[#222431] text-white h-6 w-20 relative">
                <img src="/images/ic_thumbDown.svg" className="h-3 w-3" />
                <button type="submit" className="absolute text-xs ml-5">
                  3 Likes
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
      {dialogs['addNotice'] && <AddNotice dialogKey="addNotice" />}
    </Fragment>
  );
};

export default AdminNoticeBoard;
