import { Typography } from '@/components/common/typography';
import { Bar, BarChart, LabelList, ResponsiveContainer, XAxis, YAxis } from 'recharts';

const baseData = [
  { name: 'Sun', hours: 1 },
  { name: 'Mon', hours: 12 },
  { name: 'Tue', hours: 6 },
  { name: 'Wed', hours: 12 },
  { name: 'Thur', hours: 9 },
  { name: 'Fri', hours: 9 },
  { name: 'Sat', hours: 2 },
];

const data = baseData.map((item) => ({
  ...item,
  label: item.name === 'Thur' ? `${item.hours}h` : '',
}));

const WeeklyWorkChart = () => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-1 xl:grid-cols-1 w-full md:w-[590px] md:ml-6 lg:ml-2 lg:w-full bg-white rounded-xl p-4 shadow-md my-4">
      {/* Header */}
      <div className="flex justify-between items-center gap-4 mb-4">
          <Typography variant="body-small">Working Hours Log</Typography>


          {/* <div className="flex sm:justify-end">
            <select className="bg-white border border-gray-300 px-2 py-1 rounded-md text-xs focus:outline-none">
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
            </select>
          </div> */}
      </div>

      {/* Chart */}
      <div className="h-64 md:h-[268px] lg:h-[284px] xl:h-[345px]">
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
