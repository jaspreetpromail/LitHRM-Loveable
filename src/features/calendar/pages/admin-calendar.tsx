import SEO from '@/components/common/seo';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import Header, { HeaderPageTitle } from '@/features/shared/header';
import { search } from '@/http/generic-api';
import { useDialogStore, useHolidaysStore, useSidebarStore } from '@/stores';
import { IHoliday } from '@/types/leaves';
import cn from '@/utils/cn';
import { dateUtil } from '@/utils/date';
import { useEffect } from 'react';
import { Fragment } from 'react/jsx-runtime';
import AddEditEvent from '../components/add-edit-event';
import { Edit, Trash } from 'lucide-react';
import DeleteEvent from '../components/delete-event';
import Pagination from '@/features/shared/pagination';

const AdminCalendar = () => {
  const { expanded } = useSidebarStore();
  const { onDialogChange } = useDialogStore();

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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 justify-items-center gap-4 rounded-t-md px-4 py-3 bg-[#E3E5E7]">
            <div className="w-[97%]">
              <h3 className="font-semibold text-sm mt-2 mr-10">All Holidays</h3>
            </div>
            <div></div>
            <div className="flex justify-end w-full col-span-1 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-2 items-center ">
              <Button variant="primary" className="w-max" onClick={() => onDialogChange('add-edit-event', true)}>
                + Add Event
              </Button>
            </div>
          </div>

          <Fragment>
            <div
              className={cn(
                'bg-white shadow-lg hexpended-[calc(100dvh-289px)] sm:h-[calc(100dvh-233px)] md:h-[calc(100dvh-233px)] lg:h-[calc(100dvh-190px)] overflow-y-scroll overflow-x-scroll duration-500 transition-all no-scrollbar',
                expanded ? 'w-[calc(100dvw-304px)]' : 'w-[calc(100dvw-129px)]',
              )}
            >
              <table className="md:w-full w-max text-left">
                <thead className="text-[#a9abac] text-xs">
                  <tr className="h-12 border-b">
                    <th className="pl-6 font-thin">On Date</th>
                    <th className="p-2 font-thin">Day</th>
                    <th className="p-2 font-thin">Reason</th>
                    <th className="p-2 font-thin">Type</th>
                    <th className="pr-6 p-2 font-thin text-end">Action</th>
                  </tr>
                </thead>
                <tbody className="">
                  {items.map((item) => (
                    <tr key={item.id} className=" hover:bg-[#F2F2F2]">
                      <td className="p-2 pl-6 text-[#4a4949] text-xs">{dateUtil(item?.date).format('MMM-dd-yyyy')}</td>

                      <td className="p-2">
                        <span className="text-[#4a4949] text-xs w-max">{dateUtil(item.date).format("EEEE")}</span>
                      </td>

                      <td className="p-2 w-3/12">
                        <span className="text-[#4a4949] text-xs">{item.reason}</span>
                      </td> 

                      <td>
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

                      <td className="p-3 pr-5 text-end">
                        <div className="flex justify-end gap-2">
                          <Button
                            size={'sm'}
                            variant={'outline'}
                            className="border-orange-400"
                            onClick={() => onDialogChange('add-edit-event', true, item)}
                          >
                            <Edit size={16} />
                          </Button>
                          <Button
                            size={'sm'}
                            variant={'outline'}
                            className="border-red-500 text-red-500"
                            onClick={() => onDialogChange('delete-event', true, { id: item?.id })}
                          >
                            <Trash size={16} />
                          </Button>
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
      <AddEditEvent fetchAgain={fetch} dialogKey="add-edit-event" />
      <DeleteEvent fetchAgain={fetch} dialogKey="delete-event" />
    </Fragment>
  );
};

export default AdminCalendar;
