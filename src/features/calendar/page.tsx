import { Fragment } from 'react/jsx-runtime';
import Header, { HeaderPageTitle } from '../shared/header';
import { Button } from '@/components/ui/button';
import cn from '@/utils/cn';
import { useLeaveStore, useSidebarStore } from '@/stores';
import { Calendar } from '@/components/ui/calendar';
import { search } from '@/http/generic-api';
import { IHoliday } from '@/types/leaves';
import { useEffect } from 'react';
import Pagination from '../shared/pagination';
import { dateUtil } from '@/utils/date';

const CalendarPage = () => {
  const { expanded } = useSidebarStore();

  // const items = [
  //   {
  //     id: '1',
  //     date: 'Jan-01-2021',
  //     day: 'Friday',
  //     reason: "New Year's Day",
  //     type: 'Holiday',
  //   },
  //   {
  //     id: '2',
  //     date: 'Feb-01-2021',
  //     day: 'Wednesday',
  //     reason: 'Lohri',
  //     type: 'Office Celebration',
  //   },
  //   {
  //     id: '3',
  //     date: 'Mar-01-2021',
  //     day: 'Tuesday',
  //     reason: 'Republic Day',
  //     type: 'Holiday',
  //   },
  //   {
  //     id: '4',
  //     date: 'Apr-02-2021',
  //     day: 'Sunday',
  //     reason: "Valentine's Day",
  //     type: 'Early Leave',
  //   },
  //   {
  //     id: '5',
  //     date: 'May-03-2021',
  //     day: 'Tuesday',
  //     reason: 'Maha Shivratri',
  //     type: 'Early Leave',
  //   },
  //   {
  //     id: '6',
  //     date: 'Jun-03-2021',
  //     day: 'Monday',
  //     reason: 'Holi',
  //     type: 'Holiday',
  //   },
  //   {
  //     id: '7',
  //     date: 'Jun-04-2021',
  //     day: 'Wednesday',
  //     reason: 'Vaisakhi, Mesadi, Ambedkar Jayanti',
  //     type: 'Holiday',
  //   },
  //   {
  //     id: '8',
  //     date: 'Jul-03-2021',
  //     day: 'Monday',
  //     reason: 'Monday',
  //     type: 'Holiday',
  //   },
  // ];
  const {
    entities: items,
    pageNo,
    pageSize,
    filters,
    setEntities,
    totalRecords,
    setPageNumber,
    setPageSize,
    isNextDisabled,
    isPrevDisabled,
  } = useLeaveStore();

  const fetch = async () => {
    try {
      const response = await search<IHoliday>('holidays', {
        pageNo,
        pageSize,
        query: { ...filters },
      });
      if (response) {
        setEntities(response);
        console.log('holidays', response);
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
      <div className="flex gap-5">
        <div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 justify-items-center  gap-4 rounded-t-md px-4 py-3 bg-[#E3E5E7]">
            <h3 className="font-semibold text-sm mt-2 mr-10">All Holidays</h3>
            <div></div>
            <div className="flex justify-end w-full col-span-1 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-2 items-center ">
              <Button variant="primary" className="w-max">
                + Notice
              </Button>
            </div>
          </div>
          
          <Fragment>
            <div
              className={cn(
                'bg-white shadow-lg hexpended-[calc(100dvh-289px)] sm:h-[calc(100dvh-233px)] md:h-[calc(100dvh-233px)] lg:h-[calc(100dvh-182px)] overflow-y-scroll overflow-x-scroll duration-500 transition-all no-scrollbar',
                expanded ? 'w-[calc(100dvw-600px)]' : 'w-[calc(100dvw-600px)]',
              )}
            >
              <table className="md:w-full w-max text-left">
                <thead className="text-[#a9abac] text-xs">
                  <tr className="h-12 border-b">
                    <th className="pl-6 font-thin">On Date</th>
                    <th className="pl-1 font-thin">Day</th>
                    <th className="pl-1 font-thin">Reason</th>
                    <th className="pl-2 font-thin">Type</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr key={item.id} className=" hover:bg-[#F2F2F2]">
                      <td className="p-2 px-6 py-4 text-[#4a4949] text-xs">
                        {dateUtil(item?.date).format('MMM-dd-yyyy')}
                      </td>

                      <td>
                        <span className="text-[#4a4949] text-xs w-max">{item.day}</span>
                      </td>

                      <td>
                        <span className="text-[#4a4949] text-xs">{item.reason}</span>
                      </td>

                      <td>
                        <div className="text-[#F35162] text-xs w-max px-5 bg-[#fedde0] text-center py-1 rounded-3xl">
                          {item.type}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Fragment>
        </div>

        <div className="bg-white shadow-lg ">
          <Calendar />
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

export default CalendarPage;
