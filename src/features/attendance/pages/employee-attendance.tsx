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
            'flex flex-col justify-between bg-gray-100 rounded-lg shadow-lg h-[calc(100dvh-100px)] sm:h-[calc(100dvh-100px)] md:h-[calc(100dvh-100px)] lg:h-[calc(100dvh-100px)] xl:h-[calc(100dvh-110px)] overflow-y-scroll overflow-x-scroll duration-500 transition-all no-scrollbar',
            expanded ? 'w-[calc(100dvw-304px)]' : 'w-[calc(100dvw-129px)]',
          )}
        >
          <div className="flex flex-col lg:flex-row">
            <div className="">
              <AttendanceCalendar />
            </div>
            <div className="">
              <WeeklyWorkChart />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 px-4 sm:px-6 py-6">
            <div className="flex lg:h-[100px] xl:h-[150px] 2xl:h-[200px] items-center justify-center gap-4 bg-white rounded-xl shadow-md p-2 text-center transition-transform hover:scale-[1.02]">
              <img src="/images/attendance-ic.svg" alt="" className="h-10 w-10" />
              <Typography variant="h3" className="text-black">
                5
              </Typography>
              <Typography variant="small" className="text-gray-600">
                Days Present this week
              </Typography>
            </div>

            <div className="flex 2xl:gap-12 items-center justify-center gap-4 bg-white rounded-xl shadow-md p-2 text-center transition-transform hover:scale-[1.02]">
              <img src="/images/g-clock-ic.svg" alt="" className="h-10 w-10" />
              <Typography variant="h3" className="text-black">
                40
              </Typography>
              <Typography variant="small" className="text-gray-600">
                Hours Worked this week
              </Typography>
            </div>

            <div className="flex 2xl:gap-12 items-center justify-center gap-4 bg-white rounded-xl shadow-md p-2 text-center transition-transform hover:scale-[1.02]">
              <img src="/images/r-clock-1c.svg" alt="" className="h-10 w-10" />
              <Typography variant="h3" className="text-black">
                1
              </Typography>
              <Typography variant="small" className="text-gray-600">
                Missed Clock-ins this week
              </Typography>
            </div>

            <div className="flex 2xl:gap-12 items-center justify-center gap-4 bg-white rounded-xl shadow-md p-2 text-center transition-transform hover:scale-[1.02]">
              <img src="/images/r-clock-1c.svg" alt="" className="h-10 w-10" />
              <Typography variant="h3" className="text-black">
                1
              </Typography>
              <Typography variant="small" className="text-gray-600">
                Missed Clock-outs this week
              </Typography>
            </div>
          </div>
        </div>
      </Fragment>
    </Fragment>
  );
};
export default EmployeeAttendance;
