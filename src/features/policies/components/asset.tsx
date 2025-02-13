import { Typography } from '@/components/common/typography';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import Pagination from '@/features/shared/pagination';
import { search } from '@/http/generic-api';
import { usePoliciesStore, useSidebarStore } from '@/stores';
import { IPolicies } from '@/types/leaves';
import cn from '@/utils/cn';
import { useEffect } from 'react';
import { Fragment } from 'react/jsx-runtime';

const Asset = () => {
  const { expanded } = useSidebarStore();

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

  return (
    <Fragment>
      <div
        className={cn(
          'flex bg-white shadow-lg h-[calc(100dvh-289px)] sm:h-[calc(100dvh-233px)] md:h-[calc(100dvh-233px)] lg:h-[calc(100dvh-230px)] overflow-y-auto overflow-x-auto duration-500 transition-all no-scrollbar',
          expanded ? 'w-full md:w-[calc(100dvw-360px)]' : 'w-full md:w-[calc(100dvw-129px)]',
        )}
      >
        {/* {items?.map((item,index) => (
          <div className="px-5 pb-2 hover:bg-[#F2F2F2] flex">
            <div className="flex items-center gap-2 pt-4">
              <img className="w-4 h-4" src="/images/sidebar-inactive/Calendar.svg" />
              <div className='w-40'>
                <h2 className="text-[#39393a] text-xs">{dateUtil(item?.createdAt).format('dd-MMM-yyyy')}</h2>
              </div>
              <div className="border-l border-[#39393a]">
                <h3 className="text-[#39393a] text-xs ml-2">{dateUtil(item?.createdAt).format('HH:mm')}</h3>
              </div>

            <div className="flex justify-between">
              <div key={item.id || index}>
                <p className="text-[#6f6e6e] text-xs px-10">{item.text}</p>
              </div>
              </div>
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
        ))} */}

        <div>
          {items?.map((item, index) => (
            <div key={item.id || index} className=" pt-3 px-5">
              <p className="text-[#6f6e6e] text-xs mb-1">{item.text}</p>
              <p className="text-[#1961D5] text-xs break-all">{item.link}</p>
            </div>
          ))}
        </div>
        <div className="px-4 flex justify-center">
          <DropdownMenu>
            <DropdownMenuTrigger className="focus:outline-none">
              <img src="/images/options.svg" className="w-18 h-24" alt="" />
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
