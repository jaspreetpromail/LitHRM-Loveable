import SEO from '@/components/common/seo';
import { Typography } from '@/components/common/typography';
import Header, { HeaderPageTitle } from '@/features/shared/header';
import { useSidebarStore } from '@/stores';
import cn from '@/utils/cn';
import { Fragment } from 'react/jsx-runtime';
import AttendanceCalendar from '../components/attendance-calendar';
import WeeklyWorkChart from '../components/weekly-work-chart';

const EmployeeAttendance = () => {
  const { expanded } = useSidebarStore();

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Attendance</HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>
      <SEO title="Attendance | Bteam" description="Attendance page for Bteam" name="Bteam" type="webapp" />

      <Fragment>
        <div
          className={cn(
            'bg-gray-100 rounded-lg shadow-lg h-[calc(100dvh-100px)] sm:h-[calc(100dvh-100px)] md:h-[calc(100dvh-100px)] lg:h-[calc(100dvh-100px)] xl:h-[calc(100dvh-110px)] overflow-y-scroll overflow-x-scroll duration-500 transition-all no-scrollbar',
            expanded ? 'w-[calc(100dvw-304px)]' : 'w-[calc(100dvw-129px)]',
          )}
        >
          <div className="flex flex-col lg:flex-row">
            <div className="lg:w-[60%] px-4">
              <AttendanceCalendar />
            </div>
            <div className="lg:w-[40%] pt-4 pl-2 pr-4">
              <WeeklyWorkChart />
            </div>
          </div>

          <div className='flex flex-col md:flex-row items-center justify-center gap-4 space-x-4 mt-6 mx-6 mb-4'>
            <div className="flex items-center justify-center rounded-xl shadow-lg p-4 gap-2 bg-white text-black">
              <img src='/images/attendance-ic.svg'/>
              <Typography variant="h3">5</Typography>
              <Typography variant="small">Days Present this week</Typography>
            </div>
            <div className="flex items-center justify-center rounded-xl shadow-lg p-4 gap-2 bg-white text-black">
              <img src='/images/g-clock-ic.svg' />
              <Typography variant="h3">40</Typography>
              <Typography variant="small">Hours Worked this week</Typography>
            </div>
            <div className="flex items-center justify-center rounded-xl shadow-lg p-4 gap-2 bg-white text-black">
              <img src='/images/r-clock-ic.svg' />
              <Typography variant="h3">1</Typography>
              <Typography variant="small">Missed Clock-ins this week</Typography>
            </div>
            <div className="flex items-center justify-center rounded-xl shadow-lg p-4 gap-2 bg-white text-black">
            <img src='/images/r-clock-ic.svg' />
              <Typography variant="h3">1</Typography>
              <Typography variant="small">Missed Clock-outs this week</Typography>
            </div>
          
          </div>

        </div>
      </Fragment>
    </Fragment>
  );
};
export default EmployeeAttendance;
