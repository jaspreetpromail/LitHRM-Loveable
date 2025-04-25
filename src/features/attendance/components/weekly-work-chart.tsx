import { Typography } from "@/components/common/typography";
import {
    Bar,
    BarChart,
    CartesianGrid,
    LabelList,
    ResponsiveContainer,
    XAxis,
    YAxis,
  } from "recharts";
  
  const baseData = [
    { name: "Sun", hours: 1 },
    { name: "Mon", hours: 12 },
    { name: "Tue", hours: 6 },
    { name: "Wed", hours: 12 },
    { name: "Thur", hours: 9 },
    { name: "Fri", hours: 9 },
    { name: "Sat", hours: 2 },
  ];
  
  const data = baseData.map((item) => ({
    ...item,
    label: item.name === "Thur" ? `${item.hours}h` : "",
  }));
  
  const WeeklyWorkChart = () => {
    return (
      <div className="bg-white rounded-xl p-4 shadow-md overflow-auto no-scrollbar">
        <div className="flex justify-between items-center mb-4">
          <Typography variant="body-small">Working Hours Log</Typography>
          <select className="bg-white border px-3 py-1 rounded-lg text-xs">
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
          </select>
        </div>
        <ResponsiveContainer className='w-' height={250}>
          <BarChart data={data}>
            {/* <CartesianGrid vertical={false} strokeDasharray="3 3" /> */}
            <XAxis dataKey="name" className="text-xs" />
            <YAxis domain={[0, 16]} className="text-xs" />
            <Bar
            className="text-xs"
              dataKey="hours"
              radius={[8, 8, 0, 0]}
              fill="#FF9149"
            //   label={{ position: "top", fill: "#000", fontSize: 12 }}
              isAnimationActive={false}
            >
              <LabelList dataKey="label" position="top" />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
        <div className="mt-2 flex items-center justify-center space-x-2 text-sm">
          <div className="w-3 h-3 bg-orange-400 rounded-full"></div>
          <Typography variant="body-small">Working Hours</Typography>
        </div>
      </div>
    );
  };
  
  export default WeeklyWorkChart;
  