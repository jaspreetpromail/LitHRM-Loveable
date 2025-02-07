import { Typography } from '@/components/common/typography';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import Pagination from '@/features/shared/pagination';
import { search } from '@/http/generic-api';
import { useDialogStore, usePoliciesStore, useRatingStore, useSidebarStore } from '@/stores';
import { IPolicies } from '@/types/leaves';
import cn from '@/utils/cn';
import { dateUtil } from '@/utils/date';
import { useEffect } from 'react';
import { Fragment } from 'react/jsx-runtime';

const Asset = () => {
  const { expanded } = useSidebarStore();
  const { onDialogChange } = useDialogStore();

  const {
    entities: items,
    pageNo,
    pageSize,
    filters,
    setFilters,
    setEntities,
    totalRecords,
    setPageNumber,
    setPageSize,
    isNextDisabled,
    isPrevDisabled,
  } = usePoliciesStore();

  const onSearch = (value: string) => {
    setFilters({ search: value });
  };

  const fetch = async () => {
    try {
      const response = await search<IPolicies>('policies', {
        pageNo,
        pageSize,
        query: { ...filters },
      });
      if (response) {
        setEntities(response);
      }
    } catch (error) {
      console.error('Error', error);
    }
  };

  useEffect(() => {
    fetch();
  }, [pageNo, pageSize, filters]);

  // const feedData = [
  //   {
  //     id: '1',
  //     date: '20 sep,2020',
  //     time: '1:30 pm',
  //     content:
  //       'Itaque debitis debitis eum nisi et et delectus aut. Dolores laudantium similique quia eligendi qui. Quis eum vel doloribus illum. Sed eaque illo itaque.',
  //     link: 'https://smallbusiness.chron.com/examples-company-policies-procedures-10995.html',
  //   },
  //   {
  //     id: '2',
  //     date: '20 sep,2020',
  //     time: '1:30 pm',
  //     content:
  //       'Itaque debitis debitis eum nisi et et delectus aut. Dolores laudantium similique quia eligendi qui. Quis eum vel doloribus illum. Sed eaque illo itaque.',
  //     link: 'https://smallbusiness.chron.com/examples-company-policies-procedures-10995.html',
  //   },
  //   {
  //     id: '3',
  //     date: '20 sep,2020',
  //     time: '1:30 pm',
  //     content:
  //       'Itaque debitis debitis eum nisi et et delectus aut. Dolores laudantium similique quia eligendi qui. Quis eum vel doloribus illum. Sed eaque illo itaque.',
  //     link: 'https://smallbusiness.chron.com/examples-company-policies-procedures-10995.html',
  //   },
  // ];
  return (
    <Fragment>
      <div
        className={cn(
          'bg-white shadow-lg h-[calc(100dvh-289px)] sm:h-[calc(100dvh-233px)] md:h-[calc(100dvh-233px)] lg:h-[calc(100dvh-182px)] overflow-y-scroll overflow-x-scroll duration-500 transition-all no-scrollbar',
          expanded ? 'w-[calc(100dvw-360px)]' : 'w-[calc(100dvw-129px)]',
        )}
      >
        {items?.map((item) => (
          <div key={item} className="px-5 pb-2 hover:bg-[#F2F2F2]">
            <div className="flex items-center mb-3 gap-2 pt-7">
              <img className="w-4 h-4" src="/images/sidebar-inactive/Calendar.svg" />
              <div className="mr-3">
                <h2 className="text-[#39393a] text-xs">{dateUtil(item?.createdAt).format('dd-MMM-yyyy')}</h2>
              </div>
              <div className="border-l border-[#39393a]">
                <h3 className="text-[#39393a] text-xs ml-3">
                  {dateUtil(item?.createdAt).format('HH:mm')}
                </h3>
              </div>
            </div>

            <div className="flex mb-3 justify-between">
              <div className="mr-8">
                <p className="text-[#6f6e6e] text-xs mb-1">{item.text}</p>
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
      <Pagination
        pageNo={pageNo}
        pageSize={pageSize}
        totalRecords={totalRecords}
        isNextDisabled={isNextDisabled}
        isPrevDisabled={isPrevDisabled}
        setPageNumber={setPageNumber}
        setPageSize={setPageSize}
      />
    </Fragment>
  );
};

export default Asset;
