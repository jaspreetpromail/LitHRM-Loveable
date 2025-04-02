import SEO from '@/components/common/seo';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import Header, { HeaderPageTitle } from '@/features/shared/header';
import { search } from '@/http/generic-api';
import { useHolidaysStore, useSidebarStore } from '@/stores';
import { IHoliday } from '@/types/leaves';
import cn from '@/utils/cn';
import { dateUtil } from '@/utils/date'; 
import { useEffect } from 'react';
import { Fragment } from 'react/jsx-runtime';

const AdminCalendar = () => {
  const { expanded } = useSidebarStore();

  const {
    entities: items,
    filters,
    setEntities,
  } = useHolidaysStore();

  const fetch = async () => {
    try {
      const response = await search<IHoliday>('holidays', {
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
  }, []);

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Calender</HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>
      <SEO title="Calendar | Bteam" description="Calendar page for Bteam" name="Bteam" type="webapp" />
      <div className="flex gap-5">
        <div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 justify-items-center  gap-4 rounded-t-md px-4 py-3 bg-[#E3E5E7]">
            <h3 className="font-semibold text-sm mt-2 mr-10">All Holidays</h3>
            <div></div>
            <div className="flex justify-end w-full col-span-1 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-2 items-center ">
              <Button variant="primary" className="w-max">
                + Add Event
              </Button>
            </div>
          </div>

          <Fragment>
            <div
              className={cn(
                'bg-white shadow-lg hexpended-[calc(100dvh-289px)] sm:h-[calc(100dvh-233px)] md:h-[calc(100dvh-233px)] lg:h-[calc(100dvh-160px)] overflow-y-scroll overflow-x-scroll duration-500 transition-all no-scrollbar',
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
                <tbody className=''>
                  {items.map((item) => (
                    <tr key={item.id} className=" hover:bg-[#F2F2F2]">
                      <td className="p-2 px-6 py-4 text-[#4a4949] text-xs">
                        {dateUtil(item?.date).format('MMM-dd-yyyy')}
                      </td>

                      <td>
                        <span className="text-[#4a4949] text-xs w-max">{item.day}</span>
                      </td>

                      <td className="break-words w-1/4">
                        <span className="text-[#4a4949] text-xs">{item.reason}</span>
                      </td>

                      <td className='text-end'>
                        <div className="text-[#F35162] text-xs w-max px-4 bg-[#fedde0] py-1 rounded-3xl">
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
    </Fragment>
  );
};

export default AdminCalendar;
