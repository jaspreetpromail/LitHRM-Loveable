import { Typography } from '@/components/common/typography';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { Bar, BarChart, LabelList, ResponsiveContainer, XAxis, YAxis } from 'recharts';

const monthlyData = Array.from({ length: 12 }, (_, m) => {
  const monthName = new Date(2025, m, 1).toLocaleString('default', { month: 'short' });
  const days = Array.from({ length: new Date(2025, m + 1, 0).getDate() }, (_, d) => ({
    name: `${d + 1} ${monthName}`,
    hours: Math.floor(Math.random() * 12) + 1,
    label: d === 14 ? `${Math.floor(Math.random() * 12) + 1}h` : '',
  }));
  return { month: new Date(2025, m, 1).toLocaleString('default', { month: 'long' }), days };
});


const WeeklyWorkChart = () => {
  const [monthIndex, setMonthIndex] = useState(0);
  const [startDay, setStartDay] = useState(0);

  const daysInMonth = monthlyData[monthIndex].days.length;
  const data = monthlyData[monthIndex].days.slice(startDay, startDay + 7);

  const handlePrev = () => {
    if (startDay >= 7) {
      setStartDay(startDay - 7);
    } else if (monthIndex > 0) {
      const prevMonth = monthIndex - 1;
      const prevDays = monthlyData[prevMonth].days.length;
      setMonthIndex(prevMonth);
      setStartDay(Math.max(0, prevDays - 7));
    }
  };

  const handleNext = () => {
    if (startDay + 7 < daysInMonth) {
      setStartDay(startDay + 7);
    } else if (monthIndex < 11) {
      setMonthIndex(monthIndex + 1);
      setStartDay(0);
    }
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-1 xl:grid-cols-1 w-full md:w-[590px] md:ml-6 lg:ml-2 lg:w-full bg-white rounded-xl p-4 shadow-md my-4">
      {/* Header */}
      <div className="flex justify-between items-center gap-4 mb-4">
        <Typography variant="body-small">Working Hours Log</Typography>
        <div className="flex gap-2">
          <Button variant={'outline'} onClick={handlePrev} className="px-2 py-1 w-max rounded-full text-sm">
            <ChevronLeft size={18}/>
          </Button>
          
          <Button variant={'outline'} onClick={handleNext} className="px-2 py-1 w-max rounded-full text-sm">
            <ChevronRight size={18}/>
          </Button>
          
        </div>

        {/* <div className="flex sm:justify-end">
            <select className="bg-white border border-gray-300 px-2 py-1 rounded-md text-xs focus:outline-none">
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
            </select>
          </div> */}
      </div>

      {/* Chart */}
      <div className="h-64 md:h-[268px] lg:h-[270px] xl:h-[327px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
            <YAxis domain={[0, 16]} tick={{ fontSize: 12 }} />
            <Bar dataKey="hours" radius={[8, 8, 0, 0]} fill="#FF9149" isAnimationActive={false}>
              <LabelList dataKey="label" position="top" />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Legend */}
      <div className="mt-4 flex justify-center items-center space-x-2 text-sm">
        <div className="w-3 h-3 bg-orange-400 rounded-full" />
        <Typography variant="body-small">Working Hours</Typography>
      </div>
    </div>
  );
};

export default WeeklyWorkChart;
