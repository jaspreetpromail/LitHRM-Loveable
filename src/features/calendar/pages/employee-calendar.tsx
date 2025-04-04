import SEO from '@/components/common/seo';
import { Calendar } from '@/components/ui/calendar';
import Header, { HeaderPageTitle } from '@/features/shared/header';
import Pagination from '@/features/shared/pagination';
import { search } from '@/http/generic-api';
import { useHolidaysStore, useSidebarStore } from '@/stores';
import { IHoliday } from '@/types/leaves';
import cn from '@/utils/cn';
import { dateUtil } from '@/utils/date';
import { Fragment, useEffect } from 'react';

const EmployeeCalendar = () => {
  const { expanded } = useSidebarStore();
  const {
    entities: items,
    filters,
    setEntities,
    pageNo,
    pageSize,
    totalRecords,
    setPageNumber,
    setPageSize,
    isNextDisabled,
    isPrevDisabled,
  } = useHolidaysStore();

  const fetch = async () => {
    try {
      const response = await search<IHoliday>('holidays', {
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
      <Header>
        <HeaderPageTitle>Calender</HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>
      <SEO title="Calendar | Bteam" description="Calendar page for Bteam" name="Bteam" type="webapp" />
      <div className="flex gap-5">
        <div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-4 justify-items-center  gap-4 rounded-t-md px-4 py-3 bg-[#E3E5E7]">
            <div className="w-[100%]">
              <h3 className="font-semibold text-start text-sm mt-2">All Holidays</h3>
            </div>
          </div>

          <Fragment>
            <div
              className={cn(
                'bg-white shadow-lg hexpended-[calc(100dvh-289px)] sm:h-[calc(100dvh-233px)] md:h-[calc(100dvh-180px)] lg:h-[calc(100dvh-180px)] overflow-y-scroll overflow-x-scroll duration-500 transition-all no-scrollbar',
                expanded ? 'w-[calc(100dvw-304px)]' : 'w-[calc(100dvw-129px)]',
              )}
            >
              <table className="md:w-full w-max text-left">
                <thead className="text-[#a9abac] text-xs">
                  <tr className="h-12 border-b">
                    <th className="pl-6 p-2 font-thin">On Date</th>
                    <th className="p-2 font-thin">Day</th>
                    <th className="p-2 font-thin">Reason</th>
                    <th className="pr-8 p-2 font-thin text-end">Type</th>
                  </tr>
                </thead>
                <tbody className="">
                  {items.map((item) => (
                    <tr key={item.id} className=" hover:bg-[#F2F2F2]">
                      <td className="p-2 pl-6 text-[#4a4949] text-xs">{dateUtil(item?.date).format('MMM-dd-yyyy')}</td>

                      <td className="p-2">
                        <span className="text-[#4a4949] text-xs w-max">{dateUtil(item.date).format('EEEE')}</span>
                      </td>

                      <td className="p-2 w-3/12">
                        <span className="text-[#4a4949] text-xs">{item.reason}</span>
                      </td>

                      <td className="p-2 pr-5 flex justify-end">
                        <div
                          className={cn('p-2 text-xs w-max px-4 py-2 rounded-3xl', {
                            'text-[#F35162] bg-[#fedde0]': item.type === 'holiday',
                            'text-[#007BFF] bg-[#d3e7fa]': item.type === 'earlyLeave',
                            'text-[#6C757D] bg-[#E9ECEF]': item.type === 'officeCelebration',
                          })}
                        >
                          {item.type}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Fragment>
          <Pagination
            pageNo={pageNo}
            pageSize={pageSize}
            totalRecords={totalRecords}
            isNextDisabled={isNextDisabled}
            isPrevDisabled={isPrevDisabled}
            setPageNumber={setPageNumber}
            setPageSize={setPageSize}
          />
        </div>
      </div>
    </Fragment>
  );
};

export default EmployeeCalendar;
