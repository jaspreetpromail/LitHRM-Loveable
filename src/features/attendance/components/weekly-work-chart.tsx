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
    <div className="overflow-x-auto no-scrollbar w-full md:w-max my-4 bg-white rounded-xl p-4 shadow-md mr-4 md:mx-4">
      <div className="flex justify-between gap-6 items-center mb-4">
        <Typography variant="body-small">Working Hours Log</Typography>
        <select className="bg-white border border-gray-300 px-2 py-1 rounded-md text-xs focus:outline-none">
          <option value="weekly">Weekly</option>
          <option value="monthly">Monthly</option>
        </select>
      </div>
      <div className="sm:w-96 md:w-[550px] lg:w-72 lg:h-[305px] xl:h-[350px] xl:w-[400px] h-72">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            {/* <CartesianGrid vertical={false} strokeDasharray="3 3" /> */}
            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
            <YAxis domain={[0, 16]} tick={{ fontSize: 12 }} />
            <Bar dataKey="hours" radius={[8, 8, 0, 0]} fill="#FF9149" isAnimationActive={false}>
              <LabelList dataKey="label" position="top" />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-3 flex items-center justify-center space-x-2 text-sm">
        <div className="w-3 h-3 bg-orange-400 rounded-full" />
        <Typography variant="body-small">Working Hours</Typography>
      </div>
    </div>
  );
};

export default WeeklyWorkChart;
